require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');
const { initScheduledJobs } = require('./services/cronService');
const bearingRoutes = require('./routes/bearingRoutes');
const importRoutes = require('./routes/importRoutes');
const centralRoutes = require('./routes/centralRoutes');
const authRoutes = require('./routes/authRoutes');
const movementRoutes = require('./routes/movementRoutes');
const syncRoutes = require('./routes/syncRoutes');
const alertRoutes = require('./routes/alertRoutes');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
const corsOptions = {
  origin: process.env.CORS_ORIGIN || true, // Usa la variable de entorno o permite cualquier origen
  credentials: false // Cambiado a false para evitar problemas con diferentes dominios
};
app.use(cors(corsOptions));
app.use(express.json());

// Logging middleware para depuración
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/bearings', bearingRoutes);
app.use('/api/import', importRoutes);
app.use('/api/central', centralRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/movements', movementRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/alerts', alertRoutes);

// Serve uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'data/uploads')));

// Serve static files from the React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/build')));
  
  // Handle React routing, return all requests to React app
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(__dirname, '../../frontend/build', 'index.html'));
    }
  });
}

// Base route
app.get('/', (req, res) => {
  res.send('BearingLink API is running');
});

// Connect to MongoDB and start server
connectDB().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Server accessible at http://0.0.0.0:${PORT}`);
    
    // Iniciar tareas programadas si estamos en producción
    if (process.env.NODE_ENV === 'production') {
      initScheduledJobs();
      console.log('Tareas programadas iniciadas');
    } else {
      console.log('Tareas programadas no iniciadas (entorno de desarrollo)');
    }
  });
});