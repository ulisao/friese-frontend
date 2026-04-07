// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './styles/tokens.css';

// Receiver
import TrackingPage from './apps/receiver/pages/TrackingPage';
import DisputePage  from './apps/receiver/pages/DisputePage';

// Operator
import ActivatePage    from './apps/operator/pages/ActivatePage';
import OperatorHome    from './apps/operator/pages/OperatorHome';
import NewShipmentPage from './apps/operator/pages/NewShipmentPage';

// Admin
import AuthPage            from './apps/admin/pages/AuthPage';
import DashboardPage       from './apps/admin/pages/DashboardPage';
import DevicesPage         from './apps/admin/pages/DevicesPage';
import ShipmentDetailPage  from './apps/admin/pages/ShipmentDetailPage';
import RequireAuth         from './apps/admin/components/RequireAuth';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Portal receptor */}
        <Route path="/tracking/:code"         element={<TrackingPage />} />
        <Route path="/tracking/:code/dispute" element={<DisputePage />} />

        {/* App operario */}
        <Route path="/operator/activate"     element={<ActivatePage />} />
        <Route path="/operator"              element={<OperatorHome />} />
        <Route path="/operator/shipment/new" element={<NewShipmentPage />} />

        {/* Dashboard admin */}
        <Route path="/app/login"    element={<AuthPage />} />
        <Route path="/app/register" element={<AuthPage />} />
        <Route path="/app" element={
          <RequireAuth><DashboardPage /></RequireAuth>
        } />
        <Route path="/app/shipments/:id" element={
          <RequireAuth><ShipmentDetailPage /></RequireAuth>
        } />
        <Route path="/app/devices" element={
          <RequireAuth><DevicesPage /></RequireAuth>
        } />

        <Route path="*" element={<Navigate to="/app/login" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);