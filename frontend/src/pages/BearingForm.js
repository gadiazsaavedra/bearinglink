import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import api from '../services/api';

const BearingForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = id && id !== 'new';
  
  const [formData, setFormData] = useState({
    articulo: '',
    marca: '',
    familia: '',
    precioLista: 0,
    precioCpa: 0,
    stock: 0,
    minStock: 1,
    barcode: '',
    location: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      fetchBearing();
    } else {
      // Si estamos en modo de creación, no necesitamos cargar datos
      setLoading(false);
      setError(null);
    }
  }, [id]);

  const fetchBearing = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!id) {
        setLoading(false);
        return;
      }
      
      const response = await api.get(`/bearings/${id}`);
      setFormData(response.data);
    } catch (err) {
      setError('Error al cargar los datos del rodamiento');
      console.error('Error fetching bearing:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Convertir a mayúsculas si el campo es marca
    const processedValue = name === 'marca' 
      ? value.toUpperCase() 
      : value;
    
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'stock' || name === 'minStock' || name === 'price' || name === 'precioLista' || name === 'precioCpa'
        ? parseFloat(processedValue) 
        : processedValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);

    try {
      if (isEditMode) {
        await api.put(`/bearings/${id}`, formData);
        navigate('/bearings');
      } else {
        await api.post('/bearings', formData);
        navigate('/bearings');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Error al guardar el rodamiento';
      setSaveError(errorMessage);
      
      // Si hay un campo duplicado, enfocarlo
      const duplicateField = err.response?.data?.duplicateField;
      if (duplicateField && document.querySelector(`[name="${duplicateField}"]`)) {
        document.querySelector(`[name="${duplicateField}"]`).focus();
      }
      
      console.error('Error saving bearing:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/bearings')}
        >
          Volver a la lista
        </Button>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          {isEditMode ? 'Editar Rodamiento' : 'Nuevo Rodamiento'}
        </Typography>
        <Divider sx={{ mb: 3 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {saveError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {saveError}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                required
                fullWidth
                label="Artículo"
                name="articulo"
                value={formData.articulo}
                onChange={handleChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Marca"
                name="marca"
                value={formData.marca}
                onChange={handleChange}
                margin="normal"
                inputProps={{ style: { textTransform: 'uppercase' } }}
                helperText="Se convertirá automáticamente a mayúsculas"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Familia"
                name="familia"
                value={formData.familia}
                onChange={handleChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Precio Lista"
                name="precioLista"
                type="number"
                value={formData.precioLista}
                onChange={handleChange}
                margin="normal"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Precio Compra"
                name="precioCpa"
                type="number"
                value={formData.precioCpa}
                onChange={handleChange}
                margin="normal"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Stock"
                name="stock"
                type="number"
                value={formData.stock}
                onChange={handleChange}
                margin="normal"
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Stock Mínimo"
                name="minStock"
                type="number"
                value={formData.minStock}
                onChange={handleChange}
                margin="normal"
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Código de Barras"
                name="barcode"
                value={formData.barcode}
                onChange={handleChange}
                margin="normal"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Ubicación"
                name="location"
                value={formData.location}
                onChange={handleChange}
                margin="normal"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              startIcon={<SaveIcon />}
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default BearingForm;