import {lazy,Suspense,useEffect,useState} from "react";
import {BrowserRouter,Routes,Route,Navigate} from "react-router-dom";
import {Contrast} from "lucide-react";
import CommunityLayout from "./components/CommunityLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import {dataMode,storedToken} from "./services/apiClient";
import {recover,logout as endSession} from "./services/authService";
const Login=lazy(()=>import("./pages/Login"));
const Home=lazy(()=>import("./pages/Home"));
const MisRutas=lazy(()=>import("./pages/MisRutas"));
const FormularioRuta=lazy(()=>import("./pages/FormularioRuta"));
const DetalleRuta=lazy(()=>import("./pages/DetalleRuta"));
const Admin=lazy(()=>import("./pages/Admin"));
const Favoritos=lazy(()=>import("./pages/Favoritos"));
const PublicProfile=lazy(()=>import("./pages/PublicProfile"));
const Social=lazy(()=>import("./pages/Social"));
const Recorridas=lazy(()=>import("./pages/Recorridas"));
const Notificaciones=lazy(()=>import("./pages/Notificaciones"));
export default function App(){
  const [user,setUser]=useState(()=>{
    try{return dataMode==="mock"?JSON.parse(sessionStorage.getItem("tacnaGoUser")):null;}catch{return null;}
  });
  const [restoring,setRestoring]=useState(()=>dataMode==="api" && !!storedToken());
  const [sessionError,setSessionError]=useState("");
  useEffect(()=>{
    let active=true;
    if(dataMode==="api" && storedToken()) recover().then(value=>{if(active)setUser(value);})
      .catch(e=>{if(active)setSessionError(e.message);}).finally(()=>{if(active)setRestoring(false);});
    return ()=>{active=false;};
  },[]);
  const [contrast,setContrast]=useState(()=>localStorage.getItem("tacna-contrast")==="true");
  const [expired,setExpired]=useState(false);
  useEffect(()=>{document.documentElement.dataset.contrast=String(contrast);localStorage.setItem("tacna-contrast",String(contrast));},[contrast]);
  useEffect(()=>{
    if(user&&dataMode==="mock")sessionStorage.setItem("tacnaGoUser",JSON.stringify(user));else sessionStorage.removeItem("tacnaGoUser");
    const expire=()=>{setUser(null);setExpired(true);};
    window.addEventListener("session-expired",expire);return ()=>window.removeEventListener("session-expired",expire);
  },[user]);
  async function logout(){
    try {if(dataMode==="api") await endSession();setUser(null);setSessionError("");}
    catch(e){setSessionError(e.message);}
  }
  if(restoring)return <p role="status">Recuperando sesión…</p>;
  const home=user?.role==="admin"?"/admin":"/";
  return <BrowserRouter>{sessionError&&<div role="alert">{sessionError} <button onClick={()=>window.location.reload()}>Reintentar</button><button onClick={()=>setSessionError("")}>Cerrar aviso</button></div>}<button type="button" className="theme-switch" aria-pressed={contrast} onClick={()=>setContrast(!contrast)}><Contrast size={14}/> Alto contraste</button>
    <Suspense fallback={<p className="state-message" role="status">Cargando pantalla…</p>}><Routes>
    <Route path="/login" element={user?<Navigate to={home} replace/>:<Login expired={expired} onLogin={u=>{setExpired(false);setUser(u);}}/>}/>
    <Route element={<ProtectedRoute user={user}/>}>

      <Route path="rutas/nueva" element={<FormularioRuta key="new" currentUser={user}/>}/>
      <Route path="rutas/:id/editar" element={<FormularioRuta key="edit" currentUser={user}/>}/>
      <Route path="rutas/:id" element={<DetalleRuta currentUser={user}/>}/>
      <Route path="mis-rutas" element={<MisRutas currentUser={user}/>}/>
      <Route path="favoritos" element={<Favoritos currentUser={user}/>}/>
      <Route path="perfiles/:id" element={<PublicProfile/>}/>
      <Route element={<CommunityLayout key={user?.id} user={user} onLogout={logout}/>}>
        <Route index element={<Home currentUser={user}/>}/>
        <Route path="social" element={<Social currentUser={user} onUpdate={setUser}/>}/>
        <Route path="recorridas" element={<Recorridas currentUser={user}/>}/>
        <Route path="notificaciones" element={<Notificaciones/>}/>
      </Route>
    </Route>
    <Route element={<ProtectedRoute user={user} admin/>}><Route path="admin" element={<Admin currentUser={user} onLogout={logout}/>}/></Route>
    <Route path="*" element={<Navigate to={user?home:"/login"} replace/>}/>
    </Routes></Suspense></BrowserRouter>;
}
