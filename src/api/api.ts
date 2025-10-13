import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3000/api', 
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default API;

export const login = (data: any) => API.post('/auth/login', data);
export const registro = (data: any) => API.post('/auth/registro', data);

export const obtenerUsuarios = () => API.get('/usuarios');
export const crearUsuario = (data: any) => API.post('/usuarios', data);
export const actualizarUsuario = (id: number, data: any) => API.put(`/usuarios/${id}`, data);
export const eliminarUsuario = (id: number) => API.delete(`/usuarios/${id}`);

export const cambiarEstadoUsuario = (id: number, activo: boolean) =>
  API.patch(`/usuarios/${id}/estado`, { activo });

export const obtenerPaises = () => API.get('/paises');

export const obtenerGeneros = () => API.get('/generos');

export const obtenerLibros = () => API.get('/libros');
export const crearLibro = (data: any) => API.post('/libros', data);
export const actualizarLibro = (id: number, data: any) => API.put(`/libros/${id}`, data);
export const eliminarLibro = (id: number) => API.delete(`/libros/${id}`);
