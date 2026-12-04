import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import * as alerts from "../services/notificationService";
import AppHeader from "./AppHeader";

export default function CommunityLayout({ user, onLogout }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    alerts.getNotifications(user.id)
      .then(items => { if (active) setNotifications(items); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.id]);
  async function markRead(id) {
    await alerts.markNotificationRead(id, user.id);
    setNotifications(items => items.map(item => item.id === id ? {...item, read:true} : item));
  }
  async function markAllRead() {
    await alerts.markAllNotificationsRead(user.id);
    setNotifications(items => items.map(item => ({...item, read:true})));
  }
  const unreadCount = notifications.filter(item => !item.read).length;
  return <div className="app-shell community-shell">
    <AppHeader user={user} unreadCount={unreadCount} onLogout={onLogout}/>
    <Outlet context={{notifications, loading, error, setError, unreadCount, markRead, markAllRead}}/>
  </div>;
}
