// src/components/LibrosTable.tsx
import { useEffect, useState, useMemo } from 'react';
import { BookPlus, Edit, ToggleLeft, ToggleRight, Loader2, AlertTriangle, Search } from 'lucide-react';
import LibroModal from './LibroModal';
import API from '../api/api';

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
  imagen: string;
  estado: boolean;
  editorial?: Editorial;
  autores?: { autor: Autor }[];
  generos?: { genero: Genero }[];
}

const LibrosTable = () => {
  const [libros, setLibros] = useState<Libro[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLibro, setEditingLibro] = useState<Libro | null>(null);

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // === Cargar libros ===
  const fetchLibros = async () => {
    try {
      setLoading(true);
      const res = await API.get('/libros');

      // 🔧 Adaptar la estructura de la respuesta del backend al formato del frontend
      const adaptados = res.data.map((l: any) => ({
        ...l,
        editorial: l.editorial ? { nombre: l.editorial } : null,
        autores: Array.isArray(l.autores)
          ? l.autores.map((nombreCompleto: string) => {
              const partes = nombreCompleto.split(' ');
              const nombre = partes.slice(0, -1).join(' ') || partes[0];
              const apellido = partes.length > 1 ? partes[partes.length - 1] : '';
              return { autor: { nombre, apellido } };
            })
          : [],
        generos: Array.isArray(l.generos)
          ? l.generos.map((g: string) => ({ genero: { nombre: g } }))
          : [],
      }));

      setLibros(adaptados);
      setError(null);
    } catch (err) {
      console.error('Error al obtener libros:', err);
      setError('Error al cargar los libros.');
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => {
    fetchLibros();
  }, []);

  // === Buscar ===
  const filteredLibros = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return libros.filter(
      (l) =>
        l.titulo.toLowerCase().includes(search) ||
        l.editorial?.nombre.toLowerCase().includes(search) ||
        l.autores?.some(
          (a) =>
            a.autor.nombre.toLowerCase().includes(search) ||
            a.autor.apellido.toLowerCase().includes(search)
        ) ||
        l.generos?.some((g) => g.genero.nombre.toLowerCase().includes(search))
    );
  }, [libros, searchTerm]);

  const totalItems = filteredLibros.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedLibros = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLibros.slice(start, start + itemsPerPage);
  }, [filteredLibros, currentPage, itemsPerPage]);

  // === Acciones ===
  const openAdd = () => {
    setEditingLibro(null);
    setIsModalOpen(true);
  };

  const openEdit = (libro: Libro) => {
    setEditingLibro(libro);
    setIsModalOpen(true);
  };

  // ✅ Corrección: ahora sí crea o edita el libro según corresponda
  const handleSave = async (payload: any) => {
    try {
      if (editingLibro) {
        await API.put(`/libros/${editingLibro.id}`, payload);
      } else {
        await API.post('/libros', payload);
      }
      await fetchLibros();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error al guardar libro:', err);
      alert('No se pudo guardar el libro.');
    }
  };

  const handleChangeEstado = async (id: number, currentEstado: boolean) => {
    const accion = currentEstado ? 'deshabilitar' : 'habilitar';
    if (!confirm(`¿Seguro que deseas ${accion} este libro?`)) return;

    try {
      await API.put(`/libros/${id}`, { estado: !currentEstado });
      await fetchLibros();
    } catch (err) {
      console.error('Error al cambiar estado:', err);
      alert('No se pudo cambiar el estado del libro.');
    }
  };

  // === Render ===
  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Libros</h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          <BookPlus size={20} /> Nuevo Libro
        </button>
      </div>

      {/* Buscador */}
      <div className="mb-4 relative">
        <Search size={20} className="absolute left-3 top-2.5 text-gray-400" />
        <input
          type="text"
          className="w-full pl-10 pr-3 py-2 border rounded-md"
          placeholder="Buscar libro..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-8 text-blue-600">
          <Loader2 className="animate-spin" size={28} />
          <span className="ml-2">Cargando libros...</span>
        </div>
      ) : (
        <>
          {filteredLibros.length === 0 ? (
            <div className="p-4 bg-yellow-50 border border-yellow-300 text-yellow-800 rounded-md">
              No hay libros disponibles.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border text-sm">
                <thead className="bg-blue-700 text-white">
                  <tr>
                    <th className="px-3 py-2 text-left">Título</th>
                    <th className="px-3 py-2 text-left">Editorial</th>
                    <th className="px-3 py-2 text-left">Autores</th>
                    <th className="px-3 py-2 text-left">Géneros</th>
                    <th className="px-3 py-2 text-center">Año</th>
                    <th className="px-3 py-2 text-center">Estado</th>
                    <th className="px-3 py-2 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLibros.map((l) => (
                    <tr key={l.id} className="border-b hover:bg-gray-50">
                      <td className="px-3 py-2">{l.titulo}</td>
                      <td className="px-3 py-2">{l.editorial?.nombre ?? '-'}</td>
                      <td className="px-3 py-2">
                        {l.autores?.map((a) => `${a.autor.nombre} ${a.autor.apellido}`).join(', ') ??
                          '-'}
                      </td>
                      <td className="px-3 py-2">
                        {l.generos?.map((g) => g.genero.nombre).join(', ') ?? '-'}
                      </td>
                      <td className="px-3 py-2 text-center">{l.anio}</td>
                      <td className="px-3 py-2 text-center">
                        {l.estado ? (
                          <span className="text-green-600 font-semibold">Activo</span>
                        ) : (
                          <span className="text-red-600 font-semibold">Inactivo</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          onClick={() => openEdit(l)}
                          className="text-blue-600 hover:text-blue-800 mr-2"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleChangeEstado(l.id, l.estado)}
                          className={`${
                            l.estado ? 'text-red-500' : 'text-green-600'
                          } hover:opacity-80`}
                        >
                          {l.estado ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <LibroModal
        isOpen={isModalOpen}
        initialData={editingLibro}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
};

export default LibrosTable;
