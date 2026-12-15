import { geometry,estimate } from "./geography.js";
import {persistStore} from "./mockStore.js";
export function createMockApi(initial) {
  let db=initial;
  // Verificadores ficticios separados del perfil público durante la sesión de demo.
  db.demoVerifiers ??= {};
  const uid=()=>crypto.randomUUID();
  const now=()=>new Date().toISOString();
  const fail=message=>{throw new Error(message);};
  const user=id=>db.users.find(u=>u.id===id)||fail("Usuario no encontrado.");
  const visible=()=>db.routes.filter(r=>!r.hidden);
  const route=id=>visible().find(r=>r.id===id)||fail("Ruta no disponible.");
  const profile=id=>({...user(id),createdRoutes:visible().filter(r=>r.creatorId===id).length,completedTrips:db.history.filter(h=>h.userId===id).length});
  const library=id=>db.libraries[id]??={favorites:[],collections:[]};
  function notify(userId,type,title,message,actorId=null,routeId=null) {
    if(userId!==actorId) db.notifications.unshift({id:uid(),userId,type,title,message,actorId,routeId,createdAt:now(),read:false});
  }
  function aggregate(r) {
    const votes=db.reviews.filter(v=>v.routeId===r.id);
    r.reviewCount=(r.baseCount||0)+votes.length;
    r.rating=r.reviewCount?((r.baseSum||0)+votes.reduce((sum,v)=>sum+v.rating,0))/r.reviewCount:0;
  }
  function routeData(data) {
    const {title,description,category,waypoints,photos=[]}=data;
    if(!title?.trim()||!description?.trim()||!waypoints||waypoints.length<2||waypoints.some(p=>!p.name.trim()||!Number.isFinite(p.lat)||Math.abs(p.lat)>90||!Number.isFinite(p.lng)||Math.abs(p.lng)>180)) fail("Completa los datos y marca inicio y destino.");
    if(!estimate(waypoints).distanceKm) fail("Selecciona puntos distintos.");
    return {title:title.trim(),description:description.trim(),category,waypoints,photos,geometry:geometry(waypoints),stops:waypoints.map(p=>p.name),start:waypoints[0].name,destination:waypoints.at(-1).name,...estimate(waypoints)};
  }
  function removeRoute(id) {
    db.routes=db.routes.filter(r=>r.id!==id);
    for(const key of ["history","reviews","notifications"]) db[key]=db[key].filter(x=>x.routeId!==id);
    for(const lib of Object.values(db.libraries)){
      lib.favorites=lib.favorites.filter(x=>x!==id);
      for(const c of lib.collections)c.routeIds=c.routeIds.filter(x=>x!==id);
    }
    delete db.likes[id];
  }
  const changes={
    deleteReview(id,owner){const r=route(id);db.reviews=db.reviews.filter(v=>v.routeId!==id||v.userId!==owner);aggregate(r);},
    deleteCollection(id,owner){const lib=library(owner);lib.collections=lib.collections.filter(c=>c.id!==id);return lib;},
    updateProfile(data,id){
      if(!data.name?.trim())fail("Escribe tu nombre.");
      Object.assign(user(id),{name:data.name.trim(),bio:data.bio,location:data.location,avatar:data.avatar,preferences:data.preferences});
      db.routes.filter(r=>r.creatorId===id).forEach(r=>r.creatorName=user(id).name);
      db.reviews.filter(v=>v.userId===id).forEach(v=>v.userName=user(id).name);
      return profile(id);
    },
    createRoute(data,id){
      const r={...routeData(data),id:uid(),creatorId:id,creatorName:user(id).name,createdAt:now(),rating:0,reviewCount:0,hidden:false};
      db.routes.unshift(r);
      for(const [follower,ids] of Object.entries(db.following))if(ids.includes(id))notify(follower,"route","Nueva ruta",r.title,id,r.id);
      return r;
    },
    updateRoute(id,data,owner){const r=route(id);if(r.creatorId!==owner)fail("No puedes editar una ruta ajena.");return Object.assign(r,routeData(data),{updatedAt:now()});},
    deleteRoute(id,owner){if(route(id).creatorId!==owner)fail("No puedes eliminar una ruta ajena.");removeRoute(id);},
    followUser(id,target){user(target);const ids=db.following[id]??=[];if(!ids.includes(target)&&id!==target){ids.push(target);notify(target,"follow","Nuevo seguidor",user(id).name+" comenzó a seguirte.",id);}},
    unfollowUser(id,target){db.following[id]=(db.following[id]||[]).filter(x=>x!==target);},
    saveReview(id,data,owner){
      const r=route(id);
      if(!Number.isInteger(data.rating)||data.rating<1||data.rating>5||!data.comment?.trim())fail("Selecciona de 1 a 5 estrellas y escribe un comentario.");
      let v=db.reviews.find(x=>x.routeId===id&&x.userId===owner);
      if(!v){v={id:uid(),routeId:id,userId:owner};db.reviews.unshift(v);}
      Object.assign(v,{comment:data.comment.trim(),rating:data.rating,createdAt:now(),userName:user(owner).name,status:v.status||"approved"});
      aggregate(r);notify(r.creatorId,"review","Nueva valoración",r.title,owner,id);
      notify(r.creatorId,"comment","Comentario en tu ruta",v.comment,owner,id);
      return v;
    },
    createIncident({routeId,description},actor) {
      const publication=route(routeId);
      if(user(actor).role!=="user" || !description?.trim() || description.length>800)fail("Incidencia inválida.");
      const incident={id:uid(),routeId,reporterId:actor,title:publication.title,description:description.trim(),status:"abierta",createdAt:now()};
      db.incidents.unshift(incident);
      return incident;
    },
    reportReview(id,reason,actor) {
      const review=db.reviews.find(item=>item.id===id);
      if(!review || review.userId===actor)fail("Esta reseña no se puede reportar.");
      route(review.routeId);
      if(user(actor).role!=="user" || !reason?.trim())fail("Indica el motivo del reporte.");
      if(review.status!=="reported")review.report={reason,reporterId:actor,createdAt:now()};
      review.status="reported";
    },
    setLike(id,liked,owner){route(id);const ids=(db.likes[id]||[]).filter(x=>x!==owner);if(liked)ids.push(owner);db.likes[id]=ids;return {liked,count:ids.length};},
    completeRoute(id,owner){route(id);db.history.unshift({id:uid(),userId:owner,routeId:id,completedAt:now()});},
    markNotificationRead(id,owner){const n=db.notifications.find(n=>n.id===id&&n.userId===owner);if(!n)fail("Notificación no disponible.");n.read=true;return n;},
    markAllNotificationsRead(owner){db.notifications.filter(n=>n.userId===owner).forEach(n=>n.read=true);},
    setFavorite(id,saved,owner){route(id);const lib=library(owner);lib.favorites=lib.favorites.filter(x=>x!==id);if(saved)lib.favorites.push(id);else lib.collections.forEach(c=>c.routeIds=c.routeIds.filter(x=>x!==id));return lib;},
    saveCollection(data,owner){if(!data.name?.trim())fail("Escribe un nombre.");library(owner).collections.push({id:uid(),name:data.name.trim(),visibility:"private",routeIds:[]});return library(owner);},
    updateCollection(id,data,owner){const lib=library(owner),c=lib.collections.find(x=>x.id===id);if(!c||!data.name?.trim())fail("Colección inválida.");Object.assign(c,{name:data.name.trim(),visibility:data.visibility==="public"?"public":"private",routeIds:[...new Set(data.routeIds.filter(x=>lib.favorites.includes(x)))]});return lib;},
    moderate(group,id,action,actor){
      if(user(actor).role!=="admin")fail("Acceso denegado.");
      if(group==="users"&&id!==actor&&["suspend","activate"].includes(action))user(id).status=action==="suspend"?"suspended":"active";
      else if(group==="routes"&&action==="delete")removeRoute(id);
      else if(group==="routes"&&action==="hide")db.routes.find(r=>r.id===id).hidden=true;
      else if(group==="reviews"){
        const v=db.reviews.find(v=>v.id===id);if(!v || v.status!=="reported")fail("Esta reseña ya no está en moderación.");
        if(action==="approve"){v.status="approved";delete v.report;}else if(action==="delete"){db.reviews=db.reviews.filter(x=>x!==v);aggregate(db.routes.find(r=>r.id===v.routeId));}else fail("Acción inválida.");
      }else if(group==="incidents"&&["en atención","cerrada"].includes(action)){
        const incident=db.incidents.find(i=>i.id===id);
        if(!incident || incident.status==="cerrada")fail("Esta incidencia ya no está abierta.");
        incident.status=action;
      }
      else fail("Acción no disponible.");
    }
  };
  const reads={
    getFollowers:id=>Object.keys(db.following).filter(follower=>db.following[follower].includes(id)),
    getRoutes:owner=>visible().map(r=>({...r,liked:(db.likes[r.id]||[]).includes(owner),likeCount:(db.likes[r.id]||[]).length})),getMyRoutes:id=>visible().filter(r=>r.creatorId===id),getUserRoutes:id=>visible().filter(r=>r.creatorId===id),
    getRouteById:(id,owner)=>({...route(id),liked:(db.likes[id]||[]).includes(owner),likeCount:(db.likes[id]||[]).length}),
    getUserById:profile,getProfile:profile,getCommunity:id=>db.users.filter(u=>u.id!==id&&u.role!=="admin"&&u.status==="active").map(u=>({...profile(u.id),isFollowing:(db.following[id]||[]).includes(u.id)})),
    getReviews:id=>db.reviews.filter(v=>v.routeId===id).map(v=>{const visibleReview={...v};delete visibleReview.report;return visibleReview;}),
    getHistory:id=>db.history.filter(h=>h.userId===id).sort((a,b)=>b.completedAt.localeCompare(a.completedAt)).map(h=>({...h,route:visible().find(r=>r.id===h.routeId)})).filter(h=>h.route),
    getNotifications:id=>db.notifications.filter(n=>n.userId===id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)),
    getPublicCollections:id=>library(id).collections.filter(c=>c.visibility==="public").map(c=>({id:c.id,name:c.name,routes:visible().filter(r=>c.routeIds.includes(r.id)).map(({id,title})=>({id,title}))})),
    getLibrary:id=>library(id),overview:id=>{if(user(id).role!=="admin")fail("Acceso denegado.");return {users:db.users.filter(u=>u.role!=="admin"),routes:db.routes,reviews:db.reviews.filter(v=>v.status==="reported"),incidents:db.incidents};}
  };
  const api={};
  for(const [name,fn] of Object.entries({...reads,...changes}))api[name]=async(...args)=>{
    const before=changes[name]&&structuredClone(db);
    try{const result=fn(...args);if(before)persistStore(db);return structuredClone(result);}
    catch(error){if(before)db=before;throw error;}
  };
  const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)))).join(",");
  api.register=async(name,email,password)=>{
    email=email.trim().toLowerCase();
    if(!name.trim()||!/^\S+@\S+\.\S+$/.test(email)||password.length<6)fail("Revisa los datos de registro.");
    const salt=uid();
    const hash=await digest(salt+password);
    if(db.users.some(u=>u.email===email))fail("Este correo ya está registrado.");
    const u={id:uid(),name:name.trim(),email,bio:"",avatar:"",location:"Tacna, Perú",preferences:[],role:"user",status:"active"};
    db.users.push(u);db.demoVerifiers[u.id]={salt,hash};
    try{persistStore(db);}catch(e){db.users.pop();delete db.demoVerifiers[u.id];throw e;}
    return profile(u.id);
  };
  api.login=async(email,password)=>{
    const u=db.users.find(u=>u.email===email.trim().toLowerCase());
    if(!u)fail("Correo o contraseña incorrectos.");
    const verifier=db.demoVerifiers[u.id];
    const valid=u.id==="u1"?password==="123456":u.id==="admin"?password==="654321":verifier && verifier.hash===await digest(verifier.salt+password);
    if(!valid)fail("Correo o contraseña incorrectos.");if(u.status==="suspended")fail("Cuenta suspendida.");return profile(u.id);
  };
  return api;
}
