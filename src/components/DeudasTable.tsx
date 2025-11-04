import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Edit, Plus, Trash, Loader2, AlertTriangle, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import DeudaModal from "./DeudaModal";

interface Usuario {
  id: number;
  nombre: string;
  apellidoPat: string;
}

interface Prestamo {
  id: number;
  usuario: Usuario;
}

interface Deuda {
  id: number;
  descripcion: string;
  monto: number;
  fecha_vencimiento: string;
  prestamo: Prestamo;
}

const DeudasTable: React.FC = () => {
  const [deudas, setDeudas] = useState<Deuda[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDeuda, setSelectedDeuda] = useState<Deuda | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchDeudas = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:4000/api/deudas");
      setDeudas(res.data);
      setError(null);
    } catch (err) {
      console.error("Error al obtener deudas:", err);
      setError("No se pudieron cargar las deudas.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    await fetchDeudas();
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta deuda?")) return;
    try {
      await axios.delete(`http://localhost:4000/api/deudas/${id}`);
      fetchDeudas();
    } catch (err) {
      console.error("Error al eliminar deuda:", err);
      alert("Error al eliminar deuda");
    }
  };

  const openAdd = () => {
    setSelectedDeuda(null);
    setShowModal(true);
  };

  const openEdit = (deuda: Deuda) => {
    setSelectedDeuda(deuda);
    setShowModal(true);
  };

  useEffect(() => {
    fetchDeudas();
  }, []);

  useEffect(() => setCurrentPage(1), [searchTerm, itemsPerPage]);

  const filteredDeudas = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return deudas.filter(
      (d) =>
        d.descripcion.toLowerCase().includes(term) ||
        d.prestamo.usuario.nombre.toLowerCase().includes(term) ||
        d.prestamo.usuario.apellidoPat.toLowerCase().includes(term)
    );
  }, [deudas, searchTerm]);

  const totalItems = filteredDeudas.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedDeudas = filteredDeudas.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="table-container p-4 md:p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
          Control de Deudas
        </h2>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md w-full md:w-auto justify-center"
        >
          <Plus size={20} />
          Nueva Deuda
        </button>
      </div>

      {/* Buscador */}
      <div className="mb-6 relative">
        <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por usuario o descripción..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600"
        />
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

          {filteredDeudas.length === 0 ? (
            <div className="text-center py-10 text-gray-600 dark:text-gray-300">
              No hay deudas registradas.
            </div>
          ) : (
            <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
              <table className="min-w-full border-collapse text-sm text-gray-700">
                <thead className="bg-[#1f3f6e] uppercase text-xs font-semibold text-white">
                  <tr>
                    <th className="px-4 py-3 text-left">ID</th>
                    <th className="px-4 py-3 text-left">Usuario</th>
                    <th className="px-4 py-3 text-left">Descripción</th>
                    <th className="px-4 py-3 text-left">Monto (Bs)</th>
                    <th className="px-4 py-3 text-left">Vencimiento</th>
                    <th className="px-4 py-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedDeudas.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50 transition duration-100 ease-in-out">
                      <td className="px-4 py-3 font-medium text-gray-900">{d.id}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                        {d.prestamo.usuario.nombre} {d.prestamo.usuario.apellidoPat}
                      </td>
                      <td className="px-4 py-3">{d.descripcion}</td>
                      <td className="px-4 py-3 text-right">{d.monto.toFixed(2)}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {new Date(d.fecha_vencimiento).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        <button
                          onClick={() => openEdit(d)}
                          className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100 transition"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(d.id)}
                          className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100 transition"
                        >
                          <Trash size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center space-x-4 text-sm">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                <ChevronLeft size={16} /> Anterior
              </button>
              <span>
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Siguiente <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <DeudaModal
          onClose={() => setShowModal(false)}
          onSave={handleSave}
          deuda={selectedDeuda}
        />
      )}
    </div>
  );
};

export default DeudasTable;
