require('dotenv').config();
const mongoose = require('mongoose');
const Bearing = require('../models/Bearing');

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB Connected:', mongoose.connection.host))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Función para migrar los datos
const migrateData = async () => {
  try {
    console.log('Iniciando migración de datos...');
    
    // Obtener todos los rodamientos
    const bearings = await Bearing.find({});
    console.log(`Encontrados ${bearings.length} rodamientos para migrar`);
    
    let updated = 0;
    
    // Actualizar cada rodamiento
    for (const bearing of bearings) {
      // Solo actualizar si los nuevos campos no están definidos
      if (!bearing.articulo || !bearing.marca || !bearing.familia) {
        bearing.articulo = bearing.code || '';
        bearing.marca = bearing.brand || '';
        bearing.familia = bearing.category || '';
        bearing.precioLista = bearing.price || 0;
        bearing.precioCpa = 0; // Valor por defecto
        
        await bearing.save();
        updated++;
      }
    }
    
    console.log(`Migración completada. ${updated} rodamientos actualizados.`);
    process.exit(0);
  } catch (error) {
    console.error('Error durante la migración:', error);
    process.exit(1);
  }
};

// Ejecutar la migración
migrateData();