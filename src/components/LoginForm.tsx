import { useState } from 'react';
import API from '../api/api';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/LoginForm.css';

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
    <div className="login-page">
      <div className="login-overlay">
        <div className="login-card">
          <h2 className="login-title">Iniciar Sesión</h2>

          {mensaje && <p className="login-message">{mensaje}</p>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="correo" className="login-label">Correo electrónico</label>
              <input
                id="correo"
                name="correo"
                type="email"
                placeholder="Ej: usuario@correo.com"
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="login-label">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Ingresa tu contraseña"
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="login-button">
              Entrar
            </button>
          </form>

          <p className="login-footer">
            ¿No tienes cuenta?
            <Link to="/registro" className="login-link">
              Crear cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
