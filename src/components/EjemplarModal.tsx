import React, { useEffect, useState } from 'react';
import { X, Save, AlertTriangle, Loader2 } from 'lucide-react'; 

// --- Tipos de TypeScript basados en tu esquema de Prisma ---

// 🚨 Ajustado para coincidir exactamente con tu enum de Prisma: disponible, prestado, perdido
type EstadoEjemplar = 'disponible' | 'prestado' | 'perdido';

type Libro = {
  id: number;
  titulo: string;
};

type EjemplarForm = {
  libroId: number | '';
  estadolibro: EstadoEjemplar;
  estado: boolean;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  // La función onSave recibirá el payload (EjemplarForm) y gestionará la creación/actualización
  onSave: (payload: EjemplarForm) => Promise<void>; 
  // initialData también puede tener 'id' para saber si es edición
  initialData: (EjemplarForm & { id: number | string }) | null; 
  libros: Libro[]; // Lista de libros inyectada como prop
};
// --------------------------------------------------------

const EjemplarModal = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  libros,
}: Props) => {
  const isEditing = !!initialData;

  const [form, setForm] = useState<EjemplarForm>({
    libroId: '',
    estadolibro: 'disponible',
    estado: true,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Inicialización del formulario cuando se abre o cambia initialData
  useEffect(() => {
    if (initialData) {
      // Asegurar que el 'estadolibro' exista en el nuevo tipo de enum o usar 'disponible' por defecto
      const initialEstadoLibro = (['disponible', 'prestado', 'perdido'] as EstadoEjemplar[]).includes(initialData.estadolibro as EstadoEjemplar)
        ? initialData.estadolibro as EstadoEjemplar
        : 'disponible';
        
      setForm({
        libroId: initialData.libroId ? Number(initialData.libroId) : '', 
        estadolibro: initialEstadoLibro,
        estado: initialData.estado ?? true,
      });
    } else {
      setForm({
        libroId: '',
        estadolibro: 'disponible',
        estado: true,
      });
    }
    setError(null);
  }, [initialData, isOpen]);
  
  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      // 💡 SOLUCIÓN 1: Usa aserción de tipo (casting) para forzar el reconocimiento de 'checked'.
      const target = e.target as HTMLInputElement; 
      setForm((prev) => ({ ...prev, [name]: target.checked }));
      
    } else if (name === 'libroId') {
      setForm((prev) => ({ 
        ...prev, 
        [name]: value === '' ? '' : Number(value) 
      }));
    } else {
      // Asignar el valor de estadolibro
      setForm((prev) => ({ ...prev, [name]: value as EstadoEjemplar }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    // --- Validación ---
    if (!form.libroId) {
    setError('Debe seleccionar un libro.');
    setSaving(false);
    return;
}
    
    const payload: EjemplarForm = {
        ...form,
        libroId: Number(form.libroId),
    };

    try {
      await onSave(payload); 
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error al guardar el ejemplar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[95%] max-w-md max-h-[90vh] overflow-y-auto animate-fadeIn">
        
        {/* Encabezado */}
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
          <h3 className="text-2xl font-semibold text-gray-800">
            {isEditing ? 'Editar Ejemplar' : 'Nuevo Ejemplar'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition p-1 rounded-full hover:bg-gray-100"
            disabled={saving}
          >
            <X size={24} />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Select de libros */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Libro *
            </label>
            <select
              name="libroId"
              value={form.libroId}
              onChange={handleChange}
              required
              disabled={saving}
              className="w-full border rounded px-3 py-2 text-gray-900 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            >
              <option value="">Seleccione un libro</option>
              {libros.map((libro) => (
                <option key={libro.id} value={libro.id}>
                  {libro.titulo}
                </option>
              ))}
            </select>
          </div>

          {/* Estado del libro */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado del Ejemplar
            </label>
            <select
              name="estadolibro"
              value={form.estadolibro}
              onChange={handleChange}
              disabled={saving}
              className="w-full border rounded px-3 py-2 text-gray-900 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
            >
              {/* 🚨 Opciones ajustadas a tu enum de Prisma */}
              <option value="disponible">Disponible</option>
              <option value="prestado">Prestado</option>
              <option value="perdido">Perdido</option>
            </select>
          </div>

          {/* Checkbox de estado (Activo) */}
          <div className="flex items-center pt-2">
            <input
              type="checkbox"
              name="estado"
              id="ejemplar-estado"
              checked={form.estado}
              onChange={handleChange}
              disabled={saving}
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-2"
            />
            <label htmlFor="ejemplar-estado" className="text-sm font-medium text-gray-700">
              Activo
            </label>
          </div>
          
          {/* Mensaje de error */}
          {error && (
            <div className="mt-2 p-3 bg-red-100 text-red-700 border border-red-300 rounded flex items-center text-sm">
              <AlertTriangle size={18} className="mr-2 flex-shrink-0" /> {error}
            </div>
          )}

          {/* Botones */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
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

export default EjemplarModal;