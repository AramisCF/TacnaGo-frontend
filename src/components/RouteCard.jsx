
import RoutePreview from "./RoutePreview";
import { Link } from "react-router-dom";

import {
  Clock,
  MapPin,
  Star,
  ArrowRight,
  Pencil,
  Trash2,
} from "lucide-react";

function RouteCard({
  route,
  detailTo,
  onOpen,
  onEdit,
  onDelete,
}) {
  return (
    <article className="route-card">

      {/* MAPA ILUSTRATIVO */}
      <div className="route-card__map">
        <RoutePreview points={route.waypoints}/>
      </div>

      {/* INFORMACIÓN */}
      <div className="route-card__content">

        <div className="route-card__top">
          <span className="route-card__category">
            {route.category}
          </span>

          <span className="route-card__rating">
            <Star size={14} fill="currentColor" />
            {Number(route.rating ?? 0).toFixed(1)}
          </span>
        </div>

        <h3>{route.title}</h3>

        <p className="route-card__destination">
          <MapPin size={14} />

          <span>
            {route.start} <ArrowRight size={13} />{" "}
            {route.destination}
          </span>
        </p>

        <p className="route-card__description">
          {route.description}
        </p>

        {/* DISTANCIA Y DURACIÓN */}
        <div className="route-card__footer">
          <span>
            <Clock size={14} />
            {route.durationMin} min · {route.stops?.length || 0} puntos
          </span>

          <span>
            {Number(route.distanceKm).toFixed(1)} km
          </span>
        </div>

        {/* BOTONES */}
        {(detailTo || onOpen || onEdit || onDelete) && (
          <div className="route-card__actions">

            {detailTo ? (
              <Link
                to={detailTo}
                className="route-action route-action--details"
              >
                Ver detalles
                <ArrowRight size={15} />
              </Link>
            ) : onOpen ? (
              <button
                type="button"
                className="route-action route-action--details"
                onClick={onOpen}
              >
                Ver detalles
                <ArrowRight size={15} />
              </button>
            ) : null}

            {onEdit && (
              <button
                type="button"
                className="route-action route-action--edit"
                onClick={onEdit}
              >
                <Pencil size={15} />
                Editar
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                className="route-action route-action--delete"
                onClick={onDelete}
              >
                <Trash2 size={15} />
                Eliminar
              </button>
            )}

          </div>
        )}

      </div>
    </article>
  );
}

export default RouteCard;

