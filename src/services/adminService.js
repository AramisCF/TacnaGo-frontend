import { operation, request } from "./apiClient.js";

export const overview = operation("overview", () => request(`/admin/overview`, "GET"));
export const moderate = operation("moderate", (group,id,action) => request(`/admin/${encodeURIComponent(group)}/${encodeURIComponent(id)}/actions`, "POST", {action}));
