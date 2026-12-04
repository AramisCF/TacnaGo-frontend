import { Bell, Compass, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";

export default function AppHeader({ user, unreadCount, onLogout }) {
  return <header className="app-header">
    <Link className="brand" to="/" aria-label="Tacna GO · Inicio"><span className="brand-mark"><Compass size={24}/></span><span>Tacna <strong>GO</strong></span></Link>
    <nav aria-label="Cuenta" className="account-nav">
      <Link to="/notificaciones" aria-label={unreadCount ? `Notificaciones, ${unreadCount} sin leer` : "Notificaciones"}>
        <Bell size={21}/>{unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}
      </Link>
      <Link to="/social" aria-label={`Mi perfil, ${user.name}`}><Avatar user={user}/></Link>
      <button type="button" onClick={onLogout} aria-label="Cerrar sesión"><LogOut size={21}/></button>
    </nav>
  </header>;
}
