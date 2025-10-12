import { useEffect, useState } from 'react';
import API from '../api/api';
import UsuarioModal from './UsuarioModal';

type Usuario = {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  edad?: number;
  ci?: string;
  paisId?: number;
  generoId?: number;
  pais?: { nombre: string };
  genero?: { nombre: string };
};

type Pais = { id: number; nombre: string };
type Genero = { id: number; nombre: string };

const UsuariosTable = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [paises, setPaises] = useState<Pais[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [uRes, pRes, gRes] = await Promise.all([
        API.get('/usuarios'),
        API.get('/paises'),
        API.get('/generos'),
      ]);
      setUsuarios(uRes.data);
      setPaises(pRes.data);
      setGeneros(gRes.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError('Error al cargar datos.');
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
      if (editingUsuario) {
        // Si no incluye password, no lo mandamos
        await API.put(`/usuarios/${editingUsuario.id}`, payload);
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Bandeja de Usuarios</h2>
        <button onClick={openAdd}>+ Agregar Usuario</button>
      </div>

      {loading ? <p>Cargando...</p> : (
        <>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Correo</th>
                <th>Edad</th>
                <th>CI</th>
                <th>País</th>
                <th>Género</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.id}>
                  <td>{u.nombre}</td>
                  <td>{u.apellido}</td>
                  <td>{u.correo}</td>
                  <td>{u.edad ?? '-'}</td>
                  <td>{u.ci ?? '-'}</td>
                  <td>{u.pais?.nombre ?? '-'}</td>
                  <td>{u.genero?.nombre ?? '-'}</td>
                  <td>
                    <button onClick={() => openEdit(u)}>Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <UsuarioModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        initialData={editingUsuario}
        paises={paises}
        generos={generos}
      />
    </div>
  );
};

export default UsuariosTable;
