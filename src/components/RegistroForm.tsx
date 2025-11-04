import { useState, useEffect } from 'react';
import API from '../api/api';
import { useNavigate } from 'react-router-dom';
import '../styles/RegistroForm.css';

const RegistroForm = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: '',
    apellidoPat: '',
    apellidoMat: '',
    correo: '',
    password: '',
    confirmarPassword: '',
    fechaNacimiento: '', // ✅ agregado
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

    // ✅ Validar fecha de nacimiento y calcular edad
    const today = new Date();
    const birthDate = new Date(form.fechaNacimiento);
    const edad = today.getFullYear() - birthDate.getFullYear();
    const mes = today.getMonth() - birthDate.getMonth();
    const edadFinal =
      mes < 0 || (mes === 0 && today.getDate() < birthDate.getDate())
        ? edad - 1
        : edad;

    if (edadFinal < 1 || edadFinal > 120 || isNaN(edadFinal)) {
      setMensaje('La edad ingresada no es válida.');
      return;
    }

    if (form.password !== form.confirmarPassword) {
      setMensaje('Las contraseñas no coinciden.');
      return;
    }

    try {
      const payload = {
        ...form,
        edad: edadFinal, // ✅ usamos la edad calculada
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
    <div className="registro-page">
      <div className="registro-overlay">
        <div className="registro-card">
          <h2 className="registro-title">Crear cuenta</h2>
          {mensaje && <p className="registro-message">{mensaje}</p>}

          <form onSubmit={handleSubmit} className="registro-form">
            <div className="form-group">
              <label htmlFor="nombre" className="registro-label">Nombre</label>
              <input id="nombre" name="nombre" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="apellidoPat" className="registro-label">Apellido Paterno</label>
              <input id="apellidoPat" name="apellidoPat" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="apellidoMat" className="registro-label">Apellido Materno</label>
              <input id="apellidoMat" name="apellidoMat" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="correo" className="registro-label">Correo electrónico</label>
              <input id="correo" name="correo" type="email" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="registro-label">Contraseña</label>
              <input id="password" name="password" type="password" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="confirmarPassword" className="registro-label">Confirmar contraseña</label>
              <input id="confirmarPassword" name="confirmarPassword" type="password" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="fechaNacimiento" className="registro-label">Fecha de Nacimiento</label>
              <input
                id="fechaNacimiento"
                name="fechaNacimiento"
                type="date"
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="ci" className="registro-label">Cédula de Identidad</label>
              <input id="ci" name="ci" onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label htmlFor="paisId" className="registro-label">País</label>
              <select id="paisId" name="paisId" onChange={handleChange} required>
                <option value="">Seleccione un país</option>
                {paises.map((pais) => (
                  <option key={pais.id} value={pais.id}>{pais.nombre}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sexoId" className="registro-label">Sexo</label>
              <select id="sexoId" name="sexoId" onChange={handleChange} required>
                <option value="">Seleccione un sexo</option>
                {sexos.map((sexo) => (
                  <option key={sexo.id} value={sexo.id}>{sexo.nombre}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="registro-button">Registrarse</button>
          </form>

          <p className="registro-footer">
            ¿Ya tienes cuenta?
            <span className="registro-link" onClick={() => navigate('/login')}>
              Inicia sesión
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegistroForm;
