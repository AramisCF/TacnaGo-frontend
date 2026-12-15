import {useEffect,useState} from "react";
import {updateProfile} from "../services/userService";
import {getCategories} from "../services/referenceService";
import {readPhoto} from "../services/photo";
import {useAction} from "../hooks/useAction";
export default function ProfileEditor({profile,onSave}){
  const [data,setData]=useState(profile),{run,busy,message}=useAction();
  const [categories,setCategories]=useState([]),[error,setError]=useState("");
  useEffect(()=>{let active=true;getCategories().then(v=>active&&setCategories(v)).catch(e=>active&&setError(e.message));return ()=>{active=false;};},[]);
  function field(k,v){setData(d=>({...d,[k]:v}));}
  return <form className="panel stack" onSubmit={e=>{e.preventDefault();run(async()=>onSave(await updateProfile(data,profile.id)));}}>
    <h2>Editar perfil</h2>{[["name","Nombre"],["bio","Biografía"],["location","Ubicación"]].map(([k,label])=><label key={k}>{label}<input required={k==="name"} value={data[k]||""} onChange={e=>field(k,e.target.value)}/></label>)}
    <label>Foto de perfil<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const file=e.target.files[0];if(file)run(async()=>field("avatar",await readPhoto(file)));}}/></label>
    {data.avatar&&<img className="thumb" alt="Vista previa del perfil" src={data.avatar}/>}
    {error&&<p role="alert">{error}</p>}<fieldset><legend>Categorías favoritas</legend>{categories.map(c=><label key={c}><span><input type="checkbox" checked={data.preferences?.includes(c)||false} onChange={e=>field("preferences",e.target.checked?[...(data.preferences||[]),c]:data.preferences.filter(p=>p!==c))}/> {c}</span></label>)}</fieldset>
    {message&&<p role="status">{message}</p>}<button disabled={busy} className="primary-button">Guardar perfil</button></form>;
}
