const axios = require('axios');
const Bearing = require('../models/Bearing');
const SyncLog = require('../models/SyncLog');

// Función para sincronizar datos con casa central
const syncWithCentral = async () => {
  try {
    console.log('Iniciando sincronización con casa central...');
    
    // Registrar inicio de sincronización
    const syncLog = new SyncLog({
      status: 'in_progress',
      startTime: new Date(),
    });
    
    await syncLog.save();
    
    // Obtener todos los rodamientos locales
    const localBearings = await Bearing.find({}, { code: 1, stock: 1 });
    
    // Crear un mapa de códigos para búsqueda rápida
    const localBearingsMap = {};
    localBearings.forEach(bearing => {
      localBearingsMap[bearing.code] = bearing;
    });
    
    // Obtener datos de casa central
    const centralApiUrl = process.env.CENTRAL_API_URL;
    const response = await axios.get(`${centralApiUrl}/stock`);
    
    if (!response.data || !Array.isArray(response.data)) {
      throw new Error('Formato de respuesta inválido de casa central');
    }
    
    const centralData = response.data;
    
    // Estadísticas de sincronización
    const stats = {
      total: centralData.length,
      created: 0,
      updated: 0,
      errors: 0,
    };
    
    // Procesar cada item de casa central
    for (const item of centralData) {
      try {
        if (!item.code) continue;
        
        const localBearing = localBearingsMap[item.code];
        
        if (localBearing) {
          // Actualizar rodamiento existente
          await Bearing.updateOne(
            { _id: localBearing._id },
            {
              $set: {
                centralStock: item.stock || 0,
                price: item.price || localBearing.price,
                lastSyncDate: new Date(),
              },
            }
          );
          stats.updated++;
        } else {
          // Crear nuevo rodamiento
          await Bearing.create({
            code: item.code,
            description: item.description || item.code,
            brand: item.brand || '',
            category: item.category || '',
            stock: 0, // Stock local inicia en 0
            centralStock: item.stock || 0,
            price: item.price || 0,
            minStock: 1,
            lastSyncDate: new Date(),
          });
          stats.created++;
        }
      } catch (itemError) {
        console.error(`Error procesando item ${item.code}:`, itemError);
        stats.errors++;
      }
    }
    
    // Actualizar log de sincronización
    syncLog.endTime = new Date();
    syncLog.status = 'completed';
    syncLog.stats = stats;
    await syncLog.save();
    
    console.log('Sincronización completada:', stats);
    return stats;
  } catch (error) {
    console.error('Error en sincronización:', error);
    
    // Registrar error en log
    await SyncLog.updateOne(
      { status: 'in_progress' },
      {
        $set: {
          status: 'failed',
          endTime: new Date(),
          error: error.message,
        },
      }
    );
    
    throw error;
  }
};

module.exports = {
  syncWithCentral,
};