import { useEffect, useState } from 'react';

type Pais = { id: number; nombre: string };
type Genero = { id: number; nombre: string };

interface UsuarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
  initialData?: any | null;
  paises: Pais[];
  generos: Genero[];
}

const UsuarioModal = ({ isOpen, onClose, onSave, initialData, paises, generos }: UsuarioModalProps) => {
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    correo: '',
    password: '', 
    edad: '',
    ci: '',
    paisId: '',
    generoId: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre || '',
        apellido: initialData.apellido || '',
        correo: initialData.correo || '',
        password: '', 
        edad: initialData.edad?.toString() ?? '',
        ci: initialData.ci ?? '',
        paisId: initialData.paisId?.toString() ?? '',
        generoId: initialData.generoId?.toString() ?? '',
      });
    } else {
      setForm({
        nombre: '',
        apellido: '',
        correo: '',
        password: '',
        edad: '',
        ci: '',
        paisId: '',
        generoId: '',
      });
    }
    setError(null);
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    
    if (!form.nombre || !form.apellido || !form.correo) {
      setError('Nombre, apellido y correo son obligatorios.');
      return;
    }
    if (!form.edad || Number(form.edad) <= 0) {
      setError('Edad válida requerida.');
      return;
    }
    if (!form.ci) {
      setError('Cédula de identidad requerida.');
      return;
    }
    if (!form.paisId || !form.generoId) {
      setError('Seleccione país y género.');
      return;
    }

    
    const payload: any = {
      nombre: form.nombre,
      apellido: form.apellido,
      correo: form.correo,
      edad: Number(form.edad),
      ci: form.ci,
      paisId: Number(form.paisId),
      generoId: Number(form.generoId),
    };

    if (form.password && form.password.length > 0) {
      if (form.password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
      payload.password = form.password;
    }

    try {
      setSaving(true);
      await onSave(payload);
      setSaving(false);
    } catch (err: any) {
      setSaving(false);
      setError(err?.message || 'Error al guardar usuario.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h3>{initialData ? 'Editar Usuario' : 'Agregar Usuario'}</h3>

        {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={handleChange} />
            <input name="apellido" placeholder="Apellido" value={form.apellido} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input name="correo" type="email" placeholder="Correo" value={form.correo} onChange={handleChange} />
            <input name="password" type="password" placeholder={initialData ? 'Nueva contraseña (opcional)' : 'Contraseña'} value={form.password} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input name="edad" type="number" placeholder="Edad" value={form.edad} onChange={handleChange} />
            <input name="ci" placeholder="Cédula de identidad (CI)" value={form.ci} onChange={handleChange} />
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <select name="paisId" value={form.paisId} onChange={handleChange}>
              <option value="">Seleccione un país</option>
              {paises.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>

            <select name="generoId" value={form.generoId} onChange={handleChange}>
              <option value="">Seleccione un género</option>
              {generos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} disabled={saving}>Cancelar</button>
            <button type="submit" disabled={saving}>{saving ? 'Guardando...' : (initialData ? 'Actualizar' : 'Crear')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioModal;
