const apiUrl: unknown = import.meta.env.VITE_API_URL;

if (typeof apiUrl !== "string" || apiUrl === "") {
  throw new Error("VITE_API_URL is not configured");
}

export const appConfig = { apiUrl };
