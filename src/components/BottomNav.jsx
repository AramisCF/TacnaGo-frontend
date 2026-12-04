
import { Link } from "react-router-dom";
import {
  UsersRound,
  Bell,
  CirclePlus,
  History,
  House,
} from "lucide-react";

const items = [
  {
    id: "social",
    label: "Social",
    to: "/social",
    Icon: UsersRound,
  },
  {
    id: "notifications",
    label: "Notificaciones",
    to: "/notificaciones",
    Icon: Bell,
  },
  {
    id: "create",
    label: "Crear Viaje",
    to: "/rutas/nueva",
    Icon: CirclePlus,
  },
  {
    id: "history",
    label: "Recorridas",
    to: "/recorridas",
    Icon: History,
  },
  {
    id: "home",
    label: "Inicio",
    to: "/",
    Icon: House,
  },
];

function BottomNav({ active }) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      {items.map(({ id, label, to, Icon }) => (
        <Link
          key={id}
          to={to}
          className={[
            "bottom-nav__item",
            active === id ? "is-active" : "",
            id === "create" ? "bottom-nav__item--create" : "",
          ].join(" ")}
          aria-current={active === id ? "page" : undefined}
        >
          <span className="bottom-nav__icon">
            <Icon size={id === "create" ? 25 : 22} />
          </span>

          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default BottomNav;
