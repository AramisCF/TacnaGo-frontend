import { operation, request } from "./apiClient.js";

export const getHistory = operation("getHistory", () => request(`/me/history`, "GET"));
export const completeRoute = operation("completeRoute", (id) => request(`/me/history`, "POST", {routeId:id}));
