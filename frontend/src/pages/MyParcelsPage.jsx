import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import ParcelCard from '../components/ParcelCard';
import Loading from '../components/Loading';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.getMyParcels(token)
      .then((data) => setParcels(data.parcels))
      .catch((requestError) => {
        if (requestError.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    setFeedback('');
    try {
      const data = await api.cancelParcel(token, parcel._id);
      setParcels((current) => current.map((item) => item._id === parcel._id ? data.parcel : item));
      setFeedback('Parcel cancelled successfully.');
    } catch (requestError) {
      if (requestError.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(requestError.message);
    }
  };

  const filteredParcels = filter === 'all'
    ? parcels
    : parcels.filter((parcel) => parcel.status === filter);

  if (loading) return <Loading message="Loading your parcels..." />;

  return (
    <main className="page">
      <header className="page-header">
        <div><span>Shipment dashboard</span><h1>My Parcels</h1></div>
        <label className="filter-label">Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>
      </header>
      {error && <div className="form-error">{error}</div>}
      {feedback && <div className="form-success">{feedback}</div>}
      {filteredParcels.length === 0 ? (
        <div className="empty-state">No parcels match this filter.</div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}
