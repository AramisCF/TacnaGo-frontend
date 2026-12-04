import { useState } from "react";
import { Flag } from "lucide-react";
import { reportReview } from "../services/reviewService";
import { useAction } from "../hooks/useAction";

export default function ReportReview({ review, userId }) {
  const [reported, setReported] = useState(review.status === "reported");
  const [editing, setEditing] = useState(false);
  const [reason, setReason] = useState("Información incorrecta");
  const { run, busy, message } = useAction();
  if (review.userId === userId) return null;

  function submit(event) {
    event.preventDefault();
    run(async () => {
      await reportReview(review.id, reason, userId);
      setReported(true);
      setEditing(false);
    }, "Reporte enviado a moderación.");
  }
  return <div>
    {editing ? <form className="stack" onSubmit={submit}>
      <label>Motivo del reporte<select aria-label="Motivo del reporte" value={reason} onChange={e=>setReason(e.target.value)}>
        <option>Información incorrecta</option><option>Contenido ofensivo</option><option>Publicidad</option>
      </select></label>
      <div className="actions"><button disabled={busy}>Enviar reporte</button>
        <button disabled={busy} type="button" onClick={()=>setEditing(false)}>Cancelar</button></div>
    </form> : <div className="actions"><button disabled={reported} onClick={()=>setEditing(true)}>
      <Flag size={14}/> {reported ? "En moderación" : "Reportar reseña"}</button></div>}
    {message && <p role="status">{message}</p>}
  </div>;
}
