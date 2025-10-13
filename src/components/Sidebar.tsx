import { useState } from "react";
import { Book, Users, Home } from "lucide-react";

interface SidebarProps {
  setSeccionActiva: (seccion: string) => void;
}

export default function Sidebar({ setSeccionActiva }: SidebarProps) {
  const [activo, setActivo] = useState("inicio");

  const manejarClick = (seccion: string) => {
    setActivo(seccion);
    setSeccionActiva(seccion);
  };

  return (
    <div className="h-full flex flex-col bg-white border-r shadow-sm">
      
      {/* Nuevo: Título/Logo en la parte superior del Sidebar */}
      <div className="p-4 border-b flex items-center gap-3">
         {/* Aquí pondrías tu componente de logo si lo tienes */}
         {/* Usaremos un placeholder para el logo (p.ej. un ícono de libro grande) */}
         <Book size={30} className="text-blue-600" /> 
         <h1 className="text-xl font-bold text-gray-800">Biblioteca Nexo</h1>
      </div>

      {/* Opciones de navegación */}
      <nav className="flex-1 p-4 space-y-2 flex flex-col"> 
        
        {/* Opciones (Inicio, Usuarios, Libros) sin cambios */}
        {/* ... (código de botones de navegación) ... */}
        
        {/* Ítem de Inicio */}
        <div className="w-full">
            <button
              onClick={() => manejarClick("inicio")}
              className={`w-full flex items-center gap-2 p-2 rounded-lg transition ${
                activo === "inicio" ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
              }`}
            >
              <Home size={18} />
              <span>Inicio</span>
            </button>
        </div>

        {/* Ítem de Usuarios */}
        <div className="w-full">
            <button
              onClick={() => manejarClick("usuarios")}
              className={`w-full flex items-center gap-2 p-2 rounded-lg transition ${
                activo === "usuarios" ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
              }`}
            >
              <Users size={18} />
              <span>Usuarios</span>
            </button>
        </div>

        {/* Ítem de Libros */}
        <div className="w-full">
            <button
              onClick={() => manejarClick("libros")}
              className={`w-full flex items-center gap-2 p-2 rounded-lg transition ${
                activo === "libros" ? "bg-blue-100 text-blue-600" : "hover:bg-gray-100"
              }`}
            >
              <Book size={18} />
              <span>Libros</span>
            </button>
        </div>
      </nav>

      {/* Pie de barra lateral */}
      <div className="p-4 border-t text-center text-xs text-gray-400">
        <p>© 2025 Nexo</p>
      </div>
    </div>
  );
}