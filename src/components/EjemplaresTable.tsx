import React, { useEffect, useState, useMemo } from 'react';
import { Edit, BookOpen, ToggleLeft, ToggleRight, Loader2, AlertTriangle, Search, Trash2 } from 'lucide-react';
import API from '../api/api'; // Asegúrate de tener este archivo
import EjemplarModal from './EjemplarModal';

// --- TIPOS ---
// Definición del estado del ejemplar (basado en tu enum de Prisma)
type EstadoEjemplar = 'disponible' | 'prestado' | 'perdido';

// Tipo para la relación Libro (solo necesitamos el título)
type Libro = { id: number; titulo: string };

// Tipo para el Ejemplar
type Ejemplar = {
  id: number;
  estadolibro: EstadoEjemplar;
  estado: boolean; // Estado activo/inactivo (borrado lógico)
  libroId: number;
  libro: Libro; // Asegúrate que tu API de ejemplares incluya la relación con Libro
};

// ----------------------------------------

const EjemplaresTable = () => {
  const [ejemplares, setEjemplares] = useState<Ejemplar[]>([]);
  const [libros, setLibros] = useState<Libro[]>([]); // Para el modal (select de libros)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEjemplar, setEditingEjemplar] = useState<Ejemplar | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Estados de Paginación y Filtro ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Cargar datos iniciales (Ejemplares y Libros para el modal)
  const fetchData = async () => {
    try {
      setLoading(true);
      const [eRes, lRes] = await Promise.all([
        // Asume que este endpoint carga Ejemplares con su relación Libro
        API.get('/ejemplares'), 
        // Carga los Libros para el select en el modal
        API.get('/libros'), 
      ]);
      setEjemplares(eRes.data);
      setLibros(lRes.data);
      setError(null);
    } catch (err) {
      console.error('Error de carga inicial:', err);
      setError('Error al cargar datos de ejemplares.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Resetea la página al cambiar el filtro o items por página
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const openAdd = () => {
    setEditingEjemplar(null);
    setIsModalOpen(true);
  };

  const openEdit = (ejemplar: Ejemplar) => {
    setEditingEjemplar(ejemplar);
    setIsModalOpen(true);
  };

  const handleSave = async (payload: any) => {
    try {
      if (editingEjemplar) {
        // En tu DB, deleteLibro hace borrado lógico (estado: false).
        // Si quieres borrado físico, usa el endpoint de DELETE. 
        // Para actualizar un ejemplar, normalmente es PUT.
        await API.put(`/ejemplares/${editingEjemplar.id}`, payload);
      } else {
        await API.post('/ejemplares', payload);
      }
      setIsModalOpen(false);
      await fetchData(); // Recargar datos
    } catch (err: any) {
      console.error('Error al guardar ejemplar:', err);
      throw new Error(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleChangeEstado = async (id: number, currentEstado: boolean) => {
    const accion = currentEstado ? 'deshabilitar' : 'habilitar';
    if (!confirm(`¿Seguro que deseas ${accion} este ejemplar? (Borrado Lógico)`)) return;

    try {
      // Asume que tienes un endpoint para actualizar el campo 'estado'
      await API.patch(`/ejemplares/estado/${id}`); 
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(`Error al ${accion} ejemplar.`);
    }
  };

  const handleDeleteFisico = async (id: number) => {
    if (!confirm(`¿Seguro que deseas ELIMINAR FISICAMENTE el ejemplar ID ${id}? (Esta acción es irreversible)`)) return;

    try {
      // Asume que este endpoint hace borrado físico
      await API.delete(`/ejemplares/${id}`); 
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(`Error al eliminar ejemplar.`);
    }
  };

  // --- Lógica de Filtrado y Paginación ---
  const filteredEjemplares = useMemo(() => {
    if (!searchTerm) return ejemplares;

    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    return ejemplares.filter((e) => {
      // Búsqueda por título del libro y estado del ejemplar
      const libroTitulo = e.libro?.titulo?.toLowerCase() ?? '';
      const estadoLibro = e.estadolibro.toLowerCase();
      const id = e.id.toString();

      return (
        id.includes(lowerCaseSearchTerm) ||
        libroTitulo.includes(lowerCaseSearchTerm) ||
        estadoLibro.includes(lowerCaseSearchTerm)
      );
    });
  }, [ejemplares, searchTerm]);

  const totalItems = filteredEjemplares.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginatedEjemplares = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredEjemplares.slice(startIndex, endIndex);
  }, [filteredEjemplares, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };
  // ----------------------------------------


  return (
    <div className="table-container p-4 md:p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      
      {/* Encabezado y Botón de Agregar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"> 
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
          Inventario de Ejemplares
        </h2> 
        <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md w-full md:w-auto justify-center"
        >
          <BookOpen size={20} />
          Agregar Ejemplar
        </button>
      </div>

      {/* Control de Búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por ID, título del libro o estado (disponible, prestado, perdido)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
          />
        </div>
      </div>

      {/* Estado de carga y error */}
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
          
          {/* Mensaje de no resultados */}
          {filteredEjemplares.length === 0 && searchTerm && (
              <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
                <p className="font-bold">Sin resultados</p>
                <p>No se encontraron ejemplares que coincidan con su búsqueda.</p>
              </div>
          )}

          {/* Tabla */}
          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="min-w-full border-collapse text-sm text-gray-700">
              <thead className="bg-[#1f3f6e] uppercase text-xs font-semibold text-white">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Libro (Título)</th>
                  <th className="px-4 py-3 text-left">Estado Préstamo</th>
                  <th className="px-4 py-3 text-center hidden sm:table-cell">Activo (Borrado Lógico)</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedEjemplares.map((e) => (
                  <tr
                    key={e.id}
                    className="hover:bg-gray-50 transition duration-100 ease-in-out"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">{e.id}</td>
                    {/* ASUME que e.libro.titulo existe gracias a la inclusión en el controlador */}
                    <td className="px-4 py-3 text-gray-600">{e.libro?.titulo ?? 'Libro Desconocido'}</td>
                    
                    {/* ESTADO LIBRO: Colorización según el estado */}
                    <td className="px-4 py-3 text-left">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize 
                        ${e.estadolibro === 'disponible' ? 'bg-green-100 text-green-800' : 
                          e.estadolibro === 'prestado' ? 'bg-yellow-100 text-yellow-800' : 
                          'bg-red-100 text-red-800'}`
                        }>
                        {e.estadolibro}
                      </span>
                    </td>

                    {/* ESTADO ACTIVO/INACTIVO (Borrado Lógico) */}
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <button
                        onClick={() => handleChangeEstado(e.id, e.estado)}
                        className={`p-1 rounded transition duration-150 ${
                          e.estado
                            ? 'text-green-600 hover:bg-green-100'
                            : 'text-red-500 hover:bg-red-100'
                        }`}
                        title={e.estado ? 'Deshabilitar' : 'Habilitar'}
                      >
                        {e.estado ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                      </button>
                    </td>

                    {/* ACCIONES */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => openEdit(e)}
                        className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100 transition"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteFisico(e.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-gray-100 transition"
                        title="Eliminar Físicamente"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Paginación */}
          {totalPages > 1 && (
            <div className="mt-6 flex flex-col sm:flex-row justify-between items-center">
                
                {/* Info de Elementos */}
                <div className="text-sm text-gray-700 dark:text-gray-400 mb-4 sm:mb-0">
                    Mostrando **{Math.min(totalItems, (currentPage - 1) * itemsPerPage + 1)}** a **{Math.min(totalItems, currentPage * itemsPerPage)}** de **{totalItems}** resultados.
                </div>

                {/* Controles de Paginación */}
                <div className="flex items-center space-x-2">
                    {/* Items por Página */}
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

                    {/* Botones de Navegación */}
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 ${
                                currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                            Anterior
                        </button>
                        
                        {/* Indicador de página actual (simplificado) */}
                        <div className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-blue-600 text-sm font-semibold text-white">
                            Página {currentPage} de {totalPages}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 ${
                                currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                            Siguiente
                        </button>
                    </nav>
                </div>
            </div>
          )}

        </>
      )}

      {/* Modal de ejemplar */}
      <EjemplarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingEjemplar}
        libros={libros} 
      />
    </div>
  );
};

export default EjemplaresTable;