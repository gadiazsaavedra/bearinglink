import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './components/layouts/MainLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BearingsList from './pages/BearingsList';
import BearingDetail from './pages/BearingDetail';
import BearingForm from './pages/BearingForm';
import MovementsList from './pages/MovementsList';
import ImportData from './pages/ImportData';
import CentralStock from './pages/CentralStock';
import ScanMovement from './pages/ScanMovement';
import NotFound from './pages/NotFound';

// Protected route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Cargando...</Box>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="bearings" element={<BearingsList />} />
        <Route path="bearings/:id" element={<BearingDetail />} />
        <Route path="bearings/edit/:id" element={<BearingForm />} />
        <Route path="bearings/new" element={<BearingForm />} />
        <Route path="movements" element={<MovementsList />} />
        <Route path="scan" element={<ScanMovement />} />
        <Route path="import" element={<ImportData />} />
        <Route path="central" element={<CentralStock />} />
      </Route>
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;