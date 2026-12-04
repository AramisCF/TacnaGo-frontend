import {useSearchParams} from "react-router-dom";
export function useQueryField(key,initial=""){
  const [params,setParams]=useSearchParams();
  return [params.get(key)??initial,value=>setParams(old=>{
    const next=new URLSearchParams(old);
    if(value===initial)next.delete(key);else next.set(key,value);
    return next;
  },{replace:true})];
}
