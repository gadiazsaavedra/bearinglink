import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import BarcodeScanner from '../components/BrowserDetectScanner';
import MenuItem from '@mui/material/MenuItem';
import api from '../services/api';

const BearingsList = () => {
  const [bearings, setBearings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    const saved = localStorage.getItem('bearings-rows-per-page');
    return saved ? parseInt(saved) : 25;
  });
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    brand: '',
    category: '',
    stockStatus: ''
  });
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sortBy, setSortBy] = useState('code');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBearings();
  }, [page, rowsPerPage, searchTerm, filters, sortBy, sortOrder]);
  
  useEffect(() => {
    // Fetch filter options
    const fetchFilterOptions = async () => {
      try {
        const response = await api.get('/bearings', {
          params: { limit: 1 }
        });
        
        if (response.data.filters) {
          setBrands(response.data.filters.brands || []);
          setCategories(response.data.filters.categories || []);
        }
      } catch (err) {
        console.error('Error fetching filter options:', err);
      }
    };
    
    fetchFilterOptions();
  }, []);

  const fetchBearings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bearings', {
        params: {
          page: page + 1,
          limit: rowsPerPage,
          search: searchTerm,
          brand: filters.brand,
          category: filters.category,
          stockStatus: filters.stockStatus,
          sortBy,
          sortOrder
        },
      });

      setBearings(response.data.bearings);
      setTotalItems(response.data.total);
      setError(null);
    } catch (err) {
      console.error('Error fetching bearings:', err);
      setError('Error al cargar los rodamientos');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    const newValue = parseInt(event.target.value, 10);
    setRowsPerPage(newValue);
    localStorage.setItem('bearings-rows-per-page', newValue.toString());
    setPage(0);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
  };
  
  const handleBarcodeScan = (scannedCode) => {
    setSearchTerm(scannedCode);
    setPage(0);
  };
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPage(0);
  };
  
  const handleSortChange = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };
  
  const handleResetFilters = () => {
    setFilters({
      brand: '',
      category: '',
      stockStatus: ''
    });
    setSortBy('code');
    setSortOrder('asc');
    setSearchTerm('');
    setPage(0);
  };

  const handleViewBearing = (id) => {
    navigate(`/bearings/${id}`);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Rodamientos</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => navigate('/bearings/new')}
        >
          Nuevo Rodamiento
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box component="form" onSubmit={handleSearch} sx={{ mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Buscar"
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
            <Grid item xs={12} sm={6} md={2}>
              <BarcodeScanner 
                onScan={handleBarcodeScan} 
                buttonText="Escanear" 
                dialogTitle="Escanear código de rodamiento"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Button
                variant="outlined"
                onClick={() => setShowFilters(!showFilters)}
                startIcon={showFilters ? <FilterListOffIcon /> : <FilterListIcon />}
              >
                {showFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
              </Button>
            </Grid>
          </Grid>
          
          {showFilters && (
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    fullWidth
                    label="Marca"
                    name="brand"
                    value={filters.brand}
                    onChange={handleFilterChange}
                    variant="outlined"
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {brands.map((brand) => (
                      <MenuItem key={brand} value={brand}>
                        {brand || 'Sin marca'}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    fullWidth
                    label="Categoría"
                    name="category"
                    value={filters.category}
                    onChange={handleFilterChange}
                    variant="outlined"
                  >
                    <MenuItem value="">Todas</MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category || 'Sin categoría'}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    fullWidth
                    label="Estado de Stock"
                    name="stockStatus"
                    value={filters.stockStatus}
                    onChange={handleFilterChange}
                    variant="outlined"
                  >
                    <MenuItem value="">Todos</MenuItem>
                    <MenuItem value="inStock">En Stock</MenuItem>
                    <MenuItem value="outOfStock">Sin Stock</MenuItem>
                    <MenuItem value="lowStock">Stock Bajo</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    select
                    fullWidth
                    label="Ordenar por"
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    variant="outlined"
                  >
                    <MenuItem value="code">Código</MenuItem>
                    <MenuItem value="description">Descripción</MenuItem>
                    <MenuItem value="brand">Marca</MenuItem>
                    <MenuItem value="stock">Stock</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12}>
                  <Button
                    variant="text"
                    onClick={handleResetFilters}
                    startIcon={<RestartAltIcon />}
                  >
                    Restablecer Filtros
                  </Button>
                </Grid>
              </Grid>
            </Box>
          )}
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Artículo</TableCell>
                    <TableCell>Marca</TableCell>
                    <TableCell>Fam.</TableCell>
                    <TableCell>P.Lista</TableCell>
                    <TableCell>P.Cpa.</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell>Acciones</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bearings.length > 0 ? (
                    bearings.map((bearing) => (
                      <TableRow key={bearing._id}>
                        <TableCell>{bearing.articulo || bearing.code}</TableCell>
                        <TableCell>{bearing.marca || bearing.brand}</TableCell>
                        <TableCell>{bearing.familia || bearing.category}</TableCell>
                        <TableCell>${bearing.precioLista ? bearing.precioLista.toFixed(2) : (bearing.price ? bearing.price.toFixed(2) : '0.00')}</TableCell>
                        <TableCell>${bearing.precioCpa ? bearing.precioCpa.toFixed(2) : '0.00'}</TableCell>
                        <TableCell>
                          {bearing.stock <= bearing.minStock ? (
                            <Chip
                              label={bearing.stock}
                              color="error"
                              size="small"
                            />
                          ) : (
                            bearing.stock
                          )}
                        </TableCell>
                        <TableCell>
                          <IconButton
                            color="primary"
                            onClick={() => handleViewBearing(bearing._id)}
                          >
                            <VisibilityIcon />
                          </IconButton>
                          <IconButton
                            color="secondary"
                            onClick={() => navigate(`/bearings/edit/${bearing._id}`)}
                          >
                            <EditIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        No se encontraron rodamientos
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 50, 100]}
              component="div"
              count={totalItems}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Rodamientos por página:"
              labelDisplayedRows={({ from, to, count }) =>
                `Mostrando ${from}-${to} de ${count} rodamientos`
              }
            />
          </>
        )}
      </Paper>
    </Container>
  );
};

export default BearingsList;