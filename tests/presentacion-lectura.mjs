import assert from "node:assert/strict";
import process from "node:process";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const api = "http://127.0.0.1:58172/api/v1";
const origin = "http://127.0.0.1:58173";
let input = "";
for await (const chunk of process.stdin) input += chunk;
const accounts = JSON.parse(input);
const vite = await createServer({
  server: { host: "127.0.0.1", port: 58173, strictPort: true },
  define: { "import.meta.env.VITE_DATA_MODE": '"api"', "import.meta.env.VITE_API_BASE_URL": JSON.stringify(api) }
});
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({channel:"chrome", args:["--no-proxy-server"]});
  for (const [email, id] of [["lucia.paredes@example.test",54],["elena.rios@example.test",59]]) {
    const page = await browser.newPage({viewport:{width:id===54?390:1280,height:840}});
    await page.route("**/*", route => {
      const address = new URL(route.request().url());
      return [origin,new URL(api).origin].includes(address.origin) ? route.continue() : route.abort();
    });
    await page.goto(origin + "/login");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Contraseña",{exact:true}).fill(accounts[email]);
    await page.getByRole("button",{name:"Iniciar sesión",exact:true}).click();
    const ready = id===54 ? page.locator(".feed-post").first() : page.getByRole("heading",{name:"Panel de administración"});
    await ready.waitFor();
    await page.reload();
    await ready.waitFor();
    const checks = await page.evaluate(async ({api,id})=>{
      const headers={Authorization:"Bearer "+sessionStorage.getItem("tacna.api.session")};
      async function get(path) {
        const response=await fetch(api+path,{headers});
        return {status:response.status, data:await response.json()};
      }
      const me=await get("/me"),admin=await get("/admin/overview");
      if(id===59) return [me.data.id,admin.status,admin.data.statistics];
      const collections=await get("/users/53/collections");
      return [me.data.id,admin.status,(await get("/routes")).data.length,collections.data.map(c=>c.name)];
    },{api,id});
    if(id===54){
      assert.deepEqual(checks,[54,403,12,["Paseos para compartir"]]);
      await page.goto(origin+"/rutas/50");
      await page.waitForFunction(()=>document.querySelector(".detail-map-section img.thumb")?.naturalWidth>0);
      await page.locator(".way-marker").first().waitFor();
    } else {
      assert.deepEqual(checks,[59,200,{users:8,routes:12,reports:2,incidents:3}]);
    }
    await page.close();
  }
  console.log("Chrome: acceso, recarga, catálogo, foto persistente, mapa, privacidad y permisos correctos.");
} finally {
  await browser?.close();
  await vite.close();
}
