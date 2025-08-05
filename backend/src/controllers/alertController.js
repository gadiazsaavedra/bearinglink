const Alert = require('../models/Alert');
const { 
  generateLowStockAlerts, 
  generateCentralStockAlerts, 
  resolveAlert 
} = require('../services/alertService');

// Obtener todas las alertas activas
exports.getActiveAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ status: 'active' })
      .populate('bearingId', 'code description stock minStock')
      .sort({ createdAt: -1 });
      
    res.status(200).json(alerts);
  } catch (error) {
    res.status(500).json({
      message: 'Error al obtener las alertas',
      error: error.message,
    });
  }
};

// Generar alertas de stock bajo
exports.generateLowStockAlerts = async (req, res) => {
  try {
    const alerts = await generateLowStockAlerts();
    
    res.status(200).json({
      message: 'Alertas de stock bajo generadas con éxito',
      count: alerts.length,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al generar alertas de stock bajo',
      error: error.message,
    });
  }
};

// Generar alertas de stock disponible en casa central
exports.generateCentralStockAlerts = async (req, res) => {
  try {
    const alerts = await generateCentralStockAlerts();
    
    res.status(200).json({
      message: 'Alertas de stock en casa central generadas con éxito',
      count: alerts.length,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al generar alertas de stock en casa central',
      error: error.message,
    });
  }
};

// Marcar una alerta como resuelta
exports.resolveAlert = async (req, res) => {
  try {
    const { id } = req.params;
    
    const alert = await resolveAlert(id);
    
    res.status(200).json({
      message: 'Alerta marcada como resuelta',
      alert,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al resolver la alerta',
      error: error.message,
    });
  }
};

// Marcar una alerta como ignorada
exports.ignoreAlert = async (req, res) => {
  try {
    const { id } = req.params;
    
    const alert = await Alert.findById(id);
    
    if (!alert) {
      return res.status(404).json({ message: 'Alerta no encontrada' });
    }
    
    alert.status = 'ignored';
    await alert.save();
    
    res.status(200).json({
      message: 'Alerta marcada como ignorada',
      alert,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al ignorar la alerta',
      error: error.message,
    });
  }
};