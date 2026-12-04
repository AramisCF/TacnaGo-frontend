
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { History, CalendarDays, Route as RouteIcon } from "lucide-react";

import * as historyService from "../services/historyService";
import {useQueryField} from "../hooks/useQueryField";
import {matchesText} from "../services/catalog";
import RouteCard from "../components/RouteCard";
import BottomNav from "../components/BottomNav";

function Recorridas({ currentUser }) {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [query,setQuery]=useQueryField("q");
  const matches=history.filter(({route})=>matchesText(query,[route.title,route.creatorName]));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        setLoading(true);
        const data = await historyService.getHistory(currentUser.id);

        if (active) {
          setHistory(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "No se pudo cargar el historial.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [currentUser.id]);

  return (
    <div>

      <main className="home-content">
        <section className="welcome-section">
          <p className="eyebrow">TUS ACTIVIDADES</p>
          <h1>Recorridas</h1>

          <p className="section-subtitle">
            Consulta los recorridos que has realizado.
          </p>
        </section>

        <div className="history-summary">
          <CalendarDays size={20} />

          <span>
            {history.length} recorridos registrados
          </span>
        </div>

        <label>Buscar ruta o creador<input className="field" type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        {!loading&&history.length>0&&!matches.length&&<p>Sin coincidencias.</p>}
        {loading && (
          <div className="state-message">
            Cargando historial...
          </div>
        )}

        {error && (
          <div className="form-error">{error}</div>
        )}

        {!loading && history.length === 0 && !error && (
          <div className="empty-state">
            <History size={34} />

            <h3>Tu historial está vacío</h3>

            <p>
              Aquí podrás consultar tus recorridos completados.
            </p>
          </div>
        )}

        {!loading && history.length > 0 && (
          <section className="route-list">
            {matches.map((item) => (
              <div className="history-item" key={item.id}>
                <div className="history-date">
                  <RouteIcon size={15} />
                  <span>
                    {item.completedAt.slice(0,10)} · {item.route.creatorName}
                  </span>
                </div>

                <RouteCard
                  route={item.route}
                  onOpen={() =>
                    navigate(`/rutas/${item.route.id}`)
                  }
                />
              </div>
            ))}
          </section>
        )}
      </main>

      <BottomNav active="history" />
    </div>
  );
}

export default Recorridas;

