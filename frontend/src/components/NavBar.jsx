import { NavLink, useNavigate } from 'react-router-dom';
import { Package, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const navigate = useNavigate();
  if (!customer) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <NavLink className="brand" to={role === 'agent' ? '/agent' : '/my-parcels'}><Package size={22} /> SwiftParcel</NavLink>
      <div className="nav-links">
        {role === 'customer' && (
          <>
            <NavLink to="/book"><LayoutDashboard size={17} /> Book Parcel</NavLink>
            <NavLink to="/my-parcels">My Parcels</NavLink>
          </>
        )}
        {role === 'agent' && <NavLink to="/agent">Agent Panel</NavLink>}
      </div>
      <div className="nav-user">
        <span>{customer.name}</span>
        <button className="logout-button" onClick={handleLogout}><LogOut size={16} /> Logout</button>
      </div>
    </nav>
  );
}
