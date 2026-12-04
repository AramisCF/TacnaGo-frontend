import { operation, request } from "./apiClient.js";

export const createIncident = operation("createIncident", data => request("/incidents", "POST", data));
