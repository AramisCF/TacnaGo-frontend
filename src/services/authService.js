import { operation, request, setToken, storedToken } from "./apiClient.js";

export const login = operation("login", async (email,password) => {
  const session = await request(`/auth/login`, "POST", {email,password});
  setToken(session.accessToken);
  return session.user;
});
export const register = operation("register", async (name,email,password) => {
  const session = await request(`/auth/register`, "POST", {name,email,password});
  setToken(session.accessToken);
  return session.user;
});

export const recover = () => request("/me");
export async function logout() {
  if (storedToken()) await request("/auth/logout","POST");
  setToken(null);
}
