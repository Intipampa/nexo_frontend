import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';
import UsuariosTable from '../components/UsuariosTable';
import LibrosTable from '../components/LibrosTable';
import PrestamosTable from '../components/PrestamosTable';
import EjemplaresTable from '../components/EjemplaresTable';
import AutorTable from '../components/AutorTable';
import DeudasTable from '../components/DeudasTable';
import '../styles/layout.css';

const Inicio = () => {
  const [seccionActiva, setSeccionActiva] = useState('inicio');
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <div className="main-layout">
      {sidebarVisible && (
        <aside className={`sidebar-fixed ${!sidebarVisible ? 'sidebar-hidden' : ''}`}>
          <Sidebar setSeccionActiva={setSeccionActiva} />
        </aside>
      )}

      <div className="content-wrapper">
        <Navbar toggleSidebar={() => setSidebarVisible(!sidebarVisible)} />
        <main className="main-content">
          {seccionActiva === 'inicio' && <h2>Bienvenido al Panel Principal</h2>}
          {seccionActiva === 'usuarios' && <UsuariosTable />}
          {seccionActiva === 'libros' && <LibrosTable />}
          {seccionActiva === 'prestamos' && <PrestamosTable />}
          {seccionActiva === 'ejemplares' && <EjemplaresTable />}
          {seccionActiva === 'autores' && <AutorTable />}
          {seccionActiva === 'deudas' && <DeudasTable />}
        </main>
      </div>
    </div>
  );
};

export default Inicio;
