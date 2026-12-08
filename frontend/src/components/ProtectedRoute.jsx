import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ role, children }) {
  const { token, role: currentRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && role !== currentRole) {
    const destination = role === 'agent'
      ? '/my-parcels'
      : currentRole === 'agent' ? '/agent' : '/';
    return <Navigate to={destination} replace />;
  }
  return children;
}
