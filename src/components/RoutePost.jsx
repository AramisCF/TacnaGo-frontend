import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Bookmark, Clock3, Heart, MapPin, MessageCircle, Route, Star, Waypoints } from "lucide-react";
import { getRouteById } from "../services/routeService";
import { getReviews, setLike } from "../services/reviewService";
import { setFavorite } from "../services/favoriteService";
import { useAction } from "../hooks/useAction";
import Avatar from "./Avatar";
import RoutePreview from "./RoutePreview";

const dates = new Intl.DateTimeFormat("es-PE", {day:"numeric", month:"short", year:"numeric", timeZone:"America/Lima"});
function publicationDate(value) {
  if (!value) return "";
  const date = new Date(value.length === 10 ? value + "T12:00:00Z" : value);
  return Number.isNaN(date.getTime()) ? "" : dates.format(date);
}

function PostMedia({ route }) {
  const photo = route.photos?.[0];
  const [failed, setFailed] = useState("");
  const showPhoto = photo && failed !== photo;
  return <div className="post-media">
    {showPhoto ? <img className="post-photo" src={photo} alt={`Fotografía del recorrido ${route.title}`}
      loading="lazy" onError={() => setFailed(photo)}/>
      : route.waypoints?.length ? <RoutePreview points={route.waypoints} wide/>
      : <div className="post-placeholder"><Waypoints size={48}/><span>Recorrido sin trazado</span></div>}
    {showPhoto && photo === "/calana-demo.jpg" && <small className="demo-credit">Foto de prueba · Antuaneg18</small>}
  </div>;
}

export default function RoutePost({ route, creator, owner, favoriteIds, onSaved, onReaction }) {
  const [like, setReaction] = useState(typeof route.liked === "boolean" ? {liked:route.liked,count:route.likeCount} : null);

  const [comments, setComments] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [attempt, retry] = useState(0);
  const card = useRef(null);
  const { run, busy, message } = useAction();
  const saved = favoriteIds?.includes(route.id);
  const needsReaction = like === null;
  useEffect(() => {
    if (!needsReaction) return;
    let active = true;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      getRouteById(route.id,owner).then(data => {
        if (active) setReaction({liked:data.liked, count:data.likeCount});
      }).catch(error => { if (active) setLoadError(error.message); });
    }, {rootMargin:"240px"});
    observer.observe(card.current);
    return () => { active = false; observer.disconnect(); };
  }, [route.id, owner, needsReaction, attempt]);

  function toggleComments() {
    if (expanded) { setExpanded(false); return; }
    run(async () => { setComments(await getReviews(route.id)); setExpanded(true); });
  }
  return <article className="feed-post" ref={card}>
    <div className="post-byline">
      <Link className="post-author" to={`/perfiles/${route.creatorId}`}>
        <Avatar user={creator}/><span><strong>{creator.name}</strong><time dateTime={route.createdAt}>{publicationDate(route.createdAt)}</time></span>
      </Link><span className="post-category">{route.category}</span>
    </div>
    <PostMedia route={route}/>
    <div className="post-body">
      <h3><Link className="post-link" to={`/rutas/${route.id}`}>{route.title}<ArrowUpRight size={19}/></Link></h3>
      <p className="post-itinerary"><MapPin size={16}/> {route.start} → {route.destination}</p>
      <p className="post-description">{route.description}</p>
      <div className="post-metrics"><span><Clock3/>{route.durationMin} min</span><span><Route/>{route.distanceKm} km</span>
        <span><Waypoints/>{route.stops?.length ?? route.waypoints?.length ?? 0} puntos</span><span><Star/>{Number(route.rating || 0).toFixed(1)}</span></div>
    </div>
    <div className="post-actions">
      <button aria-label="Me gusta" aria-pressed={like?.liked ?? false} disabled={busy || !like}
        onClick={()=>run(async()=>{const result=await setLike(route.id,!like.liked,owner);setReaction(result);onReaction(route.id,result);})}><Heart/> {like?.count ?? "…"}</button>
      <button aria-label="Comentarios" aria-expanded={expanded} disabled={busy} onClick={toggleComments}><MessageCircle/> {route.reviewCount} valoraciones</button>
      <button className="post-save" aria-label="Guardar en favoritos" aria-pressed={saved ?? false} disabled={busy || saved == null}
        onClick={()=>run(async()=>{const library=await setFavorite(route.id,!saved,owner);onSaved(route.id,library.favorites.includes(route.id));})}><Bookmark/></button>
    </div>
    {expanded && <section className="post-comments"><h4>Opiniones de la comunidad</h4>{comments.length ? comments.map(review=><p key={review.id}><strong>{review.userName}</strong> · {review.rating} ★<br/>{review.comment}</p>) : <p>Todavía no hay comentarios publicados.</p>}</section>}
    {message && <p role="alert" className="form-error">{message}</p>}
    {loadError && <div className="post-comments" role="alert">{loadError} <button onClick={()=>{setLoadError("");retry(attempt+1);}}>Reintentar</button></div>}
  </article>;
}
