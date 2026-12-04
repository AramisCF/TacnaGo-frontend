import { operation, request, setToken } from "./apiClient.js";

export const login = operation("login", async (email,password) => {
  const session = await request(`/auth/login`, "POST", {email,password});
  setToken(session.access_token);
  return session.user;
});
export const register = operation("register", async (name,email,password) => {
  const session = await request(`/auth/register`, "POST", {name,email,password});
  setToken(session.access_token);
  return session.user;
});
