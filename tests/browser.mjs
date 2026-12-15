import {checkCommunityFeed} from "./community-feed.mjs";
import {checkMap} from "./map-checks.mjs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import {Buffer} from "node:buffer";
import process from "node:process";
import { chromium } from "playwright-core";
import { build, preview } from "vite";

const executablePath = [process.env.BROWSER_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/chromium", "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].find(path => path && existsSync(path));
assert(executablePath,"Define BROWSER_PATH con la ruta del navegador Chromium.");
const outDir=mkdtempSync(join(tmpdir(),"tacnago-ui-"));
await build({define:{"import.meta.env.VITE_DATA_MODE":JSON.stringify("mock")},build:{outDir},logLevel:"error"});
const server = await preview({build:{outDir},preview:{host:"127.0.0.1",port:0,open:false}});
let browser;
try {
  browser=await chromium.launch({headless:true,executablePath,args:["--no-proxy-server"]});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("dialog",dialog=>dialog.accept());
  await page.route("https://tile.openstreetmap.org/**",r=>r.abort());
  const base="http://127.0.0.1:"+server.httpServer.address().port;
  await checkCommunityFeed(browser,base);
  const go=path=>page.goto(base+path);
  const button=name=>page.getByRole("button",{name,exact:true});
  const heading=name=>page.getByRole("heading",{name,exact:true}).first().waitFor();
  const label=name=>page.getByLabel(name,{exact:true});
  async function snapshot(name){if(process.env.QA_SCREENSHOTS)await page.screenshot({path:join(tmpdir(),"tacna-"+name+".png")});}
  async function login(email,password){
    await label("Correo electrónico").fill(email);
    await label("Contraseña").fill(password);
    await button("Iniciar sesión").click();
  }
  async function layout(){
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth), "Desbordamiento en "+page.url());
  }

  await go("/admin"); await heading("Bienvenido a Tacna GO");await snapshot("login");
  for(const width of [320,360,390,768,1280]){await page.setViewportSize({width,height:844});await layout();}
  await page.setViewportSize({width:390,height:844});
  await login("demo@tacnago.pe","000000");await page.getByRole("alert").waitFor();
  await button("Regístrate").click();
  await label("Nombre completo").fill("Viajera QA");
  await label("Correo electrónico").fill("qa@example.test");
  await label("Contraseña").fill("demo-qa1");
  await button("Crear cuenta").click();await heading("¡Hola, Viajera!");await page.getByLabel("Mi perfil, Viajera QA").waitFor();
  await page.reload();await button("Cerrar sesión").click();await login("qa@example.test","demo-qa1");await heading("¡Hola, Viajera!");
  await button("Cerrar sesión").click();await login("demo@tacnago.pe","123456");
  await heading("¡Hola, Aramis!");
  await go("/admin");await heading("¡Hola, Aramis!");await page.locator(".feed-post").first().waitFor();await snapshot("global");
  await label("Buscar rutas").fill("María");
  await heading("Conexión Terminal");
  await page.getByRole("link",{name:"Conexión Terminal",exact:true}).first().click();
  await page.locator(".way-marker").first().click(); await page.locator(".leaflet-popup").waitFor();
  await page.locator(".leaflet-popup-close-button").click();
  await page.getByText(/Calles sin conexión/).waitFor();
  await page.context().grantPermissions(["geolocation"]);await page.context().setGeolocation({latitude:-18.012,longitude:-70.25});
  await button("Mi ubicación").click();await page.getByText("Ubicación consultada solo para centrar el mapa.").waitFor();await button("Centrar recorrido").click();
  await checkMap(page);
  await label("4 estrellas").check();await label("Comentario").fill("Recorrido de prueba");
  await page.getByRole("button",{name:/Publicar reseña|Actualizar reseña/}).click();
  await page.getByText("Reseña guardada.").waitFor();
  await button("Guardar ruta").click();await button("Quitar de favoritos").waitFor();
  await page.getByRole("button",{name:/Me gusta/}).click();
  await button("Registrar como recorrida").click();await button("Registrado").waitFor();
  await button("Volver").click();assert.equal(await label("Buscar rutas").inputValue(),"María");
  await go("/recorridas");await label("Buscar ruta o creador").fill("María");await heading("Conexión Terminal");
  await go("/favoritos");await label("Nueva colección").fill("Tacna a pie");
  await button("Crear colección").click();await heading("Tacna a pie");
  await label("Visibilidad").selectOption("public");await label("Nombre de colección").fill("Mi selección");await label("Conexión Terminal").check();
  await button("Guardar colección").click();await heading("Mi selección");
  await page.reload();assert(await label("Conexión Terminal").isChecked());
  await go("/perfiles/u1");await heading("Mi selección");await go("/favoritos");await label("Conexión Terminal").uncheck();await button("Guardar colección").click();await page.getByText("Colección actualizada.").waitFor();await button("Quitar de favoritos").click();await page.getByText(/Guarda una ruta desde su detalle/).waitFor();await go("/social");await heading("Aramis");await snapshot("social");await label("Buscar usuarios").fill("María");
  await button("Siguiendo").click();await button("Seguir").click();await button("Siguiendo").waitFor();
  await button("Ver perfil").click();await heading("María Gómez");await heading("Conexión Terminal");
  await go("/social");await button("Editar perfil").click();
  await label("Biografía").fill("Viajes por Tacna");await label("Gastronómica").check();
  await page.locator('input[type=file]').setInputFiles({name:"avatar.png",mimeType:"image/png",buffer:Buffer.from(await page.evaluate(()=>document.createElement("canvas").toDataURL().split(",")[1]),"base64")});
  await page.getByAltText("Vista previa del perfil").waitFor();
  await button("Guardar perfil").click();await page.getByText("Viajes por Tacna",{exact:true}).waitFor();
  await page.locator('.app-header a[href="/social"] img').waitFor();
  await go("/");await page.locator(".feed-post").first().waitFor();
  assert.match(await page.locator(".feed-post").first().innerText(),/Gastronómica/);
  await label("Duración").selectOption("15");await label("Calificación").selectOption("5");await heading("Ruta 1 - Centro");
  await go("/rutas/1");await button("Reportar reseña").first().click();await label("Motivo del reporte").selectOption("Publicidad");await button("Enviar reporte").click();await page.getByRole("button",{name:"En moderación"}).nth(1).waitFor();
  await button("Informar de un problema con la ruta").click();await label("Problema con el recorrido").fill("Validar punto de llegada QA");await button("Enviar incidencia").click();await page.getByText("Incidencia enviada a administración.").waitFor();
  await go("/notificaciones");await page.getByRole("button",{name:/María Gómez comenzó/}).click();await heading("María Gómez");
  await go("/notificaciones");await page.getByRole("button",{name:/No leídas/}).click();await button("Marcar todas").click();await page.getByRole("button",{name:"No leídas (0)"}).waitFor();
  await go("/rutas/nueva");await heading("Crear viaje");
  await page.locator(".geo-map").click({position:{x:130,y:110}});await label("Nombre del punto 1").waitFor();await button("Inicio").click();
  const poi=label("Lugar de referencia");
  for(const name of ["Mercado Central","Paseo Cívico","Av. Bolognesi"])await poi.selectOption({label:name});
  await label("Nombre de ruta").fill("Paseo QA");await label("Descripción").fill("Tres puntos en Tacna.");
  await page.locator('input[type=file]').setInputFiles({name:"qa.png",mimeType:"image/png",buffer:Buffer.from(await page.evaluate(()=>{const c=document.createElement("canvas");c.width=40;c.height=30;return c.toDataURL("image/png").split(",")[1];}),"base64")});
  await page.getByAltText("Foto 1",{exact:true}).waitFor();
  await button("Publicar ruta").click();await heading("Paseo QA");
  await page.locator(".managed-route").filter({hasText:"Paseo QA"}).getByRole("button",{name:"Editar"}).click();
  assert.equal(await label("Nombre de ruta").inputValue(),"Paseo QA");
  await label("Nombre de ruta").fill("Ruta QA editada");await button("Guardar cambios").click();await heading("Ruta QA editada");
  await page.locator(".managed-route").filter({hasText:"Ruta QA editada"}).getByRole("button",{name:"Eliminar"}).click();
  await page.getByRole("heading",{name:"Ruta QA editada"}).waitFor({state:"detached"});
  for(const width of [320,360,390,768,1280]){
    await page.setViewportSize({width,height:840});
    for(const [path,selector] of [["/",".feed-post"],["/social",".community-user"],["/rutas/1",".geo-map"],["/rutas/nueva",".geo-map"],["/favoritos","form"],["/perfiles/u2",".route-card"],["/mis-rutas",".managed-route"],["/recorridas",".history-item"],["/notificaciones",".notification-item"]]){
      await go(path);await page.locator(selector).first().waitFor();await layout();
      if(width===390&&path==="/rutas/1")await snapshot("detail");
    }
  }
  const cdp=await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
  await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:80,downloadThroughput:4e6/8,uploadThroughput:1e6/8});
  for(const [path,selector] of [["/",".feed-post"],["/rutas/1",".way-marker"]]){
    const times=[];
    for(let i=0;i<3;i++){await go(path);await page.locator(selector).first().waitFor();times.push(Math.round(await page.evaluate(()=>performance.now())));}
    console.log("4G simulada local (ms)",path,times.join(", "));
  }
  await cdp.detach();
  await go("/");await button("Alto contraste").click();assert.equal(await page.locator("html").getAttribute("data-contrast"),"true");
  await button("Cerrar sesión").click();await login("admin123@tacnago.pe","654321");
  await heading("Panel de administración");await page.setViewportSize({width:320,height:800});await layout();await go("/rutas/nueva");await heading("Panel de administración");
  async function adminAction(group,text,action){
    await button(group).click();const item=page.locator("details").filter({hasText:text}).first();
    if(await item.getAttribute("open")===null)await item.locator("summary").click();
    await item.getByRole("button",{name:action,exact:true}).click();
    await page.getByText("Cambio guardado.").waitFor();
  }
  await adminAction("Usuarios","Aramis","Suspender");await adminAction("Usuarios","Aramis","Reactivar");
  await adminAction("Rutas publicadas","Conexión Terminal","Ocultar");
  await adminAction("Reseñas reportadas","Reportada","Aprobar");
  await adminAction("Reseñas reportadas","Reportada","Eliminar reseña");
  await adminAction("Rutas publicadas","Ruta hacia Calana","Eliminar ruta");
  await adminAction("Incidencias","Validar punto de llegada QA","Atender");
  await adminAction("Incidencias","Validar punto de llegada QA","Cerrar incidencia");
  await adminAction("Incidencias","Parada por verificar","Atender");
  await adminAction("Incidencias","Parada por verificar","Cerrar incidencia");
  await button("Cerrar sesión").click();await login("demo@tacnago.pe","123456");
  await go("/rutas/2");await heading("No se encontró la ruta");
  assert.deepEqual(errors,[]);
  console.log("OK · acceso, roles, filtros, mapa sin red, reseña, favoritos, historial, perfiles, preferencias, CRUD con foto, administración y responsive.");
} finally {await browser?.close();await server.close();  rmSync(outDir,{recursive:true,force:true});
}
