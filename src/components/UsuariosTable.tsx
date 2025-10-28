import { useEffect, useState } from 'react';
import { Edit, UserPlus, ToggleLeft, ToggleRight, Loader2, AlertTriangle } from 'lucide-react';
import API from '../api/api';
import UsuarioModal from './UsuarioModal';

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
      setError('Error al cargar datos. Verifique CORS y la URL base.');
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      await fetchData();
    } catch (err: any) {
      console.error('Error guardar usuario:', err);
      throw new Error(err.response?.data?.error || 'Error al guardar');
    }
  };

  const handleChangeEstado = async (id: number, currentEstado: boolean) => {
    const accion = currentEstado ? 'deshabilitar' : 'habilitar';
    if (!confirm(`¿Seguro que deseas ${accion} este usuario?`)) return;

    try {
      await API.patch(`/usuarios/estado/${id}`); 
      await fetchData();
    } catch (err) {
      console.error(err);
      alert(`Error al ${accion} usuario.`);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Bandeja de Usuarios</h2>
        <button 
            onClick={openAdd} 
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition duration-150 shadow-md"
        >
          <UserPlus size={20} />
          Agregar Usuario
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-10 text-blue-600">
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
          <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">País</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sexo</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {usuarios.map((u) => (
                <tr key={u.id} className={`${u.estado ? 'hover:bg-gray-50' : 'bg-red-50 opacity-80'}`}>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{u.nombre} {u.apellidoPat}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{u.correo}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{u.pais?.nombre ?? '-'}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{u.sexo?.nombre ?? '-'}</td>
                    {/* Columna de Estado */}
                    <td className="px-4 py-3 whitespace-nowrap">
                        <span 
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${u.estado ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                        >
                            {u.estado ? 'Activo' : 'Inactivo'}
                        </span>
                    </td>
                    
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                    <button 
                        onClick={() => openEdit(u)} 
                        className="text-indigo-600 hover:text-indigo-900 mr-2 p-1 rounded hover:bg-gray-100"
                        title="Editar"
                    >
                      <Edit size={18} />
                    </button>
                    
                    <button
                      onClick={() => handleChangeEstado(u.id, u.estado)}
                      className={`p-1 rounded transition duration-150 ${u.estado ? 'text-red-500 hover:bg-red-100' : 'text-green-600 hover:bg-green-100'}`}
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
        </>
      )}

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