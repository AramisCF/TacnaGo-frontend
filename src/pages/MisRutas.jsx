
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  Bookmark,
  CirclePlus,
  Route as RouteIcon,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import * as routeService from "../services/routeService";
import RouteCard from "../components/RouteCard";
import BottomNav from "../components/BottomNav";

function MisRutas({ currentUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [message, setMessage] = useState(
    location.state?.message || ""
  );

  const [deletingId, setDeletingId] = useState(null);

  // =====================================
  // CARGAR MIS RUTAS
  // =====================================

  useEffect(() => {
    let active = true;

    async function loadMyRoutes() {
      try {
        setLoading(true);
        setError("");

        const data = await routeService.getMyRoutes(currentUser.id);

        if (active) {
          setRoutes(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "No se pudieron cargar tus rutas."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMyRoutes();

    return () => {
      active = false;
    };
  }, [currentUser.id]);

  // =====================================
  // EDITAR RUTA
  // =====================================

  function handleEdit(route) {
    navigate(`/rutas/${route.id}/editar`);
  }

  // =====================================
  // ELIMINAR RUTA
  // =====================================

  async function handleDelete(route) {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `¿Estás seguro de que deseas eliminar "${route.title}"? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(route.id);
      setError("");
      setMessage("");

      await routeService.deleteRoute(
        route.id,
        currentUser.id
      );

      setRoutes((previousRoutes) =>
        previousRoutes.filter(
          (item) => String(item.id) !== String(route.id)
        )
      );

      setMessage(
        "La ruta se eliminó correctamente."
      );

    } catch (err) {
      setError(
        err.message || "No se pudo eliminar la ruta."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // =====================================
  // INTERFAZ
  // =====================================

  return (
    <div className="app-shell">

      {/* CABECERA */}
      <header className="topbar">

        <button
          type="button"
          className="icon-button"
          onClick={() => navigate("/social")}
          aria-label="Volver al perfil social"
        >
          <ArrowLeft size={21} />
        </button>

        <div className="brand">

          <span className="brand-mark">
            <Bookmark size={22} />
          </span>

          <span>Mis rutas</span>

        </div>

        <span className="form-header-spacer" />

      </header>

      <main className="home-content">

        {/* PRESENTACIÓN */}
        <section className="welcome-section">

          <p className="eyebrow">
            TU ESPACIO PERSONAL
          </p>

          <h1>Mis rutas</h1>

          <p className="section-subtitle">
            Administra los recorridos que compartes con la
            comunidad, {currentUser.name.split(" ")[0]}.
          </p>

        </section>

        {/* CONTADOR Y BOTÓN CREAR */}
        <div className="my-routes-toolbar">

          <div className="my-routes-count">

            <RouteIcon size={20} />

            <span>
              {routes.length}{" "}
              {routes.length === 1
                ? "ruta publicada"
                : "rutas publicadas"}
            </span>

          </div>

          <Link
            to="/rutas/nueva"
            className="primary-button create-route-link"
          >
            <CirclePlus size={18} />
            Nueva ruta
          </Link>

        </div>

        {/* MENSAJE DE ÉXITO */}
        {message && (
          <div className="feedback-message" role="status">
            {message}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="form-error" role="alert">
            {error}
          </div>
        )}

        {/* CARGANDO */}
        {loading && (
          <div className="state-message">
            <RefreshCw size={19} />
            Cargando tus rutas...
          </div>
        )}

        {/* SIN RUTAS */}
        {!loading && !error && routes.length === 0 && (
          <div className="empty-state">

            <RouteIcon size={34} />

            <h3>Aún no has publicado rutas</h3>

            <p>
              Crea tu primer recorrido y compártelo con la
              comunidad de Tacna GO.
            </p>

            <Link
              to="/rutas/nueva"
              className="primary-button create-route-link"
            >
              <CirclePlus size={18} />
              Crear mi primera ruta
            </Link>

          </div>
        )}

        {/* LISTADO */}
        {!loading && !error && routes.length > 0 && (
          <div className="route-list">

            {routes.map((route) => (
              <div
                className="managed-route"
                key={route.id}
              >

                <RouteCard
                  route={route}

                  // ABRIR DETALLE
                  detailTo={`/rutas/${route.id}`}

                  // EDITAR
                  onEdit={() => handleEdit(route)}

                  // ELIMINAR
                  onDelete={() => handleDelete(route)}
                />

                {deletingId === route.id && (
                  <p className="route-pending">
                    Eliminando ruta...
                  </p>
                )}

              </div>
            ))}

          </div>
        )}

      </main>

      {/* NAVEGACIÓN */}
      <BottomNav active="social" />

    </div>
  );
}

export default MisRutas;

