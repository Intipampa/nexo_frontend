import { Search, HelpCircle, User, LogOut, Settings } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

    return (
        // Usamos flex justify-end o justify-between para distribuir los elementos.
        <nav className="bg-white p-4 flex items-center shadow-md border-b h-16">
            
            {/* 1. Espaciador flexible para empujar todo lo demás a la derecha */}
            {/* O dejamos el div de búsqueda sin margen, y usamos justify-between */}
            <div className="flex-grow max-w-lg">
                {/* Dejamos este div vacío o ponemos un logo si es necesario, 
                   pero en este caso lo usaremos para empujar la búsqueda al centro/derecha. */}
            </div>


            {/* 2. Barra de Búsqueda (Centro) */}
            <div className="relative max-w-lg w-full">
                <input
                    type="text"
                    placeholder="Buscar libros, usuarios o secciones..."
                    // Aumentamos el ancho, pero lo limitamos
                    className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
                />
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            {/* 3. Íconos de Usuario y Ayuda (Derecha del Navbar) */}
            <div className="flex items-center space-x-4 ml-4">
                
                {/* Botón de Ayuda */}
                <button
                    className="p-2 rounded-full hover:bg-gray-100 transition"
                    title="Ayuda"
                    onClick={() => alert('Abriendo sección de ayuda...')}
                >
                    <HelpCircle size={24} className="text-gray-600" />
                </button>

                {/* Menú de Usuario (Con Dropdown) */}
                <div className="relative">
                    <button
                        className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 transition"
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    >
                        <User size={24} className="text-gray-600" />
                        <span className="text-gray-700 font-medium">Admin</span>
                    </button>

                    {/* Dropdown del Menú */}
                    {isUserMenuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                            <button className="w-full flex items-center gap-2 p-3 text-sm text-gray-700 hover:bg-gray-100 transition">
                                <Settings size={16} />
                                Enviar Sugerencias
                            </button>
                            <button 
                                className="w-full flex items-center gap-2 p-3 text-sm text-red-600 hover:bg-red-50 transition border-t"
                                onClick={() => {
                                    alert('Cerrando sesión...');
                                    setIsUserMenuOpen(false);
                                }}
                            >
                                <LogOut size={16} />
                                Cerrar Sesión
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;