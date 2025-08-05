const { syncWithCentral } = require('../services/syncService');
const SyncLog = require('../models/SyncLog');

// Iniciar sincronización manual
exports.startSync = async (req, res) => {
  try {
    const stats = await syncWithCentral();
    res.status(200).json({
      message: 'Sincronización completada con éxito',
      stats,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al sincronizar con casa central',
      error: error.message,
    });
  }
};

// Obtener historial de sincronizaciones
exports.getSyncHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const logs = await SyncLog.find()
      .sort({ startTime: -1 })
      .skip(skip)
      .limit(limit);
      
    const total = await SyncLog.countDocuments();
    
    res.status(200).json({
      logs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error al obtener el historial de sincronizaciones',
      error: error.message,
    });
  }
};

// Obtener estado de la última sincronización
exports.getLastSync = async (req, res) => {
  try {
    const lastSync = await SyncLog.findOne()
      .sort({ startTime: -1 })
      .limit(1);
      
    res.status(200).json(lastSync || { status: 'never' });
  } catch (error) {
    res.status(500).json({
      message: 'Error al obtener el estado de la última sincronización',
      error: error.message,
    });
  }
};