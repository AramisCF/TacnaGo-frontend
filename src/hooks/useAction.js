import {useRef,useState} from "react";
export function useAction(){
  const lock=useRef(false),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
  async function run(action,success=""){
    if(lock.current)return;
    lock.current=true;setBusy(true);setMessage("");
    try{await action();setMessage(success);}catch(e){setMessage(e.message);}
    finally{lock.current=false;setBusy(false);}
  }
  return {run,busy,message};
}
