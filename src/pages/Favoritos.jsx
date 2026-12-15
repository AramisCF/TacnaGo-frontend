import {useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {getRoutes} from "../services/routeService";
import {getLibrary,setFavorite,saveCollection,updateCollection,deleteCollection} from "../services/favoriteService";
import {useAction} from "../hooks/useAction";
import BottomNav from "../components/BottomNav";
function Collection({item,routes,submit,remove,busy}){
  const [name,setName]=useState(item.name),[ids,setIds]=useState(item.routeIds);
  const [visibility,setVisibility]=useState(item.visibility||"private");
  return <form className="panel stack" onSubmit={e=>{e.preventDefault();submit({name,routeIds:ids,visibility});}}>
    <h2>{item.name}</h2><label>Nombre de colección<input required value={name} onChange={e=>setName(e.target.value)}/></label>
    <label>Visibilidad<select aria-label="Visibilidad" value={visibility} onChange={e=>setVisibility(e.target.value)}><option value="private">Solo yo</option><option value="public">Visible en mi perfil público</option></select></label>
    <fieldset><legend>Rutas guardadas</legend>{routes.map(r=><label key={r.id}><span><input type="checkbox" checked={ids.includes(r.id)} onChange={e=>setIds(e.target.checked?[...ids,r.id]:ids.filter(x=>x!==r.id))}/> {r.title}</span></label>)}</fieldset>
    <button disabled={busy} className="secondary-button">Guardar colección</button><button type="button" disabled={busy} onClick={()=>{if(window.confirm("¿Eliminar esta colección?"))remove();}}>Eliminar colección</button></form>;
}
export default function Favoritos({currentUser}){
  const owner=currentUser.id,[lib,setLib]=useState(null),[routes,setRoutes]=useState([]),[name,setName]=useState(""),[error,setError]=useState("");
  const {run,busy,message}=useAction();
  useEffect(()=>{let active=true;Promise.all([getLibrary(owner),getRoutes()]).then(([l,r])=>{if(active){setLib(l);setRoutes(r);}}).catch(e=>active&&setError(e.message));return ()=>{active=false;};},[owner]);
  const saved=routes.filter(r=>lib?.favorites.includes(r.id));
  return <div className="app-shell"><main className="home-content"><Link to="/social">← Social</Link><h1>Favoritos y colecciones</h1>
    {error?<p role="alert">{error}</p>:!lib?<p>Cargando favoritos…</p>:<><section className="panel"><h2>Rutas guardadas</h2>{!saved.length&&<p>Guarda una ruta desde su detalle para añadirla aquí.</p>}
    {saved.map(r=><div className="actions" key={r.id}><Link to={`/rutas/${r.id}`}>{r.title}</Link><button disabled={busy} onClick={()=>run(async()=>setLib(await setFavorite(r.id,false,owner)))}>Quitar de favoritos</button></div>)}</section>
    <form className="panel stack" onSubmit={e=>{e.preventDefault();run(async()=>{setLib(await saveCollection({name},owner));setName("");},"Colección creada.");}}><label>Nueva colección<input required value={name} onChange={e=>setName(e.target.value)}/></label><button className="primary-button" disabled={busy}>Crear colección</button></form>
    {lib.collections.map(c=><Collection key={JSON.stringify(c)} item={c} remove={()=>run(async()=>setLib(await deleteCollection(c.id,owner)),"Colección eliminada.")} routes={saved} busy={busy} submit={data=>run(async()=>setLib(await updateCollection(c.id,data,owner)),"Colección actualizada.")}/>)}</>}
    {message&&<p role="status">{message}</p>}</main><BottomNav active="social"/></div>;
}
