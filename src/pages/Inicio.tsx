import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useState } from 'react';
import UsuariosTable from '../components/UsuariosTable';

const Inicio = () => {
  const [seccionActiva, setSeccionActiva] = useState('inicio');

  return (
    <div className="h-screen flex bg-gray-100">
      
      <div className="flex flex-col flex-1 ml-64">
        
        <header className="sticky top-0 z-20">
          <Navbar />
        </header>
        
        <aside className="w-64 fixed top-0 left-0 h-full z-10">
          <Sidebar setSeccionActiva={setSeccionActiva} />
        </aside>
        
        <main className="flex-1 p-6 overflow-y-auto">
          {seccionActiva === 'inicio' && <h2>Bienvenido al Panel Principal</h2>}
          {seccionActiva === 'usuarios' && <UsuariosTable />}
        </main>
      </div>
    </div>
  );
};

export default Inicio;
