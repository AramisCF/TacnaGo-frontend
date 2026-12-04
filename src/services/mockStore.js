import { places, geometry } from "./geography.js";
const key="tacna-go-demo-v3";
export function openStore(users,routes,reviews,notifications,history) {
  try {
    const saved = globalThis.sessionStorage?.getItem(key);
    if (saved) {
      const state = JSON.parse(saved);
      // Actualizar solo la muestra original de sesiones anteriores.
      const calana = state.routes.find(route => route.id === "6" && route.creatorId === "u5");
      if (calana && !calana.updatedAt && !calana.photos?.length) calana.photos = ["/calana-demo.jpg"];
      return state;
    }
  } catch { /* El almacenamiento puede estar deshabilitado. */ }
  return {
    users:[...users.map(u=>({...u,role:"user",status:"active",preferences:[]})),{id:"admin",name:"Administración",email:"admin123@tacnago.pe",role:"admin",status:"active"}],
    routes:routes.map(r=>{
      const waypoints=r.stops.map(s=>places.find(p=>p.name===s));
      const sample=reviews.filter(v=>v.routeId===r.id);
      return {...r,waypoints,geometry:geometry(waypoints),photos:r.id==="6"?["/calana-demo.jpg"]:[],hidden:false,
        baseCount:r.reviewCount-sample.length,baseSum:r.rating*r.reviewCount-sample.reduce((s,v)=>s+v.rating,0)};
    }),
    reviews:reviews.map((v,i)=>({...v,userId:["u4","u2","u1"][i],userName:users.find(u=>u.id===["u4","u2","u1"][i]).name,status:i===0?"reported":"approved"})),
    notifications,history,following:{u1:["u2","u4"]},libraries:{},likes:{},
    incidents:[{id:"inc1",title:"Parada por verificar",description:"La comunidad solicita revisar el punto del Mercado Central.",routeId:"1",status:"abierta"}]
  };
}
export function persistStore(state) {
  try {globalThis.sessionStorage?.setItem(key,JSON.stringify(state));}
  catch {throw new Error("Se agotó el espacio de la demo. Reduce las fotografías.");}
}
