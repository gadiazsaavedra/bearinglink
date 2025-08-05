import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Divider,
  TextField,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Menu,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import InventoryIcon from '@mui/icons-material/Inventory';
import DeleteIcon from '@mui/icons-material/Delete';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import api from '../services/api';
import SimpleCentralStockInfo from '../components/SimpleCentralStockInfo';
import BarcodeScanner from '../components/BrowserDetectScanner';

const BearingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bearing, setBearing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openMovementDialog, setOpenMovementDialog] = useState(false);
  const [movementType, setMovementType] = useState('IN');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [movementLoading, setMovementLoading] = useState(false);
  const [movementError, setMovementError] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    fetchBearingDetails();
  }, [id]);

  const fetchBearingDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/bearings/${id}`);
      setBearing(response.data);
    } catch (err) {
      console.error('Error fetching bearing details:', err);
      setError('Error al cargar los detalles del rodamiento');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenMovementDialog = (type) => {
    setMovementType(type);
    setQuantity(1);
    setNotes('');
    setMovementError(null);
    setOpenMovementDialog(true);
  };

  const handleCloseMovementDialog = () => {
    setOpenMovementDialog(false);
  };

  const handleRegisterMovement = async () => {
    try {
      setMovementLoading(true);
      setMovementError(null);

      await api.post('/bearings/movement', {
        bearingId: id,
        type: movementType,
        quantity: parseInt(quantity),
        notes,
      });

      handleCloseMovementDialog();
      fetchBearingDetails(); // Refresh bearing details
    } catch (err) {
      console.error('Error registering movement:', err);
      setMovementError(
        err.response?.data?.message || 'Error al registrar el movimiento'
      );
    } finally {
      setMovementLoading(false);
    }
  };
  
  const handleMenuOpen = (event) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };
  
  const handleOpenDeleteDialog = () => {
    handleMenuClose();
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };
  
  const handleDeleteBearing = async () => {
    try {
      setDeleteLoading(true);
      await api.delete(`/bearings/${id}`);
      navigate('/bearings');
    } catch (err) {
      console.error('Error deleting bearing:', err);
      setError('Error al eliminar el rodamiento');
    } finally {
      setDeleteLoading(false);
      handleCloseDeleteDialog();
    }
  };
  
  const handleOpenStatusDialog = () => {
    handleMenuClose();
    setNewStatus(bearing.estado || 'activo');
    setStatusDialogOpen(true);
  };

  const handleCloseStatusDialog = () => {
    setStatusDialogOpen(false);
  };

  const handleChangeStatus = async () => {
    try {
      await api.patch(`/bearings/${id}/status`, { estado: newStatus });
      fetchBearingDetails();
      handleCloseStatusDialog();
    } catch (err) {
      console.error('Error changing bearing status:', err);
      setError('Error al cambiar el estado del rodamiento');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/bearings')}
          sx={{ mt: 2 }}
        >
          Volver a la lista
        </Button>
      </Container>
    );
  }

  if (!bearing) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="warning">Rodamiento no encontrado</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/bearings')}
          sx={{ mt: 2 }}
        >
          Volver a la lista
        </Button>
      </Container>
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

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <InventoryIcon sx={{ mr: 2, fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h4">{bearing.articulo || bearing.code}</Typography>
                {bearing.estado === 'descontinuado' && (
                  <Chip 
                    label="Descontinuado" 
                    color="warning" 
                    size="small" 
                    sx={{ ml: 2 }}
                  />
                )}
                {bearing.estado === 'archivado' && (
                  <Chip 
                    label="Archivado" 
                    color="error" 
                    size="small" 
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>
              <div>
                <IconButton
                  aria-label="more"
                  aria-controls="bearing-menu"
                  aria-haspopup="true"
                  onClick={handleMenuOpen}
                >
                  <MoreVertIcon />
                </IconButton>
                <Menu
                  id="bearing-menu"
                  anchorEl={menuAnchorEl}
                  keepMounted
                  open={Boolean(menuAnchorEl)}
                  onClose={handleMenuClose}
                >
                  <MenuItem onClick={handleOpenStatusDialog}>Cambiar estado</MenuItem>
                  <MenuItem onClick={handleOpenDeleteDialog} sx={{ color: 'error.main' }}>
                    Eliminar rodamiento
                  </MenuItem>
                </Menu>
              </div>
            </Box>
            <Divider sx={{ my: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  Información General
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Marca
                    </Typography>
                    <Typography variant="body1">{bearing.marca || bearing.brand || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Familia
                    </Typography>
                    <Typography variant="body1">{bearing.familia || bearing.category || 'N/A'}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Código de Barras
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body1">{bearing.barcode || 'N/A'}</Typography>
                      <BarcodeScanner 
                        onScan={(code) => {
                          // Actualizar el código de barras del rodamiento
                          api.patch(`/bearings/${id}`, { barcode: code })
                            .then(() => fetchBearingDetails())
                            .catch(err => console.error('Error updating barcode:', err));
                        }}
                        buttonText="Escanear"
                        dialogTitle="Escanear código de barras"
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Ubicación
                    </Typography>
                    <Typography variant="body1">{bearing.location || 'N/A'}</Typography>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  Información de Stock
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Stock Actual
                    </Typography>
                    <Typography variant="h4">
                      {bearing.stock < bearing.minStock ? (
                        <Chip
                          label={bearing.stock}
                          color="error"
                          size="small"
                          sx={{ fontSize: '1.5rem', height: '2rem' }}
                        />
                      ) : (
                        bearing.stock
                      )}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Stock Mínimo
                    </Typography>
                    <Typography variant="body1">{bearing.minStock}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Precio Lista
                    </Typography>
                    <Typography variant="body1">
                      ${bearing.precioLista ? bearing.precioLista.toFixed(2) : (bearing.price ? bearing.price.toFixed(2) : '0.00')}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Precio Compra
                    </Typography>
                    <Typography variant="body1">
                      ${bearing.precioCpa ? bearing.precioCpa.toFixed(2) : '0.00'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Último Movimiento
                    </Typography>
                    <Typography variant="body1">
                      {bearing.lastMovement
                        ? new Date(bearing.lastMovement).toLocaleDateString()
                        : 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            
            {/* Información de stock en casa central */}
            <SimpleCentralStockInfo bearing={bearing} onUpdate={setBearing} />

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleOpenMovementDialog('IN')}
              >
                Registrar Entrada
              </Button>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => handleOpenMovementDialog('OUT')}
                disabled={bearing.stock <= 0}
              >
                Registrar Salida
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate(`/bearings/edit/${bearing._id}`)}
              >
                Editar
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Dialog for registering movements */}
      <Dialog open={openMovementDialog} onClose={handleCloseMovementDialog}>
        <DialogTitle>
          {movementType === 'IN' ? 'Registrar Entrada' : 'Registrar Salida'}
        </DialogTitle>
        <DialogContent>
          {movementError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {movementError}
            </Alert>
          )}
          <DialogContentText>
            {movementType === 'IN'
              ? 'Ingrese la cantidad de unidades que entran al stock.'
              : 'Ingrese la cantidad de unidades que salen del stock.'}
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            label="Cantidad"
            type="number"
            fullWidth
            variant="outlined"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            inputProps={{ min: 1, max: movementType === 'OUT' ? bearing.stock : 9999 }}
            sx={{ mt: 2 }}
          />
          <TextField
            margin="dense"
            label="Notas"
            type="text"
            fullWidth
            variant="outlined"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            multiline
            rows={2}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseMovementDialog}>Cancelar</Button>
          <Button
            onClick={handleRegisterMovement}
            variant="contained"
            color={movementType === 'IN' ? 'primary' : 'secondary'}
            disabled={movementLoading}
          >
            {movementLoading ? 'Procesando...' : 'Registrar'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Dialog for deleting bearing */}
      <Dialog
        open={openDeleteDialog}
        onClose={handleCloseDeleteDialog}
      >
        <DialogTitle>Eliminar Rodamiento</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Está seguro de que desea eliminar este rodamiento? Esta acción no se puede deshacer.
            El rodamiento será marcado como archivado y no aparecerá en las búsquedas normales.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Cancelar</Button>
          <Button 
            onClick={handleDeleteBearing} 
            color="error" 
            variant="contained"
            startIcon={<DeleteIcon />}
            disabled={deleteLoading}
          >
            {deleteLoading ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Dialog for changing status */}
      <Dialog
        open={statusDialogOpen}
        onClose={handleCloseStatusDialog}
      >
        <DialogTitle>Cambiar Estado del Rodamiento</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Seleccione el nuevo estado para este rodamiento:
          </DialogContentText>
          <FormControl fullWidth>
            <InputLabel>Estado</InputLabel>
            <Select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              label="Estado"
            >
              <MenuItem value="activo">Activo</MenuItem>
              <MenuItem value="descontinuado">Descontinuado</MenuItem>
              <MenuItem value="archivado">Archivado</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseStatusDialog}>Cancelar</Button>
          <Button 
            onClick={handleChangeStatus} 
            color="primary" 
            variant="contained"
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default BearingDetail;