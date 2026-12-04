import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import { divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";

const tacna = [-18.011, -70.249];
function Camera({ points, onPick, focus, location }) {
  const map = useMap();
  useMapEvents({ click(event) { onPick?.(event.latlng); } });
  useEffect(() => {
    if (location) map.setView(location, 16, {animate:false});
    else if (points.length > 1) map.fitBounds(points.map(p => [p.lat, p.lng]), {padding:[30,30], maxZoom:16, animate:false});
    else map.setView(points.length ? [points[0].lat,points[0].lng] : tacna, 15);
  }, [map, points, focus, location]);
  return null;
}
export default function RouteMap({ points, onPick }) {
  const [tiles,setTiles] = useState(true);
  const [failed,setFailed] = useState(false);
  const [focus,setFocus] = useState(0);
  const [location,setLocation] = useState(null);
  const [notice,setNotice] = useState("");
  function locate() {
    if (!navigator.geolocation) {setNotice("La ubicación no está disponible en este navegador.");return;}
    setNotice("Consultando tu ubicación…");
    navigator.geolocation.getCurrentPosition(({coords})=>{
      setLocation([coords.latitude,coords.longitude]);
      setNotice("Ubicación consultada solo para centrar el mapa.");
    },()=>setNotice("No se pudo consultar tu ubicación. Puedes centrar el recorrido."),{timeout:8000});
  }
  return <section aria-label="Mapa del recorrido">
    <MapContainer className="geo-map" center={tacna} zoom={15} zoomAnimation={false} markerZoomAnimation={false} scrollWheelZoom={false}>
      {tiles && <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        eventHandlers={{tileerror(){setTiles(false);setFailed(true);}}}/>}
      <Camera points={points} onPick={onPick} focus={focus} location={location}/>
      {location && <CircleMarker center={location} radius={7} color="#246ea0"><Popup>Tu ubicación</Popup></CircleMarker>}
      <Polyline smoothFactor={0} positions={points.map(p=>[p.lat,p.lng])} color="#ba263b" weight={5}/>
      {points.map((p,i)=><Marker key={i} position={[p.lat,p.lng]} title={p.name} alt={p.name}
        icon={divIcon({className:"way-marker",html:String(i+1),iconSize:[28,28],iconAnchor:[14,14]})}>
        <Popup><strong>{p.name}</strong><br/>{i===0?"Inicio":i===points.length-1?"Destino":"Parada intermedia"} · {p.lat.toFixed(4)}, {p.lng.toFixed(4)}</Popup>
      </Marker>)}
    </MapContainer>
    <div className="actions"><button type="button" onClick={()=>{setLocation(null);setFocus(f=>f+1);setNotice("");}}>Centrar recorrido</button>
      <button type="button" onClick={locate}>Mi ubicación</button>
      <button type="button" onClick={()=>{setTiles(!tiles);setFailed(false);}}>{tiles?"Ver esquema":"Ver calles"}</button></div>
    {failed && <p role="status">Calles sin conexión. El esquema mantiene los puntos y el recorrido.</p>}
    {notice && <p role="status">{notice}</p>}</section>;
}
