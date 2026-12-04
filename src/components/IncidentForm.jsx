import { useState } from "react";
import { useAction } from "../hooks/useAction";
import { createIncident } from "../services/incidentService";

export default function IncidentForm({ routeId, userId }) {
  const [description,setDescription] = useState("");
  const [open,setOpen] = useState(false);
  const { run,busy,message } = useAction();
  function submit(event) {
    event.preventDefault();
    run(async () => {
      if (!description.trim()) throw new Error("Describe el problema con la ruta.");
      await createIncident({routeId,description:description.trim()},userId);
      setDescription("");setOpen(false);
    }, "Incidencia enviada a administración.");
  }
  return <section className="panel">
    {open ? <form className="stack" onSubmit={submit}><label htmlFor="incident">Problema con el recorrido</label>
      <textarea id="incident" required maxLength={800} value={description} onChange={e=>setDescription(e.target.value)}/>
      <div className="actions"><button disabled={busy}>Enviar incidencia</button><button type="button" disabled={busy} onClick={()=>setOpen(false)}>Cancelar</button></div>
    </form> : <button className="plain-action" onClick={()=>setOpen(true)}>Informar de un problema con la ruta</button>}
    {message && <p role="status">{message}</p>}
  </section>;
}
