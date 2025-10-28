import { useState } from 'react';
import API from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import './LoginForm.css';

const LoginForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: '', password: '' });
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
      setMensaje(err.response?.data?.error || 'Error al iniciar sesión.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Iniciar Sesión</h2>

        {mensaje && <p className="login-message">{mensaje}</p>}

        <form onSubmit={handleSubmit}>
          <input
            name="correo"
            type="email"
            placeholder="Correo electrónico"
            onChange={handleChange}
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Contraseña"
            onChange={handleChange}
            required
          />
          <button type="submit">Entrar</button>
        </form>

        <p className="login-footer">
          ¿No tienes cuenta?
          <Link to="/registro"> Crear cuenta</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
