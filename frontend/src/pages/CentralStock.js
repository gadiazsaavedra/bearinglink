import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  InputAdornment,
  IconButton,
  Card,
  CardContent,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import api from '../services/api';

const CentralStock = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [itemLoading, setItemLoading] = useState(false);
  const [itemError, setItemError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    try {
      setLoading(true);
      setError(null);
      setResults([]);
      setSelectedItem(null);

      console.log('Buscando código:', searchTerm);

      const response = await api.get('/central/search', {
        params: { code: searchTerm },
      });

      console.log('Respuesta de búsqueda:', response.data);
      
      // Transformar los datos para separar marca y familia de la descripción
      const formattedResults = Array.isArray(response.data) ? response.data.map(item => {
        // Separar la descripción en marca y familia si es posible
        const descripcionParts = (item.descripcion || '').split(' ');
        const marca = descripcionParts[0] || '';
        const familia = descripcionParts.slice(1).join(' ') || '';
        
        return {
          ...item,
          prefijo: '',
          numero: item.codigo || '',
          sufijo: '',
          marca: marca,
          familia: familia
        };
      }) : [];
      
      console.log('Resultados formateados:', formattedResults);
      setResults(formattedResults);
    } catch (err) {
      console.error('Error searching central stock:', err);
      console.error('Detalles del error:', err.response?.data);
      setError(
        err.response?.data?.message ||
          'Error al buscar en el stock de casa central'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStock = async (code) => {
    try {
      setItemLoading(true);
      setItemError(null);
      setSelectedItem(null);
      
      // En lugar de hacer otra llamada API, usamos el item seleccionado de los resultados
      const item = results.find(item => (item.codigo === code || item.numero === code));
      
      if (item) {
        // Formatear el item para mostrarlo en el detalle
        const formattedItem = {
          code: item.codigo || item.numero || '',
          description: `${item.marca || ''} ${item.familia || ''}`.trim(),
          price: parseFloat(item.precio) || 0,
          stock: item.stock || item.transito || '0'
        };
        setSelectedItem(formattedItem);
      } else {
        setItemError('No se encontró información del producto');
      }
    } catch (err) {
      console.error('Error checking central stock:', err);
      setItemError(
        err.response?.data?.message ||
          'Error al consultar el stock en casa central'
      );
    } finally {
      setItemLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Consulta de Stock en Casa Central
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box component="form" onSubmit={handleSearch}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={8} md={6}>
              <TextField
                fullWidth
                label="Buscar por código o descripción"
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton type="submit" edge="end">
                        <SearchIcon />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading || !searchTerm.trim()}
                startIcon={<CloudSyncIcon />}
              >
                {loading ? 'Buscando...' : 'Buscar'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          {results.length > 0 && !loading && (
            <Paper sx={{ p: 2, overflowX: 'auto' }}>
              <Typography variant="h6" gutterBottom>
                Resultados de la búsqueda
              </Typography>
              <TableContainer sx={{ width: '100%' }}>
                <Table stickyHeader size="small" style={{ tableLayout: 'auto' }}>
                  <TableHead>
                    <TableRow>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Prefijo</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Número</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Sufijo</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Marca</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Familia</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Precio</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Tránsito</TableCell>
                      <TableCell style={{ whiteSpace: 'nowrap' }}>Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{item.prefijo || ''}</TableCell>
                        <TableCell>{item.numero || item.codigo || ''}</TableCell>
                        <TableCell>{item.sufijo || ''}</TableCell>
                        <TableCell>{item.marca || ''}</TableCell>
                        <TableCell>{item.familia || ''}</TableCell>
                        <TableCell>{item.precio || ''}</TableCell>
                        <TableCell>{item.stock || item.transito || ''}</TableCell>
                        <TableCell>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleCheckStock(item.codigo || item.numero)}
                          >
                            Ver Stock
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {results.length === 0 && searchTerm && !loading && !error && (
            <Alert severity="info">
              No se encontraron resultados para la búsqueda.
            </Alert>
          )}
        </Grid>

        <Grid item xs={12}>
          {itemLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          )}

          {itemError && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {itemError}
            </Alert>
          )}

          {selectedItem && !itemLoading && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Detalle del Producto
                </Typography>
                <Typography variant="subtitle1">{selectedItem.code}</Typography>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  {selectedItem.description}
                </Typography>

                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Stock en Casa Central
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {selectedItem.stock}
                  </Typography>
                </Box>

                {selectedItem.price && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Precio
                    </Typography>
                    <Typography variant="body1">
                      ${selectedItem.price.toFixed(2)}
                    </Typography>
                  </Box>
                )}

                {selectedItem.location && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                      Ubicación
                    </Typography>
                    <Typography variant="body1">
                      {selectedItem.location}
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default CentralStock;