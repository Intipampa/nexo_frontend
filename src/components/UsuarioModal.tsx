import { useEffect, useState } from 'react';
import { X, Save, AlertTriangle, Loader2 } from 'lucide-react';
import '../styles/UsuarioModal.css';

type Pais = { id: number; nombre: string };
type Sexo = { id: number; nombre: string };

type UsuarioForm = {
  nombre: string;
  apellidoPat: string;
  apellidoMat: string;
  correo: string;
  password?: string;
  confirmarPassword?: string;
  fechaNacimiento?: string;
  edad?: number;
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

const UsuarioModal = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  paises,
  sexos,
}: Props) => {
  const isEditing = !!initialData;

  const [form, setForm] = useState<UsuarioForm>({
    nombre: '',
    apellidoPat: '',
    apellidoMat: '',
    correo: '',
    password: '',
    confirmarPassword: '',
    fechaNacimiento: '',
    edad: undefined,
    ci: '',
    paisId: '',
    sexoId: '',
    cargo: '',
    estado: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [edadCalculada, setEdadCalculada] = useState<number | null>(null);

  useEffect(() => {
    if (initialData) {
      setForm({
        nombre: initialData.nombre ?? '',
        apellidoPat: initialData.apellidoPat ?? '',
        apellidoMat: initialData.apellidoMat ?? '',
        correo: initialData.correo ?? '',
        password: '',
        confirmarPassword: '',
        fechaNacimiento: initialData.fechaNacimiento ?? '',
        edad: initialData.edad ?? undefined,
        ci: initialData.ci ?? '',
        paisId: initialData.paisId ?? '',
        sexoId: initialData.sexoId ?? '',
        cargo: initialData.cargo ?? '',
        estado: initialData.estado ?? true,
      });
      setEdadCalculada(initialData.edad ?? null);
    } else {
      setForm({
        nombre: '',
        apellidoPat: '',
        apellidoMat: '',
        correo: '',
        password: '',
        confirmarPassword: '',
        fechaNacimiento: '',
        edad: undefined,
        ci: '',
        paisId: '',
        sexoId: '',
        cargo: '',
        estado: true,
      });
      setEdadCalculada(null);
    }
    setError(null);
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const calcularEdad = (fecha: string) => {
    if (!fecha) return null;
    const hoy = new Date();
    const nacimiento = new Date(fecha);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
    return edad >= 0 && edad <= 120 ? edad : null;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'fechaNacimiento') {
      const edad = calcularEdad(value);
      setEdadCalculada(edad);
      setForm((prev) => ({ ...prev, fechaNacimiento: value, edad: edad ?? undefined }));
    } else if (name === 'paisId' || name === 'sexoId') {
      setForm((prev) => ({ ...prev, [name]: value === '' ? '' : Number(value) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!form.fechaNacimiento) {
      setError('Por favor seleccione una fecha de nacimiento válida.');
      setSaving(false);
      return;
    }

    if (!edadCalculada || edadCalculada < 1 || edadCalculada > 120) {
      setError('La edad calculada no es válida.');
      setSaving(false);
      return;
    }

    try {
      const payload: any = {
        nombre: form.nombre,
        apellidoPat: form.apellidoPat,
        apellidoMat: form.apellidoMat,
        correo: form.correo,
        edad: edadCalculada,
        fechaNacimiento: form.fechaNacimiento,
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
        payload.password = form.password;
        payload.confirmarPassword = form.confirmarPassword;
      } else {
        if (form.password) {
          if (form.password !== form.confirmarPassword) {
            setError('La nueva contraseña y su confirmación no coinciden.');
            setSaving(false);
            return;
          }
          payload.password = form.password;
          payload.confirmarPassword = form.confirmarPassword;
        }
      }

      await onSave(payload);
      setSaving(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al guardar.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto animate-fadeIn">
        {/* Encabezado */}
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
          <h3 className="text-2xl font-semibold text-gray-800">
            {isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition p-1 rounded-full hover:bg-gray-100"
          >
            <X size={24} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nombre */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Nombre *</label>
            <input
              className="form-input"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
            />
          </div>

          {/* Apellidos */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Apellido Paterno *</label>
            <input className="form-input" name="apellidoPat" value={form.apellidoPat} onChange={handleChange} required />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Apellido Materno *</label>
            <input className="form-input" name="apellidoMat" value={form.apellidoMat} onChange={handleChange} required />
          </div>

          {/* Correo */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Correo *</label>
            <input className="form-input" name="correo" type="email" value={form.correo} onChange={handleChange} required />
          </div>

          {/* Fecha de nacimiento */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Fecha de Nacimiento *</label>
            <input className="form-input" name="fechaNacimiento" type="date" value={form.fechaNacimiento || ''} onChange={handleChange} required />
            {edadCalculada !== null && (
              <span className="text-sm text-gray-500 mt-1">
                Edad: <strong>{edadCalculada} años</strong>
              </span>
            )}
          </div>

          {/* CI */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Cédula de Identidad *</label>
            <input className="form-input" name="ci" value={form.ci} onChange={handleChange} required />
          </div>

          {/* País y sexo */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">País *</label>
            <select className="form-input" name="paisId" value={form.paisId as any} onChange={handleChange} required>
              <option value="">Seleccione un país</option>
              {paises.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Sexo *</label>
            <select className="form-input" name="sexoId" value={form.sexoId as any} onChange={handleChange} required>
              <option value="">Seleccione un sexo</option>
              {sexos.map((s) => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>

          {/* Cargo */}
          <div className="flex flex-col md:col-span-2">
            <label className="text-sm font-medium mb-1">Cargo (opcional)</label>
            <input className="form-input" name="cargo" value={form.cargo} onChange={handleChange} />
          </div>

          <hr className="col-span-2 my-3 border-gray-200" />

          {/* Contraseñas */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">
              {isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña *'}
            </label>
            <input className="form-input" name="password" type="password" value={form.password} onChange={handleChange} required={!isEditing} />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">
              {isEditing ? 'Confirmar Nueva Contraseña' : 'Confirmar Contraseña *'}
            </label>
            <input className="form-input" name="confirmarPassword" type="password" value={form.confirmarPassword} onChange={handleChange} required={!isEditing} />
          </div>

          {/* Mensaje de error */}
          {error && (
            <div className="col-span-2 mt-2 p-3 bg-red-100 text-red-700 border border-red-300 rounded flex items-center">
              <AlertTriangle size={18} className="mr-2" /> {error}
            </div>
          )}

          {/* Botones */}
          <div className="col-span-2 mt-6 flex justify-end gap-3 border-t pt-4">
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
