import React, { useEffect, useState } from "react";
import axios from "axios";
import { Save, Loader2, X, AlertTriangle } from "lucide-react";

interface Prestamo {
    id: number;
    usuario: {
        nombre: string;
        apellidoPat: string;
    };
}

interface Deuda {
    id?: number;
    descripcion: string;
    monto: number;
    fecha_vencimiento: string;
    prestamoId: number;
}

interface DeudaModalProps {
    onClose: () => void;
    onSave: () => void;
    deuda?: any;
}

// Helper para formatear la fecha a YYYY-MM-DD
const formatDateForInput = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
};

/**
 * Valida si el monto es pagable con las monedas bolivianas (múltiplos de 0.10 Bs).
 */
const isValidMontoDecimal = (monto: number): boolean => {
    // Multiplicamos por 100 y redondeamos para evitar problemas de precisión flotante.
    const cents = Math.round(monto * 100);
    // Verificamos si los centavos son divisibles por 10 (ej. 77 no es, 70 sí).
    return cents % 10 === 0;
};


const DeudaModal: React.FC<DeudaModalProps> = ({ onClose, onSave, deuda }) => {
    const [prestamos, setPrestamos] = useState<Prestamo[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null); // Nuevo estado de error
    const [saving, setSaving] = useState(false); // Nuevo estado para el guardado

    const [formData, setFormData] = useState<Deuda>({
        descripcion: deuda?.descripcion || "",
        monto: deuda?.monto || 0,
        fecha_vencimiento: formatDateForInput(deuda?.fecha_vencimiento),
        prestamoId: deuda?.prestamo?.id || 0,
    });

    useEffect(() => {
        const fetchPrestamos = async () => {
            try {
                setLoading(true);
                const res = await axios.get("http://localhost:4000/api/prestamos");
                setPrestamos(res.data);
            } catch (err) {
                console.error("Error al obtener préstamos:", err);
                setError("No se pudieron cargar los préstamos.");
            } finally {
                setLoading(false);
            }
        };

        fetchPrestamos();
        
        setFormData({
            descripcion: deuda?.descripcion || "",
            monto: deuda?.monto || 0,
            fecha_vencimiento: formatDateForInput(deuda?.fecha_vencimiento),
            prestamoId: deuda?.prestamo?.id || 0,
        });
        setError(null);
    }, [deuda]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        if (name === "monto") {
            const numValue = parseFloat(value);
            if (isNaN(numValue) || numValue < 0) return;
            setFormData((prev) => ({ ...prev, monto: numValue }));
        } else if (name === "prestamoId") {
            setFormData((prev) => ({ ...prev, prestamoId: parseInt(value) || 0 }));
        }
         else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        
        const finalMonto = parseFloat(formData.monto.toFixed(2));
        
        // --- 1. VALIDACIÓN DE MONTO POSITIVO ---
        if (finalMonto <= 0) {
            setError("El monto de la deuda debe ser mayor a cero (mínimo 0.10 Bs).");
            return;
        }

        if (formData.prestamoId === 0) {
            setError("Debe seleccionar un Préstamo válido de la lista.");
            return;
        }
        
        // --- 3. VALIDACIÓN DE DECIMALES (PAGABILIDAD) ---
        if (!isValidMontoDecimal(finalMonto)) {
            setError("El monto no es válido. Solo se permiten centavos múltiplos de 10 (ej: .00, .10, .20, .30...)");
            return;
        }

        try {
            setSaving(true);
            const dataToSend = { ...formData, monto: finalMonto };
            
            if (deuda) {
                await axios.put(`http://localhost:4000/api/deudas/${deuda.id}`, dataToSend);
            } else {
                await axios.post("http://localhost:4000/api/deudas", dataToSend);
            }
            onSave();
            onClose();
        } catch (err: any) {
            console.error("Error al guardar deuda:", err);
            setError(err.response?.data?.error || "Error al comunicarse con el servidor o al guardar la deuda.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[90] flex justify-center items-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
                onClick={onClose}
            ></div>

            {/* Modal Content - FORZADO A MODO CLARO (sin clases dark:) */}
            <div className="relative bg-white text-gray-800 p-6 rounded-lg w-full max-w-md shadow-xl z-[100] animate-fadeIn">
                
                {/* Header */}
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-xl font-bold text-gray-900">
                        {deuda ? "Editar Deuda" : "Registrar Nueva Deuda"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 p-1"
                        disabled={saving}
                    >
                        <X size={20} />
                    </button>
                </div>
                
                {/* Mensaje de error */}
                {error && (
                    <div className="bg-red-100 text-red-700 border border-red-300 rounded p-3 mb-4 flex items-center text-sm">
                        <AlertTriangle size={18} className="mr-2 flex-shrink-0" />
                        {error}
                    </div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Campo Préstamo */}
                    <div>
                        <label className="block mb-1 font-medium text-gray-700 text-sm">Préstamo</label>
                        <select
                            name="prestamoId"
                            value={formData.prestamoId}
                            onChange={handleChange}
                            // Estilo forzado a claro
                            className="w-full border border-gray-300 rounded-md p-2 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                            required
                            disabled={saving || loading || !!deuda}
                        >
                            <option value={0}>Seleccione un préstamo</option>
                            {prestamos.map((p) => (
                                <option key={p.id} value={p.id}>
                                    ID {p.id} - {p.usuario.nombre} {p.usuario.apellidoPat}
                                </option>
                            ))}
                        </select>
                        {loading && <p className="text-xs text-gray-500 mt-1">Cargando préstamos...</p>}
                    </div>

                    {/* Campo Descripción */}
                    <div>
                        <label className="block mb-1 font-medium text-gray-700 text-sm">Descripción</label>
                        <input
                            type="text"
                            name="descripcion"
                            value={formData.descripcion}
                            onChange={handleChange}
                            // Estilo forzado a claro
                            className="w-full border border-gray-300 rounded-md p-2 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                            required
                            disabled={saving}
                        />
                    </div>

                    {/* Campo Monto */}
                    <div>
                        <label className="block mb-1 font-medium text-gray-700 text-sm">Monto (Bs)</label>
                        <input
                            type="number"
                            name="monto"
                            step="0.10" // Guía visual para múltiplos de 10 centavos
                            min="0.10" // Previene -1.50
                            value={formData.monto}
                            onChange={handleChange}
                            // Estilo forzado a claro
                            className="w-full border border-gray-300 rounded-md p-2 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                            required
                            disabled={saving}
                        />
                         <p className="text-xs text-gray-500 mt-1">
                            El monto debe ser positivo y terminar en centavos múltiplos de 10 (ej: 15.00, 15.10, 15.70).
                        </p>
                    </div>

                    {/* Campo Fecha de vencimiento */}
                    <div>
                        <label className="block mb-1 font-medium text-gray-700 text-sm">Fecha de vencimiento</label>
                        <input
                            type="date"
                            name="fecha_vencimiento"
                            value={formData.fecha_vencimiento}
                            onChange={handleChange}
                            // Estilo forzado a claro
                            className="w-full border border-gray-300 rounded-md p-2 bg-white text-gray-900 focus:ring-blue-500 focus:border-blue-500"
                            required
                            disabled={saving}
                        />
                    </div>

                    {/* Botones */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex items-center gap-1 bg-gray-300 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-400 disabled:opacity-50"
                            disabled={saving}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            disabled={saving}
                        >
                            {saving ? (
                                <Loader2 className="animate-spin" size={18} />
                            ) : (
                                <Save size={18} />
                            )}
                            {saving ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DeudaModal;