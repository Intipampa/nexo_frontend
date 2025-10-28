import { Search, HelpCircle, User, LogOut, Settings, Bell } from 'lucide-react'; 
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
const Navbar = () => { 
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const navigate = useNavigate();
    const handleLogout = () => {
        alert('Cerrando sesión...');
        setIsUserMenuOpen(false);
        navigate('/login');
    };

    return (
        <nav className="bg-white p-4 flex items-center justify-between shadow-lg border-b h-16 sticky top-0 z-10">
            <div className="flex-grow">
            </div>
            <div className="relative max-w-xl w-full mx-8">
                <input
                    type="text"
                    placeholder="Buscar..."
                    className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 transition"
                />
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
                
                <button
                    className="p-2 rounded-full hover:bg-gray-100 transition relative"
                    title="Notificaciones"
                    onClick={() => alert('Abriendo notificaciones...')}
                >
                    <Bell size={24} className="text-gray-600" />
                    <span className="absolute top-1 right-1 block h-2 w-2 rounded-full ring-2 ring-white bg-red-500" />
                </button>
                
                <div className="relative">
                    <button
                        className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 transition"
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    >
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <User size={18} className="text-blue-600" />
                        </div>
                        <span className="text-gray-700 font-medium hidden sm:inline">Admin</span>
                    </button>

                    {isUserMenuOpen && (
                        <div className="absolute right-0 mt-3 w-56 bg-white border border-gray-200 rounded-lg shadow-xl z-20">
                            <button className="w-full flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-100 transition">
                                <Settings size={16} className="text-gray-500" />
                                Configuración de Perfil
                            </button>
                            <button className="w-full flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-100 transition">
                                <HelpCircle size={16} className="text-gray-500" />
                                Ayuda y Soporte
                            </button>
                            <button 
                                className="w-full flex items-center gap-3 p-3 text-sm text-red-600 hover:bg-red-50 transition border-t border-gray-100"
                                onClick={handleLogout}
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