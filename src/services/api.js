import axios from "axios";

// Una "instancia" de axios con la dirección del servidor ya configurada.
// Así, en vez de escribir la URL completa cada vez, solo ponemos el final: api.get("/api/cocktails")
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // viene del .env: http://localhost:5005
});

export default api;