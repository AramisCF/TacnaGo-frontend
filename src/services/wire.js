export function normalizeResponse(value,base,key=""){
  if(value==null)return value;
  if(Array.isArray(value)){
    if(key==="favorites"||key==="routeIds")return value.map(String);
    if(key==="photos")return value.map(id=>base+"/photos/"+encodeURIComponent(id));
    return value.map(item=>normalizeResponse(item,base));
  }
  if(typeof value==="object"){
    return Object.fromEntries(Object.entries(value).map(([raw,item])=>{
      const name=raw.replace(/_([a-z])/g,(_,letter)=>letter.toUpperCase());
      return [name,normalizeResponse(item,base,name)];
    }));
  }
  return key==="id"||key.endsWith("Id")?String(value):value;
}
