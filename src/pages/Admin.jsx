import {useEffect,useState} from "react";
import {ShieldCheck} from "lucide-react";
import {overview,moderate} from "../services/adminService";
import {useAction} from "../hooks/useAction";
const groups={users:"Usuarios",routes:"Rutas publicadas",reviews:"Reseñas reportadas",incidents:"Incidencias"};
function detail(group,item){
  if(group==="users")return [item.email,item.location,item.bio,item.status==="suspended"?"Suspendido":"Activo"];
  if(group==="routes")return [item.creatorName,item.description,item.start+" → "+item.destination,item.distanceKm+" km · "+item.durationMin+" min",item.hidden?"Oculta":"Visible"];
  if(group==="reviews")return [item.userName,item.comment,item.rating+" estrellas","Ruta "+item.routeId,item.report?.reason||"Reporte previo de la comunidad",item.report?.createdAt];
  return [item.description,item.status,item.routeId && "Ruta "+item.routeId];
}
function options(group,item){
  if(group==="users")return item.status==="suspended"?[["activate","Reactivar"]]:[["suspend","Suspender"]];
  if(group==="routes")return [...(item.hidden?[]:[["hide","Ocultar"]]),["delete","Eliminar ruta"]];
  if(group==="reviews")return [["approve","Aprobar"],["delete","Eliminar reseña"]];
  if(item.status==="cerrada")return [];
  return [...(item.status==="abierta"?[["en atención","Atender"]]:[]),["cerrada","Cerrar incidencia"]];
}
export default function Admin({currentUser,onLogout}){
  const [group,setGroup]=useState("users"),[data,setData]=useState(null),[error,setError]=useState("");
  const {run,busy,message}=useAction();
  useEffect(()=>{let active=true;overview(currentUser.id).then(d=>active&&setData(d)).catch(e=>active&&setError(e.message));return ()=>{active=false;};},[currentUser.id]);
  function change(id,action){
    if(action==="delete"&&!window.confirm("¿Eliminar este contenido?"))return;
    run(async()=>{await moderate(group,id,action,currentUser.id);setData(await overview(currentUser.id));},"Cambio guardado.");
  }
  return <div className="app-shell"><header className="topbar"><strong><ShieldCheck size={20}/> Tacna GO</strong><button className="plain-action" onClick={onLogout}>Cerrar sesión</button></header>
    <main className="home-content"><h1>Panel de administración</h1><nav className="actions" aria-label="Módulos administrativos">{Object.entries(groups).map(([k,v])=><button key={k} aria-pressed={k===group} onClick={()=>setGroup(k)}>{v}</button>)}</nav>
    <h2>{groups[group]} {data && <small>({data[group].length})</small>}</h2>{error?<p role="alert">{error}</p>:!data?<p>Cargando panel…</p>:<>
    {!data[group].length&&<p className="empty-state">No hay elementos pendientes.</p>}{data[group].map(item=><details className="panel" key={group+item.id}><summary>{item.name||item.title||item.comment} · {group==="users"?(item.status==="active"?"Activo":"Suspendido"):group==="routes"?(item.hidden?"Oculta":"Visible"):group==="reviews"?"Reportada":item.status}</summary>
    {detail(group,item).filter(Boolean).map((v,i)=><p key={i}>{v}</p>)}<div className="actions">{options(group,item).map(([k,v])=><button key={k} disabled={busy} onClick={()=>change(item.id,k)}>{v}</button>)}</div></details>)}</>}{message&&<p role="status">{message}</p>}</main></div>;
}
