const Navbar = () => {
  return (
    <nav className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-md">
      <h1 className="text-xl font-bold">📚 Biblioteca Nexo</h1>
      <button
        className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-gray-200 transition"
        onClick={() => alert('Cerrar sesión')}
      >
        Cerrar sesión
      </button>
    </nav>
  );
};

export default Navbar;
