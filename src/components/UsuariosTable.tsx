import { useEffect, useState, useMemo } from 'react';
import { Edit, UserPlus, ToggleLeft, ToggleRight, Loader2, AlertTriangle, Search } from 'lucide-react';
import API from '../api/api';
import UsuarioModal from './UsuarioModal';

// Tipos (se mantienen)
type Pais = { id: number; nombre: string };
type Sexo = { id: number; nombre: string };

type Usuario = {
  id: number;
  nombre: string;
  apellidoPat: string;
  apellidoMat: string;
  correo: string;
  edad?: number;
  ci?: string;
  paisId?: number;
  sexoId?: number;
  pais?: Pais;
  sexo?: Sexo;
  estado: boolean;
};

const UsuariosTable = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [paises, setPaises] = useState<Pais[]>([]);
  const [sexos, setSexos] = useState<Sexo[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- Estados de Paginación y Filtro ---
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); 
  const fetchData = async () => {
    try {
      setLoading(true);
      const [uRes, pRes, sRes] = await Promise.all([
        API.get('/usuarios'),
        API.get('/paises'),
        API.get('/sexos'),
      ]);
      setUsuarios(uRes.data);
      setPaises(pRes.data);
      setSexos(sRes.data);
      setError(null);
    } catch (err) {
      console.error('Error de carga inicial:', err);
      setError('Error al cargar datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  
  // Resetea la página al cambiar el filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, itemsPerPage]);

  const openAdd = () => {
    setEditingUsuario(null);
    setIsModalOpen(true);
  };
  
  const openEdit = (usuario: Usuario) => {
    setEditingUsuario(usuario);
    setIsModalOpen(true);
  };

  const handleSave = async (payload: any) => {
    try {
      const { password, confirmarPassword, ...dataToSend } = payload;

      if (editingUsuario) {
        await API.put(`/usuarios/${editingUsuario.id}`, dataToSend);
      } else {
        await API.post('/usuarios', payload);
      }
      setIsModalOpen(false);
      await fetchData(); // Recargar datos para ver el cambio
    } catch (err: any) {
      console.error('Error guardar usuario:', err);
      // Lanzar el error para que UsuarioModal lo capture y muestre
      throw new Error(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleChangeEstado = async (id: number, currentEstado: boolean) => {
    const accion = currentEstado ? 'deshabilitar' : 'habilitar';
    if (!confirm(`¿Seguro que deseas ${accion} este usuario?`)) return;

    try {
      await API.patch(`/usuarios/estado/${id}`);
      await fetchData(); // Recargar datos para ver el cambio
    } catch (err) {
      console.error(err);
      alert(`Error al ${accion} usuario.`);
    }
  };
  
  // --- Lógica de Filtrado y Paginación ---
  const filteredUsuarios = useMemo(() => {
    if (!searchTerm) return usuarios;

    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    return usuarios.filter((u) => {
      // Búsqueda por nombre completo, correo, país y sexo (si están definidos)
      const fullName = `${u.nombre} ${u.apellidoPat} ${u.apellidoMat}`.toLowerCase();
      const correo = u.correo.toLowerCase();
      const pais = u.pais?.nombre?.toLowerCase() ?? '';
      const sexo = u.sexo?.nombre?.toLowerCase() ?? '';
      const ci = u.ci?.toLowerCase() ?? '';

      return (
        fullName.includes(lowerCaseSearchTerm) ||
        correo.includes(lowerCaseSearchTerm) ||
        pais.includes(lowerCaseSearchTerm) ||
        sexo.includes(lowerCaseSearchTerm) ||
        ci.includes(lowerCaseSearchTerm)
      );
    });
  }, [usuarios, searchTerm]);

  const totalItems = filteredUsuarios.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginatedUsuarios = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredUsuarios.slice(startIndex, endIndex);
  }, [filteredUsuarios, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Siempre volver a la primera página al cambiar el tamaño
  };
  // ----------------------------------------


  return (
    <div className="table-container p-4 md:p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
      
      {/* Encabezado y Botón de Agregar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4"> 
          
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100">
            Bandeja de Usuarios
          </h2> 
          
          <button
              onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-150 shadow-md w-full md:w-auto justify-center"
          >
              <UserPlus size={20} />
              Agregar Usuario
          </button>
      </div>

      {/* Control de Búsqueda */}
      <div className="mb-6">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, correo, CI, país, o sexo..."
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
          {filteredUsuarios.length === 0 && searchTerm && (
              <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
                  <p className="font-bold">Sin resultados</p>
                  <p>No se encontraron usuarios que coincidan con su búsqueda.</p>
              </div>
          )}

          {/* Tabla */}
          <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
            <table className="min-w-full border-collapse text-sm text-gray-700">
              <thead className="bg-[#1f3f6e] uppercase text-xs font-semibold text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Nombre completo</th>
                  <th className="px-4 py-3 text-left">Correo</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">CI</th>
                  <th className="px-4 py-3 text-left hidden sm:table-cell">País</th>
                  <th className="px-4 py-3 text-left hidden md:table-cell">Sexo</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedUsuarios.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-gray-50 transition duration-100 ease-in-out"
                  >
                    {/* NOMBRE COMPLETO */}
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {u.nombre} {u.apellidoPat} {u.apellidoMat}
                    </td>

                    {/* CORREO, CI, PAÍS, SEXO */}
                    <td className="px-4 py-3 text-gray-600">{u.correo}</td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{u.ci ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">{u.pais?.nombre ?? '-'}</td>
                    <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{u.sexo?.nombre ?? '-'}</td>

                    {/* ESTADO: Solo se ajustaron las clases dark: del texto de estado, aunque estas están bien */}
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          u.estado
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800' 
                        }`}
                      >
                        {u.estado ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    {/* ACCIONES */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => openEdit(u)}
                        className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100 transition"
                        title="Editar"
                      >
                        <Edit size={18} />
                      </button>

                      <button
                        onClick={() => handleChangeEstado(u.id, u.estado)}
                        className={`p-1 rounded transition duration-150 ${
                          u.estado
                            ? 'text-red-500 hover:bg-red-100'
                            : 'text-green-600 hover:bg-green-100' 
                        }`}
                        title={u.estado ? 'Deshabilitar' : 'Habilitar'}
                      >
                        {u.estado ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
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

      {/* Modal de usuario */}
      <UsuarioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingUsuario}
        paises={paises}
        sexos={sexos}
      />
    </div>
  );
};

export default UsuariosTable;