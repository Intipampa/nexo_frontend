import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';
import UsuariosTable from '../components/UsuariosTable';
import LibrosTable from '../components/LibrosTable';

const Inicio = () => {
  const [seccionActiva, setSeccionActiva] = useState('inicio');

  return (
    // Usa la clase CSS 'main-layout' en lugar de Tailwind 'flex min-h-screen'
    <div className="main-layout"> 
      
      {/* Sidebar: Usa la clase 'sidebar-fixed' */}
      <aside className="sidebar-fixed">
        <Sidebar setSeccionActiva={setSeccionActiva} />
      </aside>

      {/* Contenedor del Contenido Principal: Usa 'content-wrapper' */}
      <div className="content-wrapper">
        
        {/* Navbar: Mantenemos las clases de Tailwind para estilos y posición (sticky) */}
        <header className="sticky top-0 bg-white shadow z-10">
          <Navbar />
        </header>

        {/* Contenido dinámico: Usa 'main-content' para flex y scroll */}
        <main className="main-content">
          {seccionActiva === 'inicio' && (
            <h2 className="text-2xl font-semibold text-gray-800">
              Bienvenido al Panel Principal
            </h2>
          )}
          {seccionActiva === 'usuarios' && <UsuariosTable />}
          {seccionActiva === 'libros' && <LibrosTable />}
        </main>
      </div>
    </div>
  );
};

export default Inicio;