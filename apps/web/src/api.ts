import { createApiClient } from "@tableback/contract";

export const OWNER_TOKEN_KEY = "tableback.ownerToken";

export const api = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8787",
  token: () => localStorage.getItem(OWNER_TOKEN_KEY) ?? undefined,
});
