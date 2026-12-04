export default function RoutePreview({points=[],wide=false}){
  if(!points.length)return <span>Sin trazado</span>;
  const xs=points.map(p=>p.lng),ys=points.map(p=>p.lat);
  const minX=Math.min(...xs),maxY=Math.max(...ys);
  const scale=116/Math.max(.00001,Math.max(...xs)-minX,maxY-Math.min(...ys));
  const width=wide?340:150;
  const insetX=(width-(Math.max(...xs)-minX)*scale)/2;
  const coords=points.map(p=>[insetX+(p.lng-minX)*scale,17+(maxY-p.lat)*scale]);
  return <svg viewBox={`0 0 ${width} 150`} className="route-map" aria-label="Esquema del trayecto" role="img">
    <rect width={width} height="150" fill="#e7eee9"/><g transform="rotate(-16 75 75)" stroke="#fff" strokeWidth="5">{[-90,-60,-30,0,30,60,90,120,150,180,210,240,270,300,330,360,390].map(i=><path key={i} d={`M-40 ${i}H430 M${i} -40V190`}/>)}</g>
    <polyline points={coords.map(c=>c.join(",")).join(" ")} fill="none" stroke="#ba253d" strokeWidth="4"/>
    {coords.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={5} fill={i===0?"#17704d":"#aa1730"} stroke="white" strokeWidth="2"/>)}</svg>;
}
