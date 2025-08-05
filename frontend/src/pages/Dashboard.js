import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import WarningIcon from '@mui/icons-material/Warning';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import api from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalBearings: 0,
    lowStockItems: 0,
    movementsIn: 0,
    movementsOut: 0,
  });
  const [chartData, setChartData] = useState({
    movements: [],
    categories: [],
    topBearings: [],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Obtener estadísticas de rodamientos
        const bearingsResponse = await api.get('/bearings');
        const alertsResponse = await api.get('/movements/alerts/stock');
        const statsResponse = await api.get('/movements/stats/summary');
        const categoriesResponse = await api.get('/bearings', { params: { limit: 1 } });
        
        // Procesar datos
        const totalBearings = bearingsResponse.data.total || 0;
        const lowStockItems = alertsResponse.data.length || 0;
        
        // Procesar estadísticas de movimientos
        let movementsIn = 0;
        let movementsOut = 0;
        const movementsData = [];
        
        if (statsResponse.data.movementsByType) {
          statsResponse.data.movementsByType.forEach(item => {
            if (item._id === 'IN') {
              movementsIn = item.totalQuantity || 0;
              movementsData.push({ name: 'Entradas', value: item.totalQuantity || 0 });
            } else if (item._id === 'OUT') {
              movementsOut = item.totalQuantity || 0;
              movementsData.push({ name: 'Salidas', value: item.totalQuantity || 0 });
            }
          });
        }
        
        // Procesar datos de categorías
        const categoriesData = [];
        if (categoriesResponse.data.filters && categoriesResponse.data.filters.categories) {
          const categories = categoriesResponse.data.filters.categories;
          for (const category of categories) {
            if (category) {
              const count = await api.get(`/bearings`, { 
                params: { category, limit: 1 } 
              });
              categoriesData.push({
                name: category,
                count: count.data.total || 0
              });
            }
          }
        }
        
        // Procesar datos de top bearings
        const topBearingsData = statsResponse.data.topBearings || [];
        
        setStats({
          totalBearings,
          lowStockItems,
          movementsIn,
          movementsOut,
        });
        
        setChartData({
          movements: movementsData,
          categories: categoriesData,
          topBearings: topBearingsData.map(item => ({
            name: item.code,
            in: item.totalIn || 0,
            out: item.totalOut || 0
          }))
        });
        
      } catch (err) {
        setError('Error al cargar los datos del dashboard');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      
      <Grid container spacing={3}>
        {/* Total de Rodamientos */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: 'primary.light',
              color: 'white',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <InventoryIcon sx={{ mr: 1 }} />
              <Typography variant="h6" component="div">
                Total Rodamientos
              </Typography>
            </Box>
            <Typography variant="h3" component="div" sx={{ mt: 'auto' }}>
              {stats.totalBearings}
            </Typography>
          </Paper>
        </Grid>
        
        {/* Alertas de Stock */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: 'warning.light',
              color: 'white',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <WarningIcon sx={{ mr: 1 }} />
              <Typography variant="h6" component="div">
                Alertas de Stock
              </Typography>
            </Box>
            <Typography variant="h3" component="div" sx={{ mt: 'auto' }}>
              {stats.lowStockItems}
            </Typography>
          </Paper>
        </Grid>
        
        {/* Entradas */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: 'success.light',
              color: 'white',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <TrendingUpIcon sx={{ mr: 1 }} />
              <Typography variant="h6" component="div">
                Entradas (30 días)
              </Typography>
            </Box>
            <Typography variant="h3" component="div" sx={{ mt: 'auto' }}>
              {stats.movementsIn}
            </Typography>
          </Paper>
        </Grid>
        
        {/* Salidas */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
              bgcolor: 'error.light',
              color: 'white',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <TrendingDownIcon sx={{ mr: 1 }} />
              <Typography variant="h6" component="div">
                Salidas (30 días)
              </Typography>
            </Box>
            <Typography variant="h3" component="div" sx={{ mt: 'auto' }}>
              {stats.movementsOut}
            </Typography>
          </Paper>
        </Grid>
        
        {/* Gráfico de Movimientos */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 300 }}>
            <Typography variant="h6" gutterBottom>Movimientos de Stock</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={chartData.movements}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  <Cell key="cell-0" fill="#4caf50" />
                  <Cell key="cell-1" fill="#f44336" />
                </Pie>
                <Tooltip formatter={(value) => value} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        {/* Gráfico de Categorías */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 300 }}>
            <Typography variant="h6" gutterBottom>Rodamientos por Categoría</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={chartData.categories}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" name="Cantidad" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        {/* Gráfico de Top Rodamientos */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2, height: 350 }}>
            <Typography variant="h6" gutterBottom>Top Rodamientos con Más Movimientos</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart
                data={chartData.topBearings}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="in" stackId="a" fill="#4caf50" name="Entradas" />
                <Bar dataKey="out" stackId="a" fill="#f44336" name="Salidas" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        
        {/* Información del Sistema */}
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Información del Sistema" />
            <CardContent>
              <Typography variant="body1" paragraph>
                Bienvenido al sistema de gestión de stock de rodamientos BearingLink.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Utilice el menú lateral para navegar por las diferentes secciones del sistema.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;