
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Clock,
  Route as RouteIcon,
  MapPin,
  Star,
  Flag,
  UserRound,
} from "lucide-react";

import * as routeService from "../services/routeService";
import * as userService from "../services/userService";
import * as reviewService from "../services/reviewService";
import IncidentForm from "../components/IncidentForm";
import ReportReview from "../components/ReportReview";
import RouteActions from "../components/RouteActions";
import {getLibrary} from "../services/favoriteService";
import RouteMap from "../components/RouteMap";
import BottomNav from "../components/BottomNav";

function DetalleRuta({currentUser}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [route, setRoute] = useState(null);
  const [saved,setSaved]=useState(false);
  const [creator, setCreator] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // CARGAR DETALLE
  // =====================================

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      try {
        setLoading(true);
        setError("");

        const routeData = await routeService.getRouteById(id,currentUser.id);

        const [creatorData, reviewData,library] = await Promise.all([
          userService.getUserById(routeData.creatorId),
          reviewService.getReviews(id),getLibrary(currentUser.id),
        ]);

        if (!active) return;

        setSaved(library.favorites.includes(id));
        setRoute(routeData);
        setCreator(creatorData);
        setReviews(reviewData);

      } catch (err) {
        if (active) {
          setError(
            err.message || "No se pudo cargar la publicación."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [id,currentUser.id]);

  // =====================================
  // ESTADOS
  // =====================================

  if (loading) {
    return (
      <div className="app-shell">
        <div className="state-message">
          Cargando información de la ruta...
        </div>
      </div>
    );
  }

  if (error || !route) {
    return (
      <div className="app-shell">
        <main className="home-content">
          <div className="empty-state">
            <MapPin size={30} />

            <h3>No se encontró la ruta</h3>

            <p>{error}</p>

            <button
              type="button"
              className="primary-button"
              onClick={() => navigate("/")}
            >
              Volver al inicio
            </button>
          </div>
        </main>
      </div>
    );
  }

  const stops = route.stops || [];

  const creatorName =
    creator?.name || route.creatorName || "Usuario";

  const initials = creatorName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">

      {/* CABECERA */}
      <header className="topbar">

        <button
          type="button"
          className="icon-button"
          onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate("/", {replace:true})}
          aria-label="Volver"
        >
          <ArrowLeft size={22} />
        </button>

        <div className="brand">
          <span className="brand-mark">
            <RouteIcon size={22} />
          </span>

          <span>
            Tacna <strong>GO</strong>
          </span>
        </div>

        <span className="detail-header-spacer" />

      </header>

      <main className="detail-content">

        {/* TÍTULO */}
        <div className="detail-heading">

          <div>
            <p className="eyebrow">
              {route.category} · TACNA
            </p>

            <h1>{route.title}</h1>
          </div>

          <span className="route-status">
            <span />
            PUBLICADA
          </span>

        </div>

        {/* CREADOR */}
        <section className="creator-card">

          <div className="creator-avatar">

            {creator?.avatar ? (
              <img
                src={creator.avatar}
                alt={creatorName}
              />
            ) : (
              initials
            )}

          </div>

          <div>
            <h3><button className="plain-action" onClick={()=>navigate(`/perfiles/${route.creatorId}`)}>{creatorName}</button></h3>

            <p>
              {creator?.createdRoutes || 0} rutas creadas
              · Usuario de Tacna GO
            </p>
          </div>

        </section>

        {/* ESTADÍSTICAS */}
        <section className="detail-stats">

          <div className="detail-stat">

            <span className="detail-stat__icon">
              <Clock size={19} />
            </span>

            <div>
              <strong>{route.durationMin} min</strong>
              <small>Duración</small>
            </div>

          </div>

          <div className="detail-stat">

            <span className="detail-stat__icon">
              <RouteIcon size={19} />
            </span>

            <div>
              <strong>{route.distanceKm} km</strong>
              <small>Distancia</small>
            </div>

          </div>

          <div className="detail-stat">

            <span className="detail-stat__icon">
              <MapPin size={19} />
            </span>

            <div>
              <strong>{stops.length}</strong>
              <small>Paradas</small>
            </div>

          </div>

        </section>

        {/* MAPA ILUSTRATIVO */}
        <section className="detail-map-section">

          <RouteMap points={route.waypoints}/>
          <div className="actions">{route.photos?.map((photo,i)=><figure key={i}>
            <img className="thumb" src={photo} alt={route.title+" · "+(i+1)}/>
            {photo==="/calana-demo.jpg" && <figcaption>Foto de prueba · <a href="https://commons.wikimedia.org/wiki/File:Virgen_del_rosario.jpg">Antuaneg18</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>}
          </figure>)}</div><p className="detail-map-caption">
            <MapPin size={14} />
            Recorrido referencial de la publicación
          </p>

        </section>

        {/* VALORACIONES */}
        <section className="detail-rating">

          <div className="detail-stars">

            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={24}
                fill={
                  star <= Math.round(route.rating || 0)
                    ? "currentColor"
                    : "none"
                }
              />
            ))}

          </div>

          <strong>
            {Number(route.rating || 0).toFixed(1)} / 5
          </strong>

          <span>
            {route.reviewCount || reviews.length} valoraciones
          </span>

        </section>

        {/* DESCRIPCIÓN */}
        <section className="detail-about">

          <h2>Acerca de esta ruta</h2>

          <p>{route.description}</p>

          <div className="detail-information">

            <div>
              <MapPin size={17} />
              <span>Inicio</span>
              <strong>{route.start}</strong>
            </div>

            <div>
              <Flag size={17} />
              <span>Destino</span>
              <strong>{route.destination}</strong>
            </div>

            <div>
              <RouteIcon size={17} />
              <span>Categoría</span>
              <strong>{route.category}</strong>
            </div>

            <div>
              <UserRound size={17} />
              <span>Publicado por</span>
              <strong>{creatorName}</strong>
            </div>

          </div>

        </section>

        {/* PARADAS */}
        <section className="detail-stops">

          <h2>Paradas del recorrido</h2>

          <div className="stops-list">

            {stops.map((stop, index) => (
              <div
                className="stop-item"
                key={`${stop}-${index}`}
              >
                <span className="stop-number">
                  {index + 1}
                </span>

                <span>{stop}</span>
              </div>
            ))}

          </div>

        </section>

        <RouteActions key={id} owner={currentUser.id} route={route} saved={saved} ownReview={reviews.find(v=>v.userId===currentUser.id)} onReview={async()=>{
          const [r,vs]=await Promise.all([routeService.getRouteById(id,currentUser.id),reviewService.getReviews(id)]);setRoute(r);setReviews(vs);
        }}/>
        <IncidentForm routeId={id} userId={currentUser.id}/>
        {/* COMENTARIOS */}
        <section className="detail-reviews">

          <h2>Opiniones de la comunidad</h2>

          {reviews.length === 0 && (
            <p className="section-subtitle">
              Esta ruta todavía no tiene comentarios.
            </p>
          )}

          {reviews.map((review) => (
            <article
              className="review-card"
              key={review.id}
            >

              <div className="review-card__header">

                <div className="review-avatar">
                  <UserRound size={18} />
                </div>

                <div>
                  <strong>{review.userName}</strong>
                  <small>{review.createdAt}</small>
                </div>

                <span>
                  <Star size={14} fill="currentColor" />
                  {Number(review.rating).toFixed(1)}
                </span>

              </div>

              <p>{review.comment}</p>
              <ReportReview review={review} userId={currentUser.id}/>

            </article>
          ))}

        </section>

      </main>

      <BottomNav active="home" />

    </div>
  );
}

export default DetalleRuta;


