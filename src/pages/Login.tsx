import { Link } from 'react-router-dom';
import LoginForm from '../components/LoginForm.tsx';

const Login = () => {
  return (
    <div>
      <LoginForm />
      <Link to="/inicio">ir a inicio</Link>
    </div>
  );
};

export default Login;

