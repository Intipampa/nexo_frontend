import { useEffect, useState } from 'react';
import {
  obtenerLibros, // Importado como 'obtenerLibros'
  crearLibro, // Importado como 'crearLibro'
  actualizarLibro, // Importado como 'actualizarLibro'
  eliminarLibro, // Importado como 'eliminarLibro'
} from '../api/api';

interface Libro {
  id: number;
  titulo: string;
  autor: string;
  creadoEn: string;
}

const LibrosTable = () => {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [libroEditando, setLibroEditando] = useState<Libro | null>(null);
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');

  const cargarLibros = async () => {
    const res = await obtenerLibros(); 
    setLibros(res.data);
  };

  useEffect(() => {
    cargarLibros();
  }, []);

  const abrirModal = (libro?: Libro) => {
    if (libro) {
      setLibroEditando(libro);
      setTitulo(libro.titulo);
      setAutor(libro.autor);
    } else {
      setLibroEditando(null);
      setTitulo('');
      setAutor('');
    }
    setMostrarModal(true);
  };

  const guardarLibro = async () => {
    if (libroEditando) {
      await actualizarLibro(libroEditando.id, { titulo, autor });
    } else {
      await crearLibro({ titulo, autor });
    }
    setMostrarModal(false);
    cargarLibros();
  };

  const eliminarLibroHandler = async (id: number) => {
    if (confirm('¿Seguro que deseas eliminar este libro?')) {
      await eliminarLibro(id);
      cargarLibros();
    }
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
            <th className="py-2 px-4 text-left">Autor</th>
            <th className="py-2 px-4 text-left">Creado En</th>
            <th className="py-2 px-4 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {libros.map((libro) => (
            <tr key={libro.id} className="border-b hover:bg-gray-50">
              <td className="py-2 px-4">{libro.titulo}</td>
              <td className="py-2 px-4">{libro.autor}</td>
              <td className="py-2 px-4">{new Date(libro.creadoEn).toLocaleDateString()}</td>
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
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {mostrarModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 className="text-lg font-semibold mb-4">
              {libroEditando ? 'Editar Libro' : 'Agregar Libro'}
            </h3>
            <input
              type="text"
              placeholder="Título"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="block w-full mb-3 border rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Autor"
              value={autor}
              onChange={(e) => setAutor(e.target.value)}
              className="block w-full mb-3 border rounded px-3 py-2"
            />
            <div className="flex justify-end space-x-3">
              <button onClick={() => setMostrarModal(false)} className="bg-gray-300 px-4 py-2 rounded">
                Cancelar
              </button>
              <button onClick={guardarLibro} className="bg-blue-600 text-white px-4 py-2 rounded">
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
