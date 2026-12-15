import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Search } from "lucide-react";
import { getRoutes } from "../services/routeService";
import { getProfile } from "../services/userService";
import { getLibrary } from "../services/favoriteService";
import { filterRoutes } from "../services/catalog";
import { useQueryField } from "../hooks/useQueryField";
import {getCategories} from "../services/referenceService";
import BottomNav from "../components/BottomNav";
import RoutePost from "../components/RoutePost";

export default function Home({ currentUser }) {
  const [catalog,setCatalog]=useState([]);
  const [routes,setRoutes]=useState([]);
  const [creators,setCreators]=useState({});
  const [favoriteIds,setFavoriteIds]=useState(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [attempt,retry]=useState(0);
  const [search,setSearch]=useQueryField("q");
  const [category,setCategory]=useQueryField("categoria","Todas");
  const [duration,setDuration]=useQueryField("duracion");
  const [rating,setRating]=useQueryField("estrellas");
  const [,setParams]=useSearchParams();

  useEffect(()=>{
    let active=true;
    async function load(){
      const [items,library,names]=await Promise.all([getRoutes(currentUser.id),getLibrary(currentUser.id),getCategories()]);
      if (!active) return;
      setCatalog(names);setRoutes(items);setFavoriteIds(library.favorites);setLoading(false);
      const ids=[...new Set(items.map(r=>r.creatorId))].filter(id=>id!==currentUser.id);
      const profiles=await Promise.allSettled(ids.map(getProfile));
      if (active) setCreators(Object.fromEntries(profiles.filter(p=>p.status==="fulfilled").map(({value})=>[value.id,value])));
    }
    load().catch(err=>{if(active){setError(err.message);setLoading(false);}});
    return ()=>{active=false;};
  },[currentUser.id,attempt]);

  function updateSaved(id, saved) {
    setFavoriteIds(ids => saved ? [...new Set([...ids,id])] : ids.filter(item=>item!==id));
  }
  function updateReaction(id, reaction) {
    setRoutes(items=>items.map(item=>item.id===id ? {...item,liked:reaction.liked,likeCount:reaction.count} : item));
  }
  const categories=["Todas",...catalog];
  const filtered=filterRoutes(routes,{search,category,duration,rating,preferences:currentUser.preferences});
  return <><main className="feed-page">
    <section className="feed-intro">
      <p className="feed-location"><MapPin size={14}/> INICIO · TACNA, PERÚ</p>
      <h1>¡Hola, {currentUser.name.split(" ")[0]}!</h1>
      <p>Encuentra tu próximo recorrido por Tacna.</p>
    </section>
    <section className="feed-search" aria-label="Buscar y filtrar rutas">
      <label className="feed-input"><Search size={20}/><input type="search" aria-label="Buscar rutas" placeholder="¿A dónde vas?" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <div className="feed-filters">
        <label>Categoría<select aria-label="Filtrar por categoría" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label>Duración<select aria-label="Duración" value={duration} onChange={e=>setDuration(e.target.value)}><option value="">Todas</option>{[15,30,60].map(v=><option key={v} value={v}>Hasta {v} min</option>)}</select></label>
        <label>Calificación<select aria-label="Calificación" value={rating} onChange={e=>setRating(e.target.value)}><option value="">Todas</option>{[3,4,4.5,5].map(v=><option key={v} value={v}>{v} ★ o más</option>)}</select></label>
      </div>
    </section>
    <section className="feed-stream"><div className="feed-section-title"><div><h2>Rutas cerca de ti</h2><p>Desde el Paseo Cívico · Comunidad</p></div><span aria-live="polite">{filtered.length} rutas</span></div>
      {loading && <p role="status">Cargando rutas…</p>}
      {error && <div className="form-error" role="alert">{error} <button onClick={()=>{setError("");setLoading(true);retry(attempt+1);}}>Reintentar</button></div>}
      {!loading&&!error&&!filtered.length && <div className="empty-state"><Search/><h3>No encontramos rutas</h3><button className="secondary-button" onClick={()=>setParams({},{replace:true})}>Limpiar filtros</button></div>}
      {filtered.map(route=><RoutePost key={route.id} route={route} owner={currentUser.id} favoriteIds={favoriteIds} onSaved={updateSaved} onReaction={updateReaction}
        creator={route.creatorId===currentUser.id?currentUser:creators[route.creatorId]||{name:route.creatorName}}/>)}
    </section></main><BottomNav active="home"/></>;
}
