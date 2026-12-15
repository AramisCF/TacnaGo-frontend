import { operation, request } from "./apiClient.js";

export const getPublicCollections = operation("getPublicCollections", id => request(`/users/${encodeURIComponent(id)}/collections`));
export const getLibrary = operation("getLibrary", () => request(`/me/library`, "GET"));
export const setFavorite = operation("setFavorite", (id,saved) => request(`/me/favorites/${encodeURIComponent(id)}`, "PUT", {saved}));
export const saveCollection = operation("saveCollection", (data) => request(`/me/collections`, "POST", data));
export const updateCollection = operation("updateCollection", (id,data) => request(`/me/collections/${encodeURIComponent(id)}`, "PUT", data));

export const deleteCollection = operation("deleteCollection",id=>request(`/me/collections/${encodeURIComponent(id)}`,"DELETE"));
