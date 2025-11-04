import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Edit, Plus, Trash, Loader2, AlertTriangle, Search, ChevronLeft, ChevronRight } from 'lucide-react'; // Importar iconos necesarios
import PrestamoModal from "./PrestamoModal";

// Definición de tipos
interface Prestamo {
  id: number;
  fecha_prestamo: string;
  fecha_devolucion_esperada: string;
  fecha_devolucion_real?: string; // Asumo que esto puede existir para el estado
  usuario: {
    id: number;
    nombre: string;
    apellidoPat: string;
  };
  detalles: {
    ejemplar: {
      id: number;
      libro: {
        titulo: string;
      };
    };
  }[];
  deuda?: {
    monto: number;
  } | null;
}

const PrestamosTable: React.FC = () => {
  const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedPrestamo, setSelectedPrestamo] = useState<Prestamo | null>(null);
  const [error, setError] = useState<string | null>(null);

  // --- Estados de Paginación y Filtro (Copiados de UsuariosTable) ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); 
  // --------------------------------------------------------------------

  const fetchPrestamos = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:4000/api/prestamos");
      setPrestamos(response.data);
      setError(null);
    } catch (err: any) {
      console.error("Error al obtener préstamos:", err);
      setError("Error al cargar los datos de préstamos.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Esta función se pasa al Modal para recargar la tabla al guardar/editar
    await fetchPrestamos();
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Seguro que deseas eliminar este préstamo?")) return;
    try {
      await axios.delete(`http://localhost:4000/api/prestamos/${id}`);
      fetchPrestamos();
    } catch (error) {
      console.error("Error al eliminar préstamo:", error);
      alert("Error al eliminar préstamo.");
    }
  };

  const openAdd = () => {
    setSelectedPrestamo(null);
    setShowModal(true);
  };

  const openEdit = (prestamo: Prestamo) => {
    setSelectedPrestamo(prestamo);
    setShowModal(true);
  };

  useEffect(() => {
    fetchPrestamos();
  }, []);

  // Resetea la página al cambiar el filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  // --- Lógica de Filtrado y Paginación ---
  const filteredPrestamos = useMemo(() => {
    if (!searchTerm) return prestamos;

    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    return prestamos.filter((p) => {
      // Búsqueda por nombre de usuario y título de libros
      const fullName = `${p.usuario?.nombre} ${p.usuario?.apellidoPat}`.toLowerCase();
      const libros = p.detalles.map(d => d.ejemplar.libro.titulo.toLowerCase()).join(' ');

      return (
        fullName.includes(lowerCaseSearchTerm) ||
        libros.includes(lowerCaseSearchTerm) ||
        p.id.toString().includes(lowerCaseSearchTerm) // Buscar por ID
      );
    });
  }, [prestamos, searchTerm]);

  const totalItems = filteredPrestamos.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginatedPrestamos = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPrestamos.slice(startIndex, endIndex);
  }, [filteredPrestamos, currentPage, itemsPerPage]);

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
  
  // Función de ayuda para obtener el estado del préstamo
  const getPrestamoStatus = (p: Prestamo) => {
    if (p.fecha_devolucion_real) {
        return { text: "Devuelto", color: "bg-green-100 text-green-800" };
    }
    const devolucionEsperada = new Date(p.fecha_devolucion_esperada).getTime();
    const hoy = new Date().getTime();
    
    if (hoy > devolucionEsperada) {
        return { text: "Retrasado", color: "bg-red-100 text-red-800" };
    }
    return { text: "Activo", color: "bg-yellow-100 text-yellow-800" };
  };


  return (
    <div className="table-container p-4 md:p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      
      {/* Encabezado y Botón de Agregar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"> 
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
          Control de Préstamos
        </h2> 
        
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          Nuevo Préstamo
        </button>
      </div>

      {/* Control de Búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por usuario, título de libro o ID de préstamo..."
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
          {filteredPrestamos.length === 0 && searchTerm && (
              <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
                  <p className="font-bold">Sin resultados</p>
                  <p>No se encontraron préstamos que coincidan con su búsqueda.</p>
              </div>
          )}

          {/* Tabla */}
          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="min-w-full border-collapse text-sm text-gray-700">
              <thead className="bg-[#1f3f6e] uppercase text-xs font-semibold text-white">
                <tr>
                  <th className="px-4 py-3 text-left">ID</th>
                  <th className="px-4 py-3 text-left">Usuario</th>
                  <th className="px-4 py-3 text-left">Ejemplares</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">Fecha Préstamo</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Devolución Esperada</th>
                  <th className="px-4 py-3 text-left">Estado / Deuda</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedPrestamos.map((p) => {
                    const status = getPrestamoStatus(p);
                    return (
                        <tr
                            key={p.id}
                            className="hover:bg-gray-50 transition duration-100 ease-in-out"
                        >
                            {/* ID */}
                            <td className="px-4 py-3 font-medium text-gray-900">
                                {p.id}
                            </td>

                            {/* USUARIO */}
                            <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                                {p.usuario?.nombre} {p.usuario?.apellidoPat}
                            </td>

                            {/* EJEMPLARES */}
                            <td className="px-4 py-3 text-gray-600 max-w-xs">
                                <div className="space-y-1">
                                    {p.detalles.map((d) => (
                                        <div key={d.ejemplar.id} className="truncate text-xs flex items-center gap-1">
                                            📘 {d.ejemplar.libro.titulo}
                                        </div>
                                    ))}
                                </div>
                            </td>

                            {/* FECHA PRESTAMO */}
                            <td className="px-4 py-3 text-gray-600 hidden sm:table-cell whitespace-nowrap">
                                {new Date(p.fecha_prestamo).toLocaleDateString()}
                            </td>

                            {/* DEVOLUCION ESPERADA */}
                            <td className="px-4 py-3 text-gray-600 hidden md:table-cell whitespace-nowrap">
                                {new Date(p.fecha_devolucion_esperada).toLocaleDateString()}
                            </td>
                            
                            {/* ESTADO / DEUDA */}
                            <td className="px-4 py-3">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${status.color} mb-1`}>
                                    {status.text}
                                </span>
                                <p className="text-xs text-gray-500">
                                    {p.deuda ? `Deuda: Bs ${p.deuda.monto.toFixed(2)}` : "Sin deuda"}
                                </p>
                            </td>

                            {/* ACCIONES */}
                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                <button
                                    onClick={() => openEdit(p)}
                                    className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100 transition"
                                    title="Editar"
                                >
                                    <Edit size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(p.id)}
                                    className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100 transition"
                                    title="Eliminar"
                                >
                                    <Trash size={18} />
                                </button>
                            </td>
                        </tr>
                    );
                })}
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
                            <ChevronLeft size={16} />
                        </button>
                        
                        {/* Indicador de página actual (simplificado) */}
                        <div className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-blue-600 text-sm font-semibold text-white">
                            Pág. {currentPage} de {totalPages}
                        </div>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-600 ${
                                currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                        >
                            <ChevronRight size={16} />
                        </button>
                    </nav>
                </div>
            </div>
          )}

        </>
      )}

      {/* Modal de Préstamo */}
      {showModal && (
        <PrestamoModal
          onClose={() => setShowModal(false)}
          onSave={handleSave} 
          prestamo={selectedPrestamo}
        />
      )}
    </div>
  );
};

export default PrestamosTable;