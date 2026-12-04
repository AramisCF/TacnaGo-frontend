import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";

export async function checkCommunityFeed(browser, base) {
  const page = await browser.newPage({viewport:{width:390,height:920}});
  page.setDefaultTimeout(6000);
  const header=page.locator(".app-header");
  const nav=page.getByRole("navigation",{name:"Navegación principal"});
  const card=page.locator(".feed-post").filter({has:page.getByRole("heading",{name:"Ruta hacia Calana"})});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message));
  const shotDir="docs/capturas/comunidad";
  async function capture(name) {
    if (!process.env.QA_FEED_CAPTURES) return;
    await mkdir(shotDir,{recursive:true});
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:join(shotDir,name+".png"),animations:"disabled"});
  }
  async function tab(name) {
    await nav.getByRole("link",{name,exact:true}).click();
    await nav.locator('[aria-current="page"]').filter({hasText:name}).waitFor();
  }
  try {
    await page.goto(base+"/login");
    await page.getByLabel("Correo electrónico",{exact:true}).fill("demo@tacnago.pe");
    await page.getByLabel("Contraseña",{exact:true}).fill("123456");
    await page.getByRole("button",{name:"Iniciar sesión",exact:true}).click();
    await card.locator(".post-photo").waitFor();
    assert(await card.locator(".post-photo").evaluate(img=>img.complete && img.naturalWidth>0));
    assert.equal(await card.locator(".post-photo").evaluate(img=>getComputedStyle(img).objectFit),"cover");
    assert(await page.locator(".feed-post .route-map").count()>0);
    assert.equal(await header.getByLabel("Mi perfil, Aramis").innerText(),"A");
    const like=card.getByRole("button",{name:"Me gusta",exact:true});
    const save=card.getByRole("button",{name:"Guardar en favoritos"});
    await like.focus();await page.keyboard.press("Space");
    await card.locator('button[aria-label="Me gusta"][aria-pressed=true]').waitFor();
    await save.click();await card.locator('button[aria-label="Guardar en favoritos"][aria-pressed=true]').waitFor();
    await card.getByRole("button",{name:"Comentarios"}).click();await card.locator(".post-comments").waitFor();
    assert.equal(new URL(page.url()).pathname,"/");
    await card.getByRole("button",{name:"Comentarios"}).click();
    await page.getByLabel("Buscar rutas",{exact:true}).fill("Terminal");await card.waitFor({state:"detached"});
    await page.getByLabel("Buscar rutas",{exact:true}).fill("");await card.waitFor();
    assert.equal(await like.getAttribute("aria-pressed"),"true");assert.equal(await save.getAttribute("aria-pressed"),"true");
    await tab("Recorridas");await tab("Inicio");
    await card.locator('button[aria-label="Me gusta"][aria-pressed=true]').waitFor();
    assert.equal(await save.getAttribute("aria-pressed"),"true");
    await like.click();await save.click();
    await page.getByLabel("Buscar rutas",{exact:true}).fill("Calana");
    const media=card.locator(".post-media");
    await media.scrollIntoViewIfNeeded();
    const box=await media.boundingBox();
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
    await page.getByRole("heading",{name:"Ruta hacia Calana",exact:true}).waitFor();
    assert.equal(new URL(page.url()).pathname,"/rutas/6");
    await page.getByRole("button",{name:"Volver",exact:true}).click();
    assert.equal(await page.getByLabel("Buscar rutas",{exact:true}).inputValue(),"Calana");
    await card.locator(".post-link").focus();await page.keyboard.press("Enter");
    await page.waitForURL("**/rutas/6");await page.goBack();
    await page.getByLabel("Buscar rutas",{exact:true}).fill("");
    assert.equal(await card.locator("a button,button a,a a,button button").count(),0);
    for(const width of [320,360,390,430,768,1024,1280]){
      await page.setViewportSize({width,height:width>=768?980:920});
      for(const name of ["Social","Notificaciones","Recorridas","Inicio"]){
        await tab(name);
        const controls=header.locator(".account-nav > *");
        assert.deepEqual(await controls.evaluateAll(items=>items.map(i=>i.getAttribute("aria-label"))),["Notificaciones, 2 sin leer","Mi perfil, Aramis","Cerrar sesión"]);
        assert(await controls.evaluateAll(items=>items.every(i=>i.offsetWidth>=44&&i.offsetHeight>=44)));
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" "+width);
        if(name==="Inicio"){
          await card.locator(".post-photo").waitFor();
          assert(await page.locator(".feed-post").evaluateAll(posts=>posts.every((el,i)=>!i||el.getBoundingClientRect().top>=posts[i-1].getBoundingClientRect().bottom)));
        }
        if(width===390 || (width===1280 && name==="Inicio"))await capture(name.toLowerCase()+"-"+width);
      }
    }
    await header.getByLabel("Mi perfil, Aramis").click();await page.getByRole("heading",{name:"Aramis"}).waitFor();
    await header.locator('a[href="/notificaciones"]').click();
    await page.getByRole("button",{name:/María Gómez comenzó/}).click();
    await page.getByRole("heading",{name:"María Gómez"}).waitFor();await tab("Inicio");
    await header.getByLabel("Notificaciones, 1 sin leer").click();
    await page.getByRole("button",{name:"Marcar todas"}).click();
    await header.locator(".unread-badge").waitFor({state:"detached"});
    await tab("Social");assert.equal(await header.locator(".unread-badge").count(),0);
    await tab("Inicio");await page.getByRole("button",{name:"Alto contraste"}).click();
    assert.equal(await page.locator("html").getAttribute("data-contrast"),"true");
    await page.route("**/calana-demo.jpg",r=>r.abort());
    await page.reload();await card.locator(".route-map").waitFor();assert.equal(await card.locator(".post-photo").count(),0);
    await tab("Recorridas");await header.getByRole("button",{name:"Cerrar sesión"}).click();
    await page.waitForURL("**/login");assert.equal(await page.evaluate(()=>sessionStorage.getItem("tacnaGoUser")),null);
    assert.deepEqual(errors,[]);
    console.log("OK · cabecera, contador, perfil, cierre de sesión, fotos y respaldo, teclado, controles internos y siete anchos");
  } finally { await page.close(); }
}
