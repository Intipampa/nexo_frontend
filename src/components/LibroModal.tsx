import { useEffect, useState } from "react";
import { X, Save, Loader2, AlertTriangle } from "lucide-react";
import "../styles/UsuarioModal.css";

interface Editorial {
  id: number;
  nombre: string;
}

interface Autor {
  id: number;
  nombre: string;
  apellido: string;
}

interface Genero {
  id: number;
  nombre: string;
}

interface Libro {
  id?: number;
  titulo: string;
  anio: number;
  precio: number;
  imagen: string;
  estado: boolean;
  editorialId: number;
  autoresIds: number[];
  generosIds: number[];
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: Libro) => Promise<void>;
  initialData: any | null;
}

const LibroModal = ({ isOpen, onClose, onSave, initialData }: Props) => {
  const isEditing = !!initialData;

  const [titulo, setTitulo] = useState("");
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [precio, setPrecio] = useState(0);
  const [imagen, setImagen] = useState("");
  const [estado, setEstado] = useState(true);
  const [editorialId, setEditorialId] = useState<number | "">("");
  const [autoresSeleccionados, setAutoresSeleccionados] = useState<number[]>([]);
  const [generosSeleccionados, setGenerosSeleccionados] = useState<number[]>([]);

  const [editoriales, setEditoriales] = useState<Editorial[]>([]);
  const [autores, setAutores] = useState<Autor[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // === Cargar datos iniciales ===
  useEffect(() => {
    if (initialData) {
      setTitulo(initialData.titulo ?? "");
      setAnio(initialData.anio ?? new Date().getFullYear());
      setPrecio(initialData.precio ?? 0);
      setImagen(initialData.imagen ?? "");
      setEstado(initialData.estado ?? true);
      setEditorialId(initialData.editorial?.id ?? "");
      setAutoresSeleccionados(initialData.autores?.map((a: any) => a.autor.id) || []);
      setGenerosSeleccionados(initialData.generos?.map((g: any) => g.genero.id) || []);
    } else {
      setTitulo("");
      setAnio(new Date().getFullYear());
      setPrecio(0);
      setImagen("");
      setEstado(true);
      setEditorialId("");
      setAutoresSeleccionados([]);
      setGenerosSeleccionados([]);
    }
    setError(null);
  }, [initialData, isOpen]);

  // === Obtener catálogos ===
  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = "http://localhost:4000";
        const [resE, resA, resG] = await Promise.all([
          fetch(`${API_URL}/api/editoriales`),
          fetch(`${API_URL}/api/autores`),
          fetch(`${API_URL}/api/generosliterarios`),
        ]);
        if (!resE.ok || !resA.ok || !resG.ok) throw new Error("Error al cargar catálogos");
        const [editorialesData, autoresData, generosData] = await Promise.all([
          resE.json(),
          resA.json(),
          resG.json(),
        ]);
        setEditoriales(editorialesData);
        setAutores(autoresData);
        setGeneros(generosData);
      } catch (err) {
        console.error(err);
        setError("Error al cargar los catálogos.");
      }
    };
    fetchData();
  }, []);

  if (!isOpen) return null;

  // === Toggle chips ===
  const toggleAutor = (id: number) => {
    setAutoresSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleGenero = (id: number) => {
    setGenerosSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // === Guardar libro ===
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!titulo.trim()) {
      setError("El título es obligatorio.");
      setSaving(false);
      return;
    }
    if (!editorialId) {
      setError("Debe seleccionar una editorial.");
      setSaving(false);
      return;
    }
    if (autoresSeleccionados.length === 0) {
      setError("Seleccione al menos un autor.");
      setSaving(false);
      return;
    }

    const payload: Libro = {
      titulo,
      anio: Number(anio),
      precio: Number(precio),
      imagen,
      estado,
      editorialId: Number(editorialId),
      autoresIds: autoresSeleccionados,
      generosIds: generosSeleccionados,
    };

    try {
      await onSave(payload);
      setSaving(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Error al guardar el libro.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[95%] max-w-3xl max-h-[90vh] overflow-y-auto animate-fadeIn">
        {/* Encabezado */}
        <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
          <h3 className="text-2xl font-semibold text-gray-800">
            {isEditing ? "Editar Libro" : "Nuevo Libro"}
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
          {/* Título */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Título *</label>
            <input
              className="form-input"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </div>

          {/* Año */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Año *</label>
            <input
              className="form-input"
              type="number"
              value={anio}
              onChange={(e) => setAnio(Number(e.target.value))}
              required
            />
          </div>

          {/* Precio */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Precio ($)</label>
            <input
              className="form-input"
              type="number"
              value={precio}
              onChange={(e) => setPrecio(Number(e.target.value))}
              step="0.01"
              min="0"
            />
          </div>

          {/* Editorial */}
          <div className="flex flex-col">
            <label className="text-sm font-medium mb-1">Editorial *</label>
            <select
              className="form-input"
              value={editorialId}
              onChange={(e) =>
                setEditorialId(e.target.value === "" ? "" : Number(e.target.value))
              }
              required
            >
              <option value="">Seleccione una editorial</option>
              {editoriales.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Autores */}
          <div className="flex flex-col md:col-span-2">
            <label className="text-sm font-medium mb-1">Autores *</label>
            <div className="flex flex-wrap gap-2">
              {autores.map((a) => (
                <div
                  key={a.id}
                  onClick={() => toggleAutor(a.id)}
                  className={`cursor-pointer px-3 py-1 rounded-full border transition ${
                    autoresSeleccionados.includes(a.id)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {a.nombre} {a.apellido}
                </div>
              ))}
            </div>
          </div>

          {/* Géneros */}
          <div className="flex flex-col md:col-span-2">
            <label className="text-sm font-medium mb-1">Géneros Literarios</label>
            <div className="flex flex-wrap gap-2">
              {generos.map((g) => (
                <div
                  key={g.id}
                  onClick={() => toggleGenero(g.id)}
                  className={`cursor-pointer px-3 py-1 rounded-full border transition ${
                    generosSeleccionados.includes(g.id)
                      ? "bg-green-600 text-white border-green-600"
                      : "border-gray-300 hover:bg-gray-100"
                  }`}
                >
                  {g.nombre}
                </div>
              ))}
            </div>
          </div>

          {/* Imagen */}
          <div className="flex flex-col md:col-span-2">
            <label className="text-sm font-medium mb-1">Imagen (URL)</label>
            <input
              className="form-input"
              type="text"
              placeholder="https://..."
              value={imagen}
              onChange={(e) => setImagen(e.target.value)}
            />
          </div>

          {/* Estado */}
          <div className="flex items-center gap-2 md:col-span-2 mt-2">
            <input
              id="estado"
              type="checkbox"
              checked={estado}
              onChange={(e) => setEstado(e.target.checked)}
            />
            <label htmlFor="estado" className="text-sm text-gray-700">
              Activo
            </label>
          </div>

          {/* Error */}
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

export default LibroModal;
