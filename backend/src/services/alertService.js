const Bearing = require('../models/Bearing');
const Alert = require('../models/Alert');
const { sendAlertNotifications } = require('./notificationService');

// Función para generar alertas de stock bajo
const generateLowStockAlerts = async () => {
  try {
    console.log('Generando alertas de stock bajo...');
    
    // Buscar rodamientos con stock por debajo del mínimo
    const lowStockBearings = await Bearing.find({
      $expr: { $lt: ['$stock', '$minStock'] }
    });
    
    console.log(`Encontrados ${lowStockBearings.length} rodamientos con stock bajo`);
    
    // Crear alertas para cada rodamiento con stock bajo
    const alerts = [];
    
    for (const bearing of lowStockBearings) {
      // Verificar si ya existe una alerta activa para este rodamiento
      const existingAlert = await Alert.findOne({
        bearingId: bearing._id,
        type: 'low_stock',
        status: 'active',
      });
      
      if (!existingAlert) {
        // Crear nueva alerta
        const alert = new Alert({
          bearingId: bearing._id,
          type: 'low_stock',
          message: `Stock bajo: ${bearing.stock}/${bearing.minStock}`,
          status: 'active',
          data: {
            currentStock: bearing.stock,
            minStock: bearing.minStock,
            code: bearing.code,
            description: bearing.description,
          },
        });
        
        await alert.save();
        
        // Enviar notificación por email
        await sendAlertNotifications(alert);
        
        alerts.push(alert);
      }
    }
    
    console.log(`Generadas ${alerts.length} nuevas alertas`);
    return alerts;
  } catch (error) {
    console.error('Error generando alertas de stock bajo:', error);
    throw error;
  }
};

// Función para generar alertas de stock disponible en casa central
const generateCentralStockAlerts = async () => {
  try {
    console.log('Generando alertas de stock disponible en casa central...');
    
    // Buscar rodamientos con stock bajo pero disponibles en casa central
    const bearings = await Bearing.find({
      $expr: { $lt: ['$stock', '$minStock'] },
      centralStock: { $gt: 0 },
    });
    
    console.log(`Encontrados ${bearings.length} rodamientos disponibles en casa central`);
    
    // Crear alertas para cada rodamiento
    const alerts = [];
    
    for (const bearing of bearings) {
      // Verificar si ya existe una alerta activa para este rodamiento
      const existingAlert = await Alert.findOne({
        bearingId: bearing._id,
        type: 'central_stock_available',
        status: 'active',
      });
      
      if (!existingAlert) {
        // Crear nueva alerta
        const alert = new Alert({
          bearingId: bearing._id,
          type: 'central_stock_available',
          message: `Disponible en casa central: ${bearing.centralStock} unidades`,
          status: 'active',
          data: {
            currentStock: bearing.stock,
            centralStock: bearing.centralStock,
            code: bearing.code,
            description: bearing.description,
          },
        });
        
        await alert.save();
        
        // Enviar notificación por email
        await sendAlertNotifications(alert);
        
        alerts.push(alert);
      }
    }
    
    console.log(`Generadas ${alerts.length} nuevas alertas de stock en casa central`);
    return alerts;
  } catch (error) {
    console.error('Error generando alertas de stock en casa central:', error);
    throw error;
  }
};

// Función para marcar una alerta como resuelta
const resolveAlert = async (alertId) => {
  try {
    const alert = await Alert.findById(alertId);
    
    if (!alert) {
      throw new Error('Alerta no encontrada');
    }
    
    alert.status = 'resolved';
    alert.resolvedAt = new Date();
    
    await alert.save();
    return alert;
  } catch (error) {
    console.error('Error resolviendo alerta:', error);
    throw error;
  }
};

module.exports = {
  generateLowStockAlerts,
  generateCentralStockAlerts,
  resolveAlert,
};