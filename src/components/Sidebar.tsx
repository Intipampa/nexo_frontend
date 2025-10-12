interface SidebarProps {
  setSeccionActiva: (seccion: string) => void;
}

const Sidebar = ({ setSeccionActiva }: SidebarProps) => (
  <div className="w-64 bg-white border-r shadow-md p-4">
    <h2 className="text-lg font-semibold mb-4">Menú</h2>
    <ul className="space-y-2">
      <li>
        <button
          onClick={() => setSeccionActiva('usuarios')}
          className="text-gray-700 hover:text-blue-600"
        >
          Bandeja de Usuarios
        </button>
      </li>
      
    </ul>
  </div>
);

export default Sidebar;
