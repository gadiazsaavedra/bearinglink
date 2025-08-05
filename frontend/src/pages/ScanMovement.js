import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  TextField,
  Grid,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
} from '@mui/material';
import BarcodeScanner from '../components/BrowserDetectScanner';
import api from '../services/api';

const ScanMovement = () => {
  const [scannedCode, setScannedCode] = useState('');
  const [bearing, setBearing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [movementType, setMovementType] = useState('OUT'); // Default to OUT for mobile usage

  const handleBarcodeScan = async (code) => {
    setScannedCode(code);
    setError(null);
    setSuccess(false);
    setBearing(null);
    
    try {
      setLoading(true);
      // Buscar el rodamiento por código de barras
      const response = await api.get('/bearings', {
        params: { search: code, barcodeScan: true }
      });
      
      if (response.data.bearings && response.data.bearings.length > 0) {
        setBearing(response.data.bearings[0]);
      } else {
        setError('No se encontró ningún rodamiento con ese código de barras');
      }
    } catch (err) {
      console.error('Error searching bearing:', err);
      setError('Error al buscar el rodamiento');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterMovement = async () => {
    if (!bearing) return;
    
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);
      
      await api.post('/bearings/movement', {
        bearingId: bearing._id,
        type: movementType,
        quantity: parseInt(quantity),
        notes,
      });
      
      // Actualizar el bearing después del movimiento
      const response = await api.get(`/bearings/${bearing._id}`);
      setBearing(response.data);
      
      setSuccess(true);
      setQuantity(1);
      setNotes('');
    } catch (err) {
      console.error('Error registering movement:', err);
      setError(err.response?.data?.message || 'Error al registrar el movimiento');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setScannedCode('');
    setBearing(null);
    setError(null);
    setSuccess(false);
    setQuantity(1);
    setNotes('');
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom align="center">
        Registrar Movimiento
      </Typography>
      
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
          <Typography variant="body1" gutterBottom>
            Escanea el código de barras del rodamiento
          </Typography>
          
          <BarcodeScanner 
            onScan={handleBarcodeScan}
            buttonText="Escanear Código"
            dialogTitle="Escanear código de barras del rodamiento"
          />
          
          {scannedCode && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Código escaneado: {scannedCode}
            </Typography>
          )}
        </Box>
        
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
            <CircularProgress />
          </Box>
        )}
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Movimiento registrado correctamente
          </Alert>
        )}
        
        {bearing && (
          <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {bearing.articulo || bearing.code}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                {bearing.marca || bearing.brand} {bearing.familia || bearing.category}
              </Typography>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Typography variant="body2">
                  Stock actual: <strong>{bearing.stock}</strong>
                </Typography>
                <Typography variant="body2">
                  Precio: <strong>${bearing.precioLista?.toFixed(2) || bearing.price?.toFixed(2) || '0.00'}</strong>
                </Typography>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Tipo de Movimiento</InputLabel>
                    <Select
                      value={movementType}
                      onChange={(e) => setMovementType(e.target.value)}
                      label="Tipo de Movimiento"
                    >
                      <MenuItem value="IN">Entrada</MenuItem>
                      <MenuItem value="OUT">Salida</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Cantidad"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    inputProps={{ 
                      min: 1, 
                      max: movementType === 'OUT' ? bearing.stock : 9999 
                    }}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Notas"
                    multiline
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </Grid>
              </Grid>
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                <Button 
                  variant="outlined" 
                  onClick={handleReset}
                >
                  Cancelar
                </Button>
                <Button 
                  variant="contained" 
                  color={movementType === 'IN' ? 'primary' : 'secondary'}
                  onClick={handleRegisterMovement}
                  disabled={loading || (movementType === 'OUT' && bearing.stock <= 0)}
                >
                  {loading ? 'Procesando...' : 'Registrar'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        )}
      </Paper>
    </Container>
  );
};

export default ScanMovement;