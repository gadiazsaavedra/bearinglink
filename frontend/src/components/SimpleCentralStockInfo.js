import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import api from '../services/api';

const SimpleCentralStockInfo = ({ bearing, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleSync = async () => {
    try {
      setLoading(true);
      setError(null);
      setResult(null);
      
      console.log('Sincronizando con casa central...');
      console.log('ID del rodamiento:', bearing._id);
      
      const response = await api.post(`/central/sync/${bearing._id}`);
      console.log('Respuesta:', response.data);
      
      setResult(response.data);
      
      if (onUpdate && response.data.bearing) {
        onUpdate(response.data.bearing);
      }
    } catch (err) {
      console.error('Error al sincronizar con casa central:', err);
      setError(err.response?.data?.message || 'Error al sincronizar con casa central');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ mt: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
      <Typography variant="h6" gutterBottom>
        Stock en Casa Central (Simple)
      </Typography>
      
      <Button
        variant="contained"
        color="primary"
        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SyncIcon />}
        onClick={handleSync}
        disabled={loading}
        fullWidth
        sx={{ mb: 2 }}
      >
        {loading ? 'Sincronizando...' : 'Sincronizar con Casa Central'}
      </Button>
      
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
      
      {result && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle1">
            Resultado de la sincronización:
          </Typography>
          <Typography variant="body2">
            Mensaje: {result.message}
          </Typography>
          {result.centralProduct && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="body2">
                Código: {result.centralProduct.codigo}
              </Typography>
              <Typography variant="body2">
                Descripción: {result.centralProduct.descripcion}
              </Typography>
              <Typography variant="body2">
                Stock: {result.centralProduct.stock}
              </Typography>
              <Typography variant="body2">
                Precio: {result.centralProduct.precio}
              </Typography>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default SimpleCentralStockInfo;