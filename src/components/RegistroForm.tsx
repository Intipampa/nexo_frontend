import { useState, useEffect } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import './RegistroForm.css';

const RegistroForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: '',
    apellidoPat: '',
    apellidoMat: '',
    correo: '',
    password: '',
    confirmarPassword: '',
    edad: '',
    ci: '',
    paisId: '',
    sexoId: '',
  });
  const [paises, setPaises] = useState<any[]>([]);
  const [sexos, setSexos] = useState<any[]>([]);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resPaises, resSexos] = await Promise.all([
          API.get('/paises'),
          API.get('/sexos'),
        ]);
        setPaises(resPaises.data);
        setSexos(resSexos.data);
      } catch {
        setMensaje('Error al cargar países o sexos.');
      }
    };
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmarPassword) {
      setMensaje('Las contraseñas no coinciden.');
      return;
    }

    try {
      const payload = {
        ...form,
        edad: parseInt(form.edad),
        paisId: parseInt(form.paisId),
        sexoId: parseInt(form.sexoId),
      };
      const res = await API.post('/auth/registro', payload);
      setMensaje(res.data.mensaje);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err: any) {
      setMensaje(err.response?.data?.error || 'Error al registrar usuario.');
    }
  };

  return (
    <div className="registro-container">
      <div className="registro-card">
        <h2>Crear cuenta</h2>
        {mensaje && <p className="registro-message">{mensaje}</p>}

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <input name="nombre" placeholder="Nombre" onChange={handleChange} required />
            <input name="apellidoPat" placeholder="Apellido Paterno" onChange={handleChange} required />
            <input name="apellidoMat" placeholder="Apellido Materno" onChange={handleChange} required />
            <input name="correo" type="email" placeholder="Correo" onChange={handleChange} required />
            <input name="password" type="password" placeholder="Contraseña" onChange={handleChange} required />
            <input name="confirmarPassword" type="password" placeholder="Confirmar Contraseña" onChange={handleChange} required />
            <input name="edad" type="number" placeholder="Edad" onChange={handleChange} required />
            <input name="ci" placeholder="Cédula de Identidad" onChange={handleChange} required />
          </div>

          <select name="paisId" onChange={handleChange} required>
            <option value="">Seleccione un país</option>
            {paises.map((pais) => (
              <option key={pais.id} value={pais.id}>{pais.nombre}</option>
            ))}
          </select>

          <select name="sexoId" onChange={handleChange} required>
            <option value="">Seleccione un sexo</option>
            {sexos.map((sexo) => (
              <option key={sexo.id} value={sexo.id}>{sexo.nombre}</option>
            ))}
          </select>

          <button type="submit">Registrarse</button>
        </form>

        <p className="registro-footer" onClick={() => navigate('/login')}>
          ¿Ya tienes cuenta? Iniciar sesión
        </p>
      </div>
    </div>
  );
};

export default RegistroForm;
