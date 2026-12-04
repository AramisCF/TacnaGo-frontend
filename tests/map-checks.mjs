import assert from "node:assert/strict";
import { Buffer } from "node:buffer";

async function alignment(page) {
  const offsets = await page.locator(".geo-map").evaluate(map => {
    const path = map.querySelector(".leaflet-overlay-pane svg path");
    const vertices = [...path.getAttribute("d").matchAll(/[ML](-?[\d.]+)[ ,](-?[\d.]+)/g)];
    const markers = [...map.querySelectorAll(".way-marker")];
    return markers.map((marker,index) => {
      const vertex = vertices[index];
      if (!vertex) return Infinity;
      const target = new DOMPoint(Number(vertex[1]),Number(vertex[2])).matrixTransform(path.getScreenCTM());
      const bounds = marker.getBoundingClientRect();
      return Math.hypot(target.x-bounds.left-bounds.width/2,target.y-bounds.top-bounds.height/2);
    });
  });
  assert.equal(offsets.length,3);
  assert(offsets.every(offset=>offset<=2),"Desfase de marcador (px): "+offsets.join(", "));
  return Math.max(...offsets);
}
export async function checkMap(page) {
  // Mosaic fixture exercises the online layer without fetching public tiles in automation.
  const pattern="https://tile.openstreetmap.org/**";
  const png=await page.evaluate(()=>document.createElement("canvas").toDataURL().split(",")[1]);
  const tile=route=>route.fulfill({contentType:"image/png",body:Buffer.from(png,"base64")});
  await page.route(pattern,tile);
  await page.getByRole("button",{name:"Ver calles"}).click();
  await page.locator(".leaflet-tile-loaded").first().waitFor();
  await page.getByRole("link",{name:"OpenStreetMap",exact:true}).waitFor();
  let residual=await alignment(page);
  await page.locator(".leaflet-control-zoom-out").click();
  residual=Math.max(residual,await alignment(page));
  await page.getByRole("button",{name:"Centrar recorrido"}).click();
  await page.getByRole("button",{name:"Ver esquema"}).click();
  residual=Math.max(residual,await alignment(page));
  await page.unroute(pattern,tile);
  console.log("Alineación máxima punto/polilínea (px)",residual.toFixed(2));
}
