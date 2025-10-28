import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';
import UsuariosTable from '../components/UsuariosTable';
import LibrosTable from '../components/LibrosTable';

const Inicio = () => {
  const [seccionActiva, setSeccionActiva] = useState('inicio');

  return (
    <div className="main-layout"> 
 
      <aside className="sidebar-fixed">
        <Sidebar setSeccionActiva={setSeccionActiva} />
      </aside>
      <div className="content-wrapper">
        <Navbar /> 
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