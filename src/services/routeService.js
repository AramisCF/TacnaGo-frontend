import { operation, request } from "./apiClient.js";

export const getRoutes = operation("getRoutes", () => request(`/routes`, "GET"));
export const getRouteById = operation("getRouteById", (id) => request(`/routes/${encodeURIComponent(id)}`, "GET"));
export const getMyRoutes = operation("getMyRoutes", () => request(`/me/routes`, "GET"));
export const getUserRoutes = operation("getUserRoutes", (id) => request(`/users/${encodeURIComponent(id)}/routes`, "GET"));
export const createRoute = operation("createRoute", (data) => request(`/routes`, "POST", data));
export const updateRoute = operation("updateRoute", (id,data) => request(`/routes/${encodeURIComponent(id)}`, "PATCH", data));
export const deleteRoute = operation("deleteRoute", (id) => request(`/routes/${encodeURIComponent(id)}`, "DELETE"));
