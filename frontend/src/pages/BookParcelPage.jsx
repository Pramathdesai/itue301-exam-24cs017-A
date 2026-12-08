import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loading from '../components/Loading';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.getHubs().then((data) => setHubs(data.hubs)).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const weight = Number(weightKg);
  const estimatedCharge = weightKg
    ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const data = await api.bookParcel(token, {
        originHubId, destinationCity, weightKg: weight, serviceType
      });
      setSuccess(`Booking confirmed. Tracking ID: ${data.parcel.trackingId}`);
      setDestinationCity('');
      setWeightKg('');
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading message="Loading hubs..." />;

  return (
    <main className="page">
      <header className="page-header"><div><span>New shipment</span><h1>Book a Parcel</h1></div></header>
      <div className="booking-layout">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}
          {success && <div className="form-success">{success}</div>}
          <label>Origin hub
            <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} - {hub.city}{hub.isOperational ? '' : ' (Inactive)'}
                </option>
              ))}
            </select>
          </label>
          <label>Destination city
            <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
          </label>
          <label>Weight (kg)
            <input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
          </label>
          <fieldset>
            <legend>Service type</legend>
            <div className="service-options">
              <label><input type="radio" name="service" value="standard" checked={serviceType === 'standard'} onChange={(e) => setServiceType(e.target.value)} /> Standard</label>
              <label><input type="radio" name="service" value="express" checked={serviceType === 'express'} onChange={(e) => setServiceType(e.target.value)} /> Express</label>
            </div>
          </fieldset>
          <button className="button primary" disabled={submitting}>{submitting ? 'Booking...' : 'Book Parcel'}</button>
        </form>
        <aside className="charge-card">
          <span>Estimated charge</span>
          <strong>₹{estimatedCharge}</strong>
          <p>Final charge is calculated by the server.</p>
        </aside>
      </div>
    </main>
  );
}
