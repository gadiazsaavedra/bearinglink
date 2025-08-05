import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Chip,
  Alert,
} from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import api from '../services/api';

const CentralStockInfo = ({ bearing, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSync = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.post(`/central/sync/${bearing._id}`);
      
      if (onUpdate) {
        onUpdate(response.data.bearing);
      }
    } catch (err) {
      console.error('Error al sincronizar con casa central:', err);
      setError(err.response?.data?.message || 'Error al sincronizar con casa central');
    } finally {
      setLoading(false);
    }
  };

  // Formatear fecha de manera simple
  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  return (
    <Box sx={{ mt: 2, p: 2, border: '1px solid #e0e0e0', borderRadius: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
        <WarehouseIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h6">Stock en Casa Central</Typography>
      </Box>
      
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box>
          {bearing.centralStock !== undefined ? (
            <Chip 
              label={`${bearing.centralStock} unidades`} 
              color={bearing.centralStock > 0 ? 'success' : 'error'} 
              variant="outlined" 
              size="medium"
            />
          ) : (
            <Typography variant="body2" color="text.secondary">
              No sincronizado
            </Typography>
          )}
          
          {bearing.lastSyncDate && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
              Última sincronización: {formatDate(bearing.lastSyncDate)}
            </Typography>
          )}
        </Box>
        
        <Button
          variant="outlined"
          startIcon={loading ? <CircularProgress size={20} /> : <SyncIcon />}
          onClick={handleSync}
          disabled={loading}
        >
          {loading ? 'Sincronizando...' : 'Sincronizar'}
        </Button>
      </Box>
      
      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default CentralStockInfo;