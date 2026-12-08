import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'login') {
        const data = await login(email, password);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
      } else {
        await api.register({ name, email, password, phone });
        await login(email, password);
        navigate('/my-parcels');
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-brand">
        <div className="brand-mark"><Package size={34} /></div>
        <h1>SwiftParcel</h1>
        <p>Courier booking and real-time shipment management.</p>
      </section>
      <section className="login-card">
        <h2>{mode === 'login' ? 'Welcome back' : 'Create customer account'}</h2>
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
              <label>Phone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
            </>
          )}
          <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {error && <div className="form-error">{error}</div>}
          <button className="button primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>
        <button className="text-button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New customer? Create an account' : 'Already registered? Login'}
        </button>
      </section>
    </main>
  );
}
