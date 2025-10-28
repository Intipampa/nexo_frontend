import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("❌ Error en la API:", error.response || error.message);
    return Promise.reject(error);
  }
);

export const obtenerLibros = () => api.get("/libros");
export const crearLibro = (data: any) => api.post("/libros", data);
export const actualizarLibro = (id: number, data: any) =>
  api.put(`/libros/${id}`, data);
export const deshabilitarLibro = (id: number) =>
  api.put(`/libros/${id}/deshabilitar`);

export const obtenerEditoriales = () => api.get("/editoriales");

export const obtenerAutores = () => api.get("/autores");

export const obtenerGeneros = () => api.get("/generos");

export default api;
