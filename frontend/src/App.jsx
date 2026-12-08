import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Suspense fallback={<div className="loading">Loading agent tools...</div>}>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} />
          <Route path="/my-parcels" element={<ProtectedRoute role="customer"><MyParcelsPage /></ProtectedRoute>} />
          <Route path="/agent" element={<ProtectedRoute role="agent"><AgentPanel /></ProtectedRoute>} />
          <Route path="*" element={<main className="page"><h1>Page not found</h1><p>Use the navigation to return to SwiftParcel.</p></main>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
