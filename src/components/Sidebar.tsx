import { useState } from "react";
import { Book, Users, Home, ClipboardList, Package, DollarSign, PenSquare } from "lucide-react";

interface SidebarProps {
    setSeccionActiva: (seccion: string) => void;
}

const navItems = [
    { name: "Inicio", key: "inicio", icon: Home, color: "text-blue-600" },
    { name: "Usuarios", key: "usuarios", icon: Users, color: "text-green-600" },
    { name: "Libros", key: "libros", icon: Book, color: "text-indigo-600" },
    { name: "Préstamos", key: "prestamos", icon: ClipboardList, color: "text-yellow-600" },
    { name: "Ejemplares", key: "ejemplares", icon: Package, color: "text-purple-600" },
    { name: "Autores", key: "autores", icon: PenSquare, color: "text-red-600" },
    { name: "Deudas/Multas", key: "deudas", icon: DollarSign, color: "text-red-700" },
];

export default function Sidebar({ setSeccionActiva }: SidebarProps) {
    const [activo, setActivo] = useState("inicio");

    const manejarClick = (seccion: string) => {
        setActivo(seccion);
        setSeccionActiva(seccion);
    };

    return (
        <div className="w-64 h-screen flex flex-col bg-white border-r shadow-md">
            
            <div className="p-4 border-b flex items-center justify-center h-16">
                <Book size={30} className="text-blue-600" /> 
                <h1 className="text-2xl font-extrabold text-gray-800 ml-3">Nexo</h1>
            </div>
            <nav className="flex-1 p-4 space-y-3 overflow-y-auto"> 
                {navItems.map((item) => (
                    <button
                        key={item.key}
                        onClick={() => manejarClick(item.key)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl font-medium transition duration-150 text-gray-700 
                            ${activo === item.key 
                                ? `bg-blue-600 text-white shadow-md hover:bg-blue-700`
                                : `hover:bg-gray-100 ${item.color}` 
                            }`
                        }
                    >
                        <item.icon size={20} className={activo === item.key ? 'text-white' : item.color} />
                        <span className={activo === item.key ? 'text-white' : 'text-gray-700'}>
                            {item.name}
                        </span>
                    </button>
                ))}
            </nav>

            <div className="p-4 border-t text-center text-xs text-gray-400">
                <p>Nexo V1.0</p>
                <p>© 2025</p>
            </div>
        </div>
    );
}