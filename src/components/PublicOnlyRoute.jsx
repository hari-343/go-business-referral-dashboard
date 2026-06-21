import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '../utils/api.js';

export default function PublicOnlyRoute() {
  const token = getToken();

  if (token) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
