import { Link, useNavigate } from 'react-router-dom';
import { clearToken } from '../utils/api.js';

export default function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand" aria-label="Go to dashboard home">
        Go Business
      </Link>
      <nav aria-label="Primary" className="navbar-nav">
        <Link to="/">Home</Link>
      </nav>
      <button type="button" className="btn btn-ghost" onClick={handleLogout}>
        Log out
      </button>
    </header>
  );
}
