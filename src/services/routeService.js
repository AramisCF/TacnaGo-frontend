import { operation, request, apiBase } from "./apiClient.js";

async function routeBody(data) {
  const photos = await Promise.all(data.photos.map(async photo => {
    if (photo.startsWith(apiBase + "/photos/")) return photo.slice((apiBase+"/photos/").length);
    if (!photo.startsWith("blob:")) throw new Error("Fotografía no disponible.");
    const form = new FormData();
    form.append("file",await (await fetch(photo)).blob(),"foto.jpg");
    return (await request("/photos","POST",form)).id;
  }));
  return {...data,photos};
}
export const getRoutes = operation("getRoutes", () => request(`/routes`, "GET"));
export const getRouteById = operation("getRouteById", (id) => request(`/routes/${encodeURIComponent(id)}`, "GET"));
export const getMyRoutes = operation("getMyRoutes", () => request(`/me/routes`, "GET"));
export const getUserRoutes = operation("getUserRoutes", (id) => request(`/users/${encodeURIComponent(id)}/routes`, "GET"));
export const createRoute = operation("createRoute", async (data) => request(`/routes`, "POST", await routeBody(data)));
export const updateRoute = operation("updateRoute", async (id,data) => request(`/routes/${encodeURIComponent(id)}`, "PATCH", await routeBody(data)));
export const deleteRoute = operation("deleteRoute", (id) => request(`/routes/${encodeURIComponent(id)}`, "DELETE"));
