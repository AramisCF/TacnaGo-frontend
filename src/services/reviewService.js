import { operation, request } from "./apiClient.js";

export const reportReview = operation("reportReview", (id,reason) => request(`/reviews/${encodeURIComponent(id)}/reports`, "POST", {reason}));
export const getReviews = operation("getReviews", (id) => request(`/routes/${encodeURIComponent(id)}/reviews`, "GET"));
export const saveReview = operation("saveReview", (id,data) => request(`/routes/${encodeURIComponent(id)}/reviews/me`, "PUT", data));
export const setLike = operation("setLike", (id,liked) => request(`/routes/${encodeURIComponent(id)}/like`, "PUT", {liked}));

export const deleteReview = operation("deleteReview",id=>request(`/routes/${encodeURIComponent(id)}/reviews/me`,"DELETE"));
