import {useState} from "react";
import {useAction} from "../hooks/useAction";
import {saveReview,setLike,deleteReview} from "../services/reviewService";
import {setFavorite} from "../services/favoriteService";
import {completeRoute} from "../services/historyService";
import {Star,Heart,Bookmark,Check} from "lucide-react";
export default function RouteActions({route,owner,saved,ownReview,onReview}){
  const [favorite,save]=useState(saved),[like,likeState]=useState({liked:!!route.liked,count:route.likeCount||0});
  const [rating,rate]=useState(ownReview?.rating||0),[comment,write]=useState(ownReview?.comment||""),[completed,complete]=useState(false);
  const {run,busy,message}=useAction();
  return <section className="panel"><h2>Tu experiencia</h2><div className="actions">
    <button disabled={busy} aria-pressed={like.liked} onClick={()=>run(async()=>likeState(await setLike(route.id,!like.liked,owner)))}><Heart size={16}/> Me gusta · {like.count}</button>
    <button disabled={busy} aria-pressed={favorite} onClick={()=>run(async()=>{await setFavorite(route.id,!favorite,owner);save(!favorite);})}><Bookmark size={16}/> {favorite?"Quitar de favoritos":"Guardar ruta"}</button>
    <button disabled={busy||completed} onClick={()=>run(async()=>{await completeRoute(route.id,owner);complete(true);},"Recorrido añadido al historial.")}><Check size={16}/> {completed?"Registrado":"Registrar como recorrida"}</button></div>
    <form className="stack" onSubmit={e=>{e.preventDefault();run(async()=>{if(!rating||!comment.trim())throw Error("Marca las estrellas y escribe tu comentario.");await saveReview(route.id,{rating,comment},owner);await onReview();},"Reseña guardada.");}}>
    <fieldset><legend>Tu calificación</legend>{[1,2,3,4,5].map(i=><label className="star-choice" key={i}><input type="radio" name="rating" required checked={rating===i} onChange={()=>rate(i)} aria-label={i+" estrellas"}/><Star size={23} fill={i<=rating?"currentColor":"none"}/></label>)}</fieldset>
    <label htmlFor="route-comment">Comentario</label><textarea id="route-comment" value={comment} required maxLength={1200} onChange={e=>write(e.target.value)}/>
    <button className="primary-button" disabled={busy}>{ownReview?"Actualizar reseña":"Publicar reseña"}</button>{ownReview&&<button type="button" disabled={busy} onClick={()=>{if(window.confirm("¿Eliminar tu reseña?"))run(async()=>{await deleteReview(route.id,owner);rate(0);write("");await onReview();},"Reseña eliminada.");}}>Eliminar mi reseña</button>}</form>{message&&<p role="status">{message}</p>}</section>;
}
