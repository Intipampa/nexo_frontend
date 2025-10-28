import { useEffect, useState } from "react";
import {
  obtenerLibros,
  crearLibro,
  actualizarLibro,
  deshabilitarLibro,
  obtenerEditoriales,
  obtenerAutores,
  obtenerGeneros,
} from "../api/api";

interface Editorial {
  id: number;
  nombre: string;
}

interface Autor {
  id: number;
  nombre: string;
  apellido: string;
}

interface Genero {
  id: number;
  nombre: string;
}

interface Libro {
  id: number;
  titulo: string;
  anio: number;
  precio: number;
  fecha_creado: string;
  estado: boolean;
  editorial: Editorial;
  autores: { autor: Autor }[];
  generos: { genero: Genero }[];
}

const LibrosTable = () => {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [editoriales, setEditoriales] = useState<Editorial[]>([]);
  const [autores, setAutores] = useState<Autor[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);

  const [mostrarModal, setMostrarModal] = useState(false);
  const [libroEditando, setLibroEditando] = useState<Libro | null>(null);

  const [titulo, setTitulo] = useState("");
  const [anio, setAnio] = useState<number | "">("");
  const [precio, setPrecio] = useState<number | "">("");
  const [editorialId, setEditorialId] = useState<number | "">("");
  const [autoresSeleccionados, setAutoresSeleccionados] = useState<number[]>([]);
  const [generosSeleccionados, setGenerosSeleccionados] = useState<number[]>([]);

  // Cargar datos
  const cargarLibros = async () => {
    const res = await obtenerLibros();
    setLibros(res.data);
  };

  const cargarListas = async () => {
    const [resEd, resAu, resGe] = await Promise.all([
      obtenerEditoriales(),
      obtenerAutores(),
      obtenerGeneros(),
    ]);
    setEditoriales(resEd.data);
    setAutores(resAu.data);
    setGeneros(resGe.data);
  };

  useEffect(() => {
    cargarLibros();
    cargarListas();
  }, []);

  const abrirModal = (libro?: Libro) => {
    if (libro) {
      setLibroEditando(libro);
      setTitulo(libro.titulo);
      setAnio(libro.anio);
      setPrecio(libro.precio);
      setEditorialId(libro.editorial.id);
      setAutoresSeleccionados(libro.autores.map((a) => a.autor.id));
      setGenerosSeleccionados(libro.generos.map((g) => g.genero.id));
    } else {
      setLibroEditando(null);
      setTitulo("");
      setAnio("");
      setPrecio("");
      setEditorialId("");
      setAutoresSeleccionados([]);
      setGenerosSeleccionados([]);
    }
    setMostrarModal(true);
  };

  const guardarLibro = async () => {
    const data = {
      titulo,
      anio: anio ? Number(anio) : null,
      precio: precio ? Number(precio) : null,
      editorialId: Number(editorialId),
      autores: autoresSeleccionados,
      generos: generosSeleccionados,
    };

    if (libroEditando) {
      await actualizarLibro(libroEditando.id, data);
    } else {
      await crearLibro(data);
    }

    setMostrarModal(false);
    cargarLibros();
  };

  const eliminarLibroHandler = async (id: number) => {
    if (confirm("¿Seguro que deseas deshabilitar este libro?")) {
      await deshabilitarLibro(id);
      cargarLibros();
    }
  };

  const toggleSeleccion = (
    id: number,
    _lista: number[],
    setLista: React.Dispatch<React.SetStateAction<number[]>>
  ) => {
    setLista((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Bandeja de Libros</h2>
        <button
          onClick={() => abrirModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Agregar Libro
        </button>
      </div>

      <table className="min-w-full bg-white border">
        <thead>
          <tr className="bg-gray-100 border-b">
            <th className="py-2 px-4 text-left">Título</th>
            <th className="py-2 px-4 text-left">Año</th>
            <th className="py-2 px-4 text-left">Precio</th>
            <th className="py-2 px-4 text-left">Editorial</th>
            <th className="py-2 px-4 text-left">Autores</th>
            <th className="py-2 px-4 text-left">Géneros</th>
            <th className="py-2 px-4 text-left">Fecha creación</th>
            <th className="py-2 px-4 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {libros.map((libro) => (
            <tr key={libro.id} className="border-b hover:bg-gray-50">
              <td className="py-2 px-4">{libro.titulo}</td>
              <td className="py-2 px-4">{libro.anio ?? "-"}</td>
              <td className="py-2 px-4">{libro.precio ?? "-"}</td>
              <td className="py-2 px-4">{libro.editorial?.nombre}</td>
              <td className="py-2 px-4">
                {libro.autores.map((a) => a.autor.nombre).join(", ")}
              </td>
              <td className="py-2 px-4">
                {libro.generos.map((g) => g.genero.nombre).join(", ")}
              </td>
              <td className="py-2 px-4">
                {new Date(libro.fecha_creado).toLocaleDateString()}
              </td>
              <td className="py-2 px-4 text-center space-x-2">
                <button
                  onClick={() => abrirModal(libro)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                >
                  Editar
                </button>
                <button
                  onClick={() => eliminarLibroHandler(libro.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Deshabilitar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {mostrarModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white p-6 rounded-lg w-[500px]">
            <h3 className="text-lg font-semibold mb-4">
              {libroEditando ? "Editar Libro" : "Agregar Libro"}
            </h3>

            <input
              type="text"
              placeholder="Título"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="block w-full mb-3 border rounded px-3 py-2"
            />

            <input
              type="number"
              placeholder="Año"
              value={anio}
              onChange={(e) => setAnio(Number(e.target.value))}
              className="block w-full mb-3 border rounded px-3 py-2"
            />

            <input
              type="number"
              placeholder="Precio"
              value={precio}
              onChange={(e) => setPrecio(Number(e.target.value))}
              className="block w-full mb-3 border rounded px-3 py-2"
            />

            <select
              value={editorialId}
              onChange={(e) => setEditorialId(Number(e.target.value))}
              className="block w-full mb-3 border rounded px-3 py-2"
            >
              <option value="">Seleccione Editorial</option>
              {editoriales.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.nombre}
                </option>
              ))}
            </select>

            {/* Autores */}
            <label className="font-semibold">Autores:</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {autores.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() =>
                    toggleSeleccion(a.id, autoresSeleccionados, setAutoresSeleccionados)
                  }
                  className={`px-2 py-1 rounded border ${
                    autoresSeleccionados.includes(a.id)
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {a.nombre} {a.apellido}
                </button>
              ))}
            </div>

            {/* Géneros */}
            <label className="font-semibold">Géneros:</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {generos.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() =>
                    toggleSeleccion(g.id, generosSeleccionados, setGenerosSeleccionados)
                  }
                  className={`px-2 py-1 rounded border ${
                    generosSeleccionados.includes(g.id)
                      ? "bg-green-600 text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {g.nombre}
                </button>
              ))}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setMostrarModal(false)}
                className="bg-gray-300 px-4 py-2 rounded"
              >
                Cancelar
              </button>
              <button
                onClick={guardarLibro}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibrosTable;
