import { useEffect, useState, useMemo } from 'react';
import { Edit, UserPlus, ToggleLeft, ToggleRight, Loader2, AlertTriangle, Search } from 'lucide-react';
import API from '../api/api';
import AutorModal from './AutorModal';

type Autor = {
  id: number;
  nombre: string;
  apellido: string;
  fecha_creado: string;
  estado: boolean;
};

const AutorTable = () => {
  const [autores, setAutores] = useState<Autor[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAutor, setEditingAutor] = useState<Autor | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Estados de paginación y búsqueda ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await API.get('/autores');
      setAutores(res.data);
      setError(null);
    } catch (err) {
      console.error('Error al cargar autores:', err);
      setError('Error al cargar autores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const openAdd = () => {
    setEditingAutor(null);
    setIsModalOpen(true);
  };

  const openEdit = (autor: Autor) => {
    setEditingAutor(autor);
    setIsModalOpen(true);
  };

  const handleSave = async (payload: any) => {
    try {
      if (editingAutor) {
        await API.put(`/autores/${editingAutor.id}`, payload);
      } else {
        await API.post('/autores', payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      console.error('Error al guardar autor:', err);
      throw new Error(err.response?.data?.error || 'Error al guardar autor');
    }
  };

  const handleChangeEstado = async (id: number, currentEstado: boolean) => {
    const accion = currentEstado ? 'deshabilitar' : 'habilitar';
    if (!confirm(`¿Seguro que deseas ${accion} este autor?`)) return;
    try {
      const endpoint = currentEstado
        ? `/autores/deshabilitar/${id}`
        : `/autores/habilitar/${id}`;
      await API.patch(endpoint);
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(`Error al ${accion} autor.`);
    }
  };

  // --- Filtro y paginación ---
  const filteredAutores = useMemo(() => {
    if (!searchTerm) return autores;
    const lower = searchTerm.toLowerCase();
    return autores.filter((a) =>
      `${a.nombre} ${a.apellido}`.toLowerCase().includes(lower)
    );
  }, [autores, searchTerm]);

  const totalItems = filteredAutores.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginatedAutores = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAutores.slice(start, start + itemsPerPage);
  }, [filteredAutores, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="table-container p-4 md:p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
          Bandeja de Autores
        </h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md w-full md:w-auto justify-center"
        >
          <UserPlus size={20} />
          Agregar Autor
        </button>
      </div>

      {/* Búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o apellido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-10 text-blue-600">
          <Loader2 className="animate-spin" size={32} />
          <p className="ml-2">Cargando...</p>
        </div>
      ) : (
        <>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 flex items-center">
              <AlertTriangle size={20} className="mr-2" />
              {error}
            </div>
          )}

          {filteredAutores.length === 0 && searchTerm && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
              <p className="font-bold">Sin resultados</p>
              <p>No se encontraron autores que coincidan con su búsqueda.</p>
            </div>
          )}

          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="min-w-full border-collapse text-sm text-gray-700">
              <thead className="bg-[#1f3f6e] uppercase text-xs font-semibold text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre</th>
                  <th className="px-4 py-3 text-left">Apellido</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">Fecha creado</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedAutores.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition duration-100 ease-in-out">
                    <td className="px-4 py-3 font-medium text-gray-900">{a.nombre}</td>
                    <td className="px-4 py-3 text-gray-600">{a.apellido}</td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                      {new Date(a.fecha_creado).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          a.estado ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {a.estado ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => openEdit(a)}
                        className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100 transition"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleChangeEstado(a.id, a.estado)}
                        className={`p-1 rounded transition duration-150 ${
                          a.estado
                            ? 'text-red-500 hover:bg-red-100'
                            : 'text-green-600 hover:bg-green-100'
                        }`}
                        title={a.estado ? 'Deshabilitar' : 'Habilitar'}
                      >
                        {a.estado ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex flex-col sm:flex-row justify-between items-center">
              <div className="text-sm text-gray-700 dark:text-gray-400 mb-4 sm:mb-0">
                Mostrando {Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)}–
                {Math.min(totalItems, currentPage * itemsPerPage)} de {totalItems} resultados.
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-700 dark:text-gray-400 mr-2">Por página:</span>
                <select
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  className="border border-gray-300 rounded-lg p-1 text-sm dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>

                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 border rounded-l-md ${
                    currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
                  }`}
                >
                  Anterior
                </button>
                <span className="px-3 py-1 bg-blue-600 text-white rounded">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 border rounded-r-md ${
                    currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
                  }`}
                >
                  Siguiente
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <AutorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingAutor}
      />
    </div>
  );
};

export default AutorTable;
