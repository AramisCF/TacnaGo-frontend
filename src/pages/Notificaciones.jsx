

import { useNavigate, useOutletContext } from "react-router-dom";

import {
  Bell,
  Star,
  UserPlus,
  Route as RouteIcon,
  Info,
  CheckCheck,
} from "lucide-react";


import {useQueryField} from "../hooks/useQueryField";
import BottomNav from "../components/BottomNav";

function Notificaciones() {
  const navigate = useNavigate();

  const { notifications, loading, error, setError, unreadCount, markRead, markAllRead } = useOutletContext();
  const [filter,setFilter] = useQueryField("filtro","all");

  // Aplicar el filtro
  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((item) => !item.read)
      : notifications;

  // Elegir icono
  function getNotificationIcon(type) {
    switch (type) {
      case "follow":
        return <UserPlus size={21} />;

      case "route":
        return <RouteIcon size={21} />;

      case "comment":
      case "review":
        return <Star size={21} />;

      default:
        return <Info size={21} />;
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("es-PE", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // Abrir una notificación
  async function handleOpenNotification(notification) {
    try {
      if (!notification.read) {
        await markRead(notification.id);
      }

      if (notification.routeId) {
        navigate(`/rutas/${notification.routeId}`);
      } else if (notification.actorId) {
        navigate(`/perfiles/${notification.actorId}`);
      }
    } catch (err) {
      setError(err.message || "No se pudo abrir la notificación.");
    }
  }

  // Marcar todas como leídas
  async function handleMarkAllRead() {
    try {
      await markAllRead();
    } catch (err) {
      setError(err.message || "No se pudieron actualizar las alertas.");
    }
  }

  return (
    <div>

      <main className="home-content">
        {/* TÍTULO */}
        <section className="welcome-section">
          <p className="eyebrow">ACTIVIDAD DE TU CUENTA</p>

          <h1>Notificaciones</h1>

          <p className="section-subtitle">
            Mantente al día con las novedades de tu comunidad.
          </p>
        </section>

        {/* FILTROS */}
        <div className="notification-toolbar">
          <div className="notification-tabs">
            <button
              type="button"
              className={
                filter === "all" ? "is-active" : ""
              }
              onClick={() => setFilter("all")}
            >
              Todas
            </button>

            <button
              type="button"
              className={
                filter === "unread" ? "is-active" : ""
              }
              onClick={() => setFilter("unread")}
            >
              No leídas ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              className="mark-all-button"
              onClick={handleMarkAllRead}
            >
              <CheckCheck size={16} />
              Marcar todas
            </button>
          )}
        </div>

        {error && (
          <div className="form-error">{error}</div>
        )}

        {/* LISTADO */}
        {loading && (
          <div className="state-message">
            Cargando notificaciones...
          </div>
        )}

        {!loading && filteredNotifications.length === 0 && (
          <div className="empty-state">
            <Bell size={34} />

            <h3>
              {filter === "unread"
                ? "No tienes notificaciones pendientes"
                : "No tienes notificaciones"}
            </h3>

            <p>
              Aquí aparecerán las novedades de tu cuenta.
            </p>
          </div>
        )}

        {!loading && filteredNotifications.length > 0 && (
          <section className="notification-list">
            {filteredNotifications.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`notification-item ${
                  !item.read ? "notification-item--unread" : ""
                }`}
                onClick={() => handleOpenNotification(item)}
              >
                <span className="notification-icon">
                  {getNotificationIcon(item.type)}
                </span>

                <span className="notification-content">
                  <strong>{item.title}</strong>

                  <span>{item.message}</span>

                  <small>{formatDate(item.createdAt)}</small>
                </span>

                {!item.read && (
                  <span
                    className="notification-unread-dot"
                    aria-label="No leída"
                  />
                )}
              </button>
            ))}
          </section>
        )}
      </main>

      <BottomNav active="notifications" />
    </div>
  );
}

export default Notificaciones;

