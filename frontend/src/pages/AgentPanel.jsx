import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Loading from '../components/Loading';

const nextStatus = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered'
};

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    api.getAllParcels(token)
      .then((data) => setParcels(data.parcels))
      .catch((error) => {
        if (error.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setFeedback(error.message);
      })
      .finally(() => setLoading(false));
  }, [token, logout, navigate]);

  const updateStatus = async (parcel) => {
    const status = nextStatus[parcel.status];
    if (!status) return;
    try {
      const data = await api.updateParcelStatus(token, parcel._id, status);
      setParcels((current) => current.map((item) => item._id === parcel._id
        ? { ...item, ...data.parcel, customerId: item.customerId }
        : item));
      setFeedback(`Parcel moved to ${status}.`);
    } catch (error) {
      if (error.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setFeedback(error.message);
    }
  };

  if (loading) return <Loading message="Loading agent tools..." />;

  return (
    <main className="page">
      <header className="page-header"><div><span>Operations</span><h1>Agent Panel</h1></div></header>
      {feedback && <div className="form-success">{feedback}</div>}
      <div className="agent-table-wrap">
        <table className="agent-table">
          <thead><tr><th>Tracking</th><th>Customer</th><th>Destination</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {parcels.map((parcel) => (
              <tr key={parcel._id}>
                <td>{parcel.trackingId}</td>
                <td>{parcel.customerId?.name || 'Customer'}</td>
                <td>{parcel.destinationCity}</td>
                <td><span className="status-pill blue">{parcel.status}</span></td>
                <td>
                  {nextStatus[parcel.status]
                    ? <button className="button small" onClick={() => updateStatus(parcel)}>Move to {nextStatus[parcel.status]}</button>
                    : <span>Complete</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
