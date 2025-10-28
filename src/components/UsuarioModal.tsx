import { useEffect, useState } from 'react';
import { X, Save, AlertTriangle, Loader2 } from 'lucide-react';
import '../styles/usuarioModal.css';

type Pais = { id: number; nombre: string };
type Sexo = { id: number; nombre: string };

type UsuarioForm = {
  nombre: string;
  apellidoPat: string;
  apellidoMat: string;
  correo: string;
  password?: string;
  confirmarPassword?: string; 
  edad: number | '';
  ci: string;
  paisId: number | '';
  sexoId: number | ''; 
  cargo: string;
  estado?: boolean; 
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: any) => Promise<void>;
  initialData: any | null;
  paises: Pais[];
  sexos: Sexo[]; 
};

const UsuarioModal = ({ isOpen, onClose, onSave, initialData, paises, sexos }: Props) => {
  const isEditing = !!initialData;
    
  const [form, setForm] = useState<UsuarioForm>({
    nombre: '', apellidoPat: '', apellidoMat: '', correo: '', 
    password: '', confirmarPassword: '', edad: '', ci: '', 
    paisId: '', sexoId: '', cargo: '', estado: true 
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre ?? '',
        apellidoPat: initialData.apellidoPat ?? '',
        apellidoMat: initialData.apellidoMat ?? '',
        correo: initialData.correo ?? '',
        password: '',
        confirmarPassword: '', 
        edad: initialData.edad ?? '',
        ci: initialData.ci ?? '',
        paisId: initialData.paisId ?? '',
        sexoId: initialData.sexoId ?? '', 
        cargo: initialData.cargo ?? '',
        estado: initialData.estado,
      });
    } else {
      setForm({
        nombre: '', apellidoPat: '', apellidoMat: '', correo: '', 
        password: '', confirmarPassword: '', edad: '', ci: '', 
        paisId: '', sexoId: '', cargo: '', estado: true 
      });
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'edad') {
      setForm(prev => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
    } else if (name === 'paisId' || name === 'sexoId') {
      setForm(prev => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload: any = {
        nombre: form.nombre,
        apellidoPat: form.apellidoPat,
        apellidoMat: form.apellidoMat,
        correo: form.correo,
        edad: form.edad === '' ? undefined : Number(form.edad),
        ci: form.ci || undefined,
        paisId: form.paisId === '' ? undefined : Number(form.paisId),
        sexoId: form.sexoId === '' ? undefined : Number(form.sexoId), 
        cargo: form.cargo || undefined,
        estado: form.estado, 
      };

        if (!isEditing) {
            if (!form.password || form.password !== form.confirmarPassword) {
                setError('La contraseña es requerida y debe coincidir con la confirmación.');
                setSaving(false);
                return;
            }
            
            payload.confirmarPassword = form.confirmarPassword; 
        } 
        
        else {
            if (form.password) {
                if (form.password !== form.confirmarPassword) {
                    setError('La nueva contraseña y su confirmación no coinciden.');
                    setSaving(false);
                    return;
                }
                payload.password = form.password;
            }
        }


      await onSave(payload);
      setSaving(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al guardar');
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
  <div className="modal-content">
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
          <h3 className="text-2xl font-semibold text-gray-800">
            {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition p-1 rounded-full hover:bg-gray-100">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="form-input" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre *" required />
            <input className="form-input" name="apellidoPat" value={form.apellidoPat} onChange={handleChange} placeholder="Apellido Paterno *" required />
            <input className="form-input" name="apellidoMat" value={form.apellidoMat} onChange={handleChange} placeholder="Apellido Materno *" required />
            <input className="form-input" name="correo" type="email" value={form.correo} onChange={handleChange} placeholder="Correo *" required />
            <input className="form-input" name="ci" value={form.ci} onChange={handleChange} placeholder="CI *" required />
            <input className="form-input" name="edad" type="number" value={form.edad as any} onChange={handleChange} placeholder="Edad *" min="1" required />

            <select className="form-input" name="paisId" value={form.paisId as any} onChange={handleChange} required>
              <option value="">-- País * --</option>
              {paises.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>

            <select className="form-input" name="sexoId" value={form.sexoId as any} onChange={handleChange} required>
              <option value="">-- Sexo * --</option>
              {sexos.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
            
            <input className="form-input md:col-span-2" name="cargo" value={form.cargo} onChange={handleChange} placeholder="Cargo (Opcional)" />

            <hr className="col-span-2 my-2 border-gray-200" />
            

            <input 
                className="form-input" 
                name="password" 
                type="password" 
                value={form.password} 
                onChange={handleChange} 
                placeholder={isEditing ? 'Nueva Contraseña (Opcional)' : 'Contraseña *'} 
                required={!isEditing}
            />
            
            <input 
                className="form-input" 
                name="confirmarPassword" 
                type="password" 
                value={form.confirmarPassword} 
                onChange={handleChange} 
                placeholder={isEditing ? 'Confirmar Nueva Contraseña' : 'Confirmar Contraseña *'} 
                required={!isEditing}
            />
          </div>

          {error && (
                <p className="mt-4 p-3 bg-red-100 text-red-700 border border-red-300 rounded flex items-center">
                    <AlertTriangle size={18} className="mr-2"/> {error}
                </p>
            )}


          <div className="mt-6 flex justify-end gap-3 p-4 border-t -mx-6">
            <button 
                type="button" 
                onClick={onClose} 
                disabled={saving}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition disabled:opacity-60"
            >
                Cancelar
            </button>
            <button 
                type="submit" 
                disabled={saving}
                className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-60"
            >
                {saving ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        Guardando...
                    </>
                ) : (
                    <>
                        <Save size={18} />
                        Guardar
                    </>
                )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UsuarioModal;