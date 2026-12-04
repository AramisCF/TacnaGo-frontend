import {useEffect,useState} from "react";
import {useParams,Link} from "react-router-dom";
import {getProfile} from "../services/userService";
import {getUserRoutes} from "../services/routeService";
import RouteCard from "../components/RouteCard";
import {getPublicCollections} from "../services/favoriteService";
import BottomNav from "../components/BottomNav";
export default function PublicProfile(){
  const {id}=useParams(),[data,setData]=useState(null),[error,setError]=useState("");
  useEffect(()=>{let active=true;Promise.all([getProfile(id),getUserRoutes(id),getPublicCollections(id)]).then(v=>active&&setData(v)).catch(e=>active&&setError(e.message));return ()=>{active=false;};},[id]);
  return <div className="app-shell"><main className="home-content"><Link to="/social">← Comunidad</Link>{error?<p role="alert">{error}</p>:!data?<p>Cargando perfil…</p>:<>
    <section className="panel"><div className="profile-avatar">{data[0].avatar?<img src={data[0].avatar} alt=""/>:data[0].name[0]}</div><h1>{data[0].name}</h1><p>{data[0].bio}</p><p>{data[0].location}</p><strong>{data[1].length} rutas · {data[0].completedTrips} viajes</strong></section>
    {data[2].map(c=><section className="panel" key={c.id}><h2>{c.name}</h2><div className="actions">{c.routes.map(r=><Link key={r.id} to={`/rutas/${r.id}`}>{r.title}</Link>)}{!c.routes.length&&<p>Colección sin rutas.</p>}</div></section>)}
    <h2>Rutas publicadas</h2>{!data[1].length&&<p>Todavía no hay rutas.</p>}{data[1].map(r=><RouteCard key={r.id} route={r} detailTo={`/rutas/${r.id}`}/>)}</>}</main><BottomNav active="social"/></div>;
}
