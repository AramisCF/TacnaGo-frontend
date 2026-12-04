import { operation, request } from "./apiClient.js";

export const getNotifications = operation("getNotifications", () => request(`/me/notifications`, "GET"));
export const markNotificationRead = operation("markNotificationRead", (id) => request(`/me/notifications/${encodeURIComponent(id)}`, "PATCH", {read:true}));
export const markAllNotificationsRead = operation("markAllNotificationsRead", () => request(`/me/notifications`, "PATCH", {read:true}));
