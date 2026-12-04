export const places = [
  ["Mercado Central",-18.0118,-70.2474],["Av. Bolognesi",-18.0131,-70.2492],
  ["Paseo Cívico",-18.0138,-70.2517],["Pocollay",-17.9953,-70.2148],
  ["Av. Celestino Vargas",-18.0002,-70.2302],["Terminal Terrestre",-18.0046,-70.2675],
  ["Alto de la Alianza",-17.991,-70.255],["Centro de Tacna",-18.0123,-70.2505],
  ["Zona comercial",-18.009,-70.247],["Plaza Zela",-18.0096,-70.2498],
  ["Catedral",-18.0144,-70.2524],["Calana",-17.941,-70.186],["Pachía",-17.896,-70.154]
].map(([name,lat,lng]) => ({name,lat,lng}));
export const categories = ["Turística","Comercial","Transporte","Gastronómica","Deportiva"];
export function geometry(points) {
  return { type:"LineString", coordinates:points.map(p => [p.lng,p.lat]) };
}
export function estimate(points) {
  let km=0;
  for(let i=1;i<points.length;i++) {
    const a=points[i-1], b=points[i];
    km+=111.2*Math.hypot(b.lat-a.lat,(b.lng-a.lng)*Math.cos((a.lat+b.lat)*Math.PI/360));
  }
  return {distanceKm:Math.round(km*100)/100,durationMin:Math.max(1,Math.round(km*5))};
}
