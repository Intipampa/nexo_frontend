import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/UsuarioModal.css";

interface Usuario {
  id: number;
  nombre: string;
  apellidoPat: string;
}

interface Ejemplar {
  id: number;
  libro: {
    titulo: string;
  };
}

interface Prestamo {
  id?: number;
  usuarioId: number;
  ejemplarIds: number[];
  fecha_prestamo: string;
  fecha_devolucion_esperada: string;
}

interface PrestamoModalProps {
  onClose: () => void;
  onSave: () => void;
  prestamo?: any;
}

const PrestamoModal: React.FC<PrestamoModalProps> = ({ onClose, onSave, prestamo }) => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [ejemplares, setEjemplares] = useState<Ejemplar[]>([]);
  const [formData, setFormData] = useState<Prestamo>({
    usuarioId: prestamo?.usuario?.id || 0,
    ejemplarIds: prestamo?.detalles?.map((d: any) => d.ejemplar.id) || [],
    fecha_prestamo: prestamo
      ? new Date(prestamo.fecha_prestamo).toISOString().split("T")[0]
      : "",
    fecha_devolucion_esperada: prestamo
      ? new Date(prestamo.fecha_devolucion_esperada).toISOString().split("T")[0]
      : "",
  });

  useEffect(() => {
    const fetchData = async () => {
      const [usuariosRes, ejemplaresRes] = await Promise.all([
        axios.get("http://localhost:4000/api/usuarios"),
        axios.get("http://localhost:4000/api/ejemplares"),
      ]);
      setUsuarios(usuariosRes.data);
      setEjemplares(ejemplaresRes.data.filter((e: any) => e.estadolibro === "disponible"));
    };
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (id: number) => {
    setFormData((prev) => {
      const exists = prev.ejemplarIds.includes(id);
      return {
        ...prev,
        ejemplarIds: exists
          ? prev.ejemplarIds.filter((eid) => eid !== id)
          : [...prev.ejemplarIds, id],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (prestamo) {
        await axios.put(`http://localhost:4000/api/prestamos/${prestamo.id}`, formData);
      } else {
        await axios.post("http://localhost:4000/api/prestamos", formData);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error("Error al guardar préstamo:", error);
    }
  };

  return (
    <>
      {/* 🔹 Fondo oscuro y difuminado (siempre debajo del modal) */}
      <div
        className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* 🔹 Modal principal (siempre arriba del navbar) */}
      <div className="fixed inset-0 z-[100] flex justify-center items-center pointer-events-none">
        <div
          className="relative bg-white p-6 rounded-lg w-[500px] max-h-[80vh] overflow-y-auto shadow-xl pointer-events-auto animate-fadeIn"
        >
          <h2 className="text-xl font-semibold mb-4">
            {prestamo ? "Editar Préstamo" : "Nuevo Préstamo"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Usuario */}
            <div>
              <label className="block mb-1 font-medium">Usuario</label>
              <select
                name="usuarioId"
                value={formData.usuarioId}
                onChange={handleChange}
                className="form-input w-full border rounded-md p-2"
                required
              >
                <option value="">Seleccione un usuario</option>
                {usuarios.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.nombre} {u.apellidoPat}
                  </option>
                ))}
              </select>
            </div>

            {/* Ejemplares */}
            <div>
              <label className="block mb-1 font-medium">Ejemplares disponibles</label>
              <div className="max-h-[150px] overflow-y-auto border rounded-md p-2">
                {ejemplares.length > 0 ? (
                  ejemplares.map((e) => (
                    <div key={e.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.ejemplarIds.includes(e.id)}
                        onChange={() => handleCheckboxChange(e.id)}
                      />
                      <span>{e.libro.titulo}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No hay ejemplares disponibles</p>
                )}
              </div>
            </div>

            {/* Fechas */}
            <div>
              <label className="block mb-1 font-medium">Fecha de préstamo</label>
              <input
                type="date"
                name="fecha_prestamo"
                value={formData.fecha_prestamo}
                onChange={handleChange}
                className="form-input w-full border rounded-md p-2"
                required
              />
            </div>

            <div>
              <label className="block mb-1 font-medium">Fecha de devolución esperada</label>
              <input
                type="date"
                name="fecha_devolucion_esperada"
                value={formData.fecha_devolucion_esperada}
                onChange={handleChange}
                className="form-input w-full border rounded-md p-2"
                required
              />
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-400 text-white px-4 py-2 rounded-md hover:bg-gray-500"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default PrestamoModal;
