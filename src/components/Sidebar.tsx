import { useState } from "react";
import { Book, Users, Home, ClipboardList, Package, DollarSign, PenSquare } from "lucide-react";
import '../styles/layout.css';

interface SidebarProps {
  setSeccionActiva: (seccion: string) => void;
}

const navItems = [
  { name: "Inicio", key: "inicio", icon: Home },
  { name: "Usuarios", key: "usuarios", icon: Users },
  { name: "Libros", key: "libros", icon: Book },
  { name: "Préstamos", key: "prestamos", icon: ClipboardList },
  { name: "Ejemplares", key: "ejemplares", icon: Package },
  { name: "Autores", key: "autores", icon: PenSquare },
  { name: "Deudas/Multas", key: "deudas", icon: DollarSign },
];

export default function Sidebar({ setSeccionActiva }: SidebarProps) {
  const [activo, setActivo] = useState("inicio");

  const manejarClick = (seccion: string) => {
    setActivo(seccion);
    setSeccionActiva(seccion);
  };

  return (
    <div className="sidebar-fixed">
      <div className="logo-section">
        <Book size={28} color="var(--color-accent)" />
        <h1>Nexo</h1>
      </div>

      <nav>
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => manejarClick(item.key)}
            className={activo === item.key ? "active" : ""}
          >
            <item.icon size={20} />
            {item.name}
          </button>
        ))}
      </nav>

      <footer>
        <p>Nexo V1.0</p>
        <p>© 2025</p>
      </footer>
    </div>
  );
}
