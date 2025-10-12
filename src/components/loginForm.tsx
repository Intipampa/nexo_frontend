import { useState } from 'react';
import API from '../api/api';
import { useNavigate, Link } from 'react-router-dom';

const LoginForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    correo: '',
    password: '',
  });
  const [mensaje, setMensaje] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await API.post('/auth/login', form);
     
      setMensaje(res.data.mensaje);

     
      navigate('/inicio'); 
    } catch (err: any) {
      
      setMensaje(err.response?.data?.error || 'Error al iniciar sesión. Verifique credenciales.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-sm bg-white p-8 rounded-xl shadow-2xl">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-6 text-center">
          Iniciar Sesión
        </h2>
        
        {mensaje && (
          <p className={`mb-4 p-3 rounded-lg text-sm font-medium ${
            mensaje.includes('Error') || mensaje.includes('Verifique') 
              ? 'bg-red-100 text-red-700' 
              : 'bg-green-100 text-green-700'
          }`}>
            {mensaje}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="correo"
            type="email"
            placeholder="Correo Electrónico"
            onChange={handleChange}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña"
            onChange={handleChange}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
          />
          <button 
            type="submit"
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 shadow-md"
          >
            Entrar
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          ¿No tienes cuenta? 
          <Link to="/registro" className="text-blue-600 font-medium hover:text-blue-500 ml-1">
            Crear cuenta
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
