import {useEffect,useRef,useState} from "react";
import {Link,useNavigate,useParams} from "react-router-dom";
import RouteMap from "../components/RouteMap";
import BottomNav from "../components/BottomNav";
import {createRoute,getRouteById,updateRoute} from "../services/routeService";
import {getCategories,getPlaces} from "../services/referenceService";
import {dataMode} from "../services/apiClient";
import {estimate} from "../services/geography";
import {readPhoto} from "../services/photo";
export default function FormularioRuta({currentUser}){
  const {id}=useParams(),navigate=useNavigate();
  const [categories,setCategories]=useState([]),[places,setPlaces]=useState([]);
  const [points,setPoints]=useState([]),[form,setForm]=useState({title:"",description:"",category:"",photos:[]});
  const [target,setTarget]=useState("start"),[error,setError]=useState(""),[busy,setBusy]=useState(false),[ready,setReady]=useState(!id);
  const previews=useRef([]);
  useEffect(()=>{
    let active=true;
    const urls=previews.current;
    Promise.all([getCategories(),getPlaces()]).then(([names,locations])=>{
      if(active){setCategories(names);setPlaces(locations);setForm(f=>({...f,category:f.category||names[0]||""}));}
    }).catch(e=>active&&setError(e.message));
    return ()=>{active=false;urls.splice(0).forEach(url=>URL.revokeObjectURL(url));};
  },[]);
  useEffect(()=>{
    let active=true;
    if(id)getRouteById(id).then(r=>{
      if(!active)return;
      if(r.creatorId!==currentUser.id)throw Error("Solo puedes editar tus rutas.");
      setPoints(r.waypoints);setForm(r);setTarget("stop");setReady(true);
    }).catch(e=>active&&setError(e.message));
    return ()=>{active=false;};
  },[id,currentUser.id]);
  function pick(point){
    if(target==="start"){setPoints([point,...points.slice(1)]);setTarget("end");}
    else if(target==="end"){setPoints([...(points.length<2?points:points.slice(0,-1)),point]);setTarget("stop");}
    else setPoints([...points.slice(0,-1),point,points.at(-1)]);
  }
  function change(key,value){setForm(f=>({...f,[key]:value}));}
  async function photos(files){
    setBusy(true);setError("");
    try{if(files.length+form.photos.length>4)throw Error("Puedes adjuntar hasta cuatro fotografías.");
      change("photos",[...form.photos,...await Promise.all(Array.from(files,async file=>{if(dataMode==="mock")return readPhoto(file);if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>5000000)throw Error("Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.");const url=URL.createObjectURL(file);previews.current.push(url);return url;}))]);}
    catch(e){setError(e.message);}finally{setBusy(false);}
  }
  async function submit(e){
    e.preventDefault();setBusy(true);setError("");
    try{const data={title:form.title.trim(),description:form.description.trim(),category:form.category,photos:form.photos,waypoints:points};
      if(!data.title||!data.description||!data.category||points.length<2||!estimate(points).distanceKm)throw Error("Completa el nombre, descripción e inicio y destino distintos.");
      if(id)await updateRoute(id,data,currentUser.id);else await createRoute(data,currentUser.id);
      navigate("/mis-rutas",{replace:true,state:{message:id?"Cambios guardados.":"Ruta publicada."}});
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  const metrics=estimate(points);
  return <div className="app-shell"><header className="topbar"><Link to="/mis-rutas">← Mis Rutas</Link><strong>Tacna GO</strong></header><main className="home-content">
    <h1>{id?"Editar ruta":"Crear viaje"}</h1>{error&&<p role="alert" className="form-error">{error}</p>}
    {!ready&&!error&&<p>Cargando recorrido…</p>}{ready&&<form onSubmit={submit}>
    <section className="panel"><h2>Traza el recorrido</h2><p>Elige el tipo de punto y toca el mapa o selecciona un lugar de Tacna.</p>
    <div className="actions">{[["start","Inicio"],["end","Destino"],["stop","Parada intermedia"]].map(([k,label],i)=><button type="button" key={k} disabled={points.length<i} aria-pressed={target===k} onClick={()=>setTarget(k)}>{label}</button>)}</div>
    <label>Lugar de referencia<select aria-label="Lugar de referencia" className="field" value="" onChange={e=>{const {name,lat,lng}=places[Number(e.target.value)];pick({name,lat,lng});}}><option value="" disabled>Seleccionar lugar</option>{places.map((p,i)=><option value={i} key={p.id||p.name}>{p.name}</option>)}</select></label>
    <RouteMap points={points} onPick={({lat,lng})=>pick({name:target==="start"?"Inicio":target==="end"?"Destino":"Parada "+(points.length-1),lat,lng})}/>
    <ol>{points.map((p,i)=><li key={i}><label>Nombre del punto {i+1}<input className="field" required value={p.name} onChange={e=>setPoints(points.map((item,j)=>i===j?{...p,name:e.target.value}:item))}/></label>{i>0&&i<points.length-1&&<button type="button" className="plain-action" onClick={()=>setPoints(points.filter((_,j)=>i!==j))}>Quitar parada</button>}</li>)}</ol>
    {points.length>=2&&<p><strong>{metrics.distanceKm} km · {metrics.durationMin} min</strong> estimados · recorrido simulado</p>}</section>
    <section className="panel stack"><h2>Detalles de la publicación</h2>
    <label>Nombre de ruta<input value={form.title} maxLength={100} required onChange={e=>change("title",e.target.value)}/></label>
    <label>Descripción<textarea aria-label="Descripción" value={form.description} maxLength={1600} required onChange={e=>change("description",e.target.value)}/></label>
    <label>Categoría<select aria-label="Categoría" value={form.category} onChange={e=>change("category",e.target.value)}>{[...new Set([...categories,form.category])].map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Fotografías (hasta cuatro)<input type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{photos(Array.from(e.target.files));e.target.value="";}}/></label>
    <div className="actions">{form.photos.map((p,i)=><div key={i}><img className="thumb" src={p} alt={"Foto "+(i+1)}/><button type="button" onClick={()=>change("photos",form.photos.filter((_,j)=>i!==j))}>Quitar foto {i+1}</button></div>)}</div>
    <button className="primary-button" disabled={busy}>{busy?"Procesando…":id?"Guardar cambios":"Publicar ruta"}</button></section></form>}</main><BottomNav active="create"/></div>;
}
