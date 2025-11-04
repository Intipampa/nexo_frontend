import { Search, HelpCircle, User, LogOut, Settings, Bell, Menu, Moon, Sun } from 'lucide-react'; 
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/layout.css';

interface NavbarProps {
  toggleSidebar: () => void;
}

const Navbar = ({ toggleSidebar }: NavbarProps) => { 
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    alert('Cerrando sesión...');
    setIsUserMenuOpen(false);
    navigate('/login');
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark');
  };

  useEffect(() => {
    if (document.body.classList.contains('dark')) setIsDarkMode(true);
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="toggle-sidebar-btn" onClick={toggleSidebar} title="Mostrar/Ocultar menú">
          <Menu size={22} color="var(--color-text)" />
        </button>
      </div>

      <div className="search-container">
        <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text)' }} />
        <input type="text" placeholder="Buscar..." />
      </div>

      <div className="icons">
        <button className="icon-btn" onClick={toggleDarkMode} title="Cambiar tema">
          {isDarkMode ? <Sun size={22} color="var(--color-text)" /> : <Moon size={22} color="var(--color-text)" />}
        </button>

        <button className="icon-btn" title="Notificaciones" onClick={() => alert('Abriendo notificaciones...')}>
          <Bell size={22} color="var(--color-text)" />
        </button>

        <div style={{ position: 'relative' }}>
          <button className="icon-btn" onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}>
            <User size={22} color="var(--color-accent)" />
          </button>

          {isUserMenuOpen && (
            <div className="user-menu">
              <button><Settings size={16} /> Configuración</button>
              <button><HelpCircle size={16} /> Ayuda</button>
              <button className="logout" onClick={handleLogout}>
                <LogOut size={16} /> Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
