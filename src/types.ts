export interface LibroPayload {
  titulo: string;
  anio: number;
  precio: number;
  imagen: string;
  estado: boolean;
  editorialId: number;
  autoresIds: number[];
  generosIds: number[];
}