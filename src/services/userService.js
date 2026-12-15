import { operation, request } from "./apiClient.js";

export const getProfile = operation("getProfile", (id) => request(`/users/${encodeURIComponent(id)}`, "GET"));
export const getUserById = operation("getUserById", (id) => request(`/users/${encodeURIComponent(id)}`, "GET"));
export const getCommunity = operation("getCommunity", () => request(`/me/community`, "GET"));
export const followUser = operation("followUser", (_userId,id) => request(`/me/following/${encodeURIComponent(id)}`, "PUT"));
export const unfollowUser = operation("unfollowUser", (_userId,id) => request(`/me/following/${encodeURIComponent(id)}`, "DELETE"));
export const updateProfile = operation("updateProfile", ({name,bio,location,avatar,preferences}) => request(`/me`, "PATCH", {name,bio,location,avatar,preferences}));

export const getFollowers = operation("getFollowers",async id=>(await request(`/users/${encodeURIComponent(id)}/followers`)).map(String));
