export default function Loading({ message = 'Loading...' }) {
  return <div className="loading"><span className="spinner" />{message}</div>;
}
