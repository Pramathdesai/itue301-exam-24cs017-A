const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export default function ParcelCard({
  trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <div className="tracking-label">Tracking ID</div>
          <h3>{trackingId}</h3>
        </div>
        <div className="badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className={`status-pill ${statusColors[status] || 'grey'}`}>{status}</span>
        </div>
      </div>
      <div className="parcel-details">
        <div><span>Destination</span><strong>{destinationCity}</strong></div>
        <div><span>Weight</span><strong>{weightKg} kg</strong></div>
        <div><span>Service</span><strong>{serviceType}</strong></div>
        <div><span>Charge</span><strong>₹{charge}</strong></div>
      </div>
      {status === 'booked' && (
        <button className="button danger" onClick={() => onCancel(trackingId)}>Cancel Parcel</button>
      )}
    </article>
  );
}
