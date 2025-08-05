const cron = require('node-cron');
const { syncWithCentral } = require('./syncService');
const { generateLowStockAlerts, generateCentralStockAlerts } = require('./alertService');
const logger = console; // Podría reemplazarse por un sistema de logging más robusto

// Sincronización diaria con casa central (a las 2 AM)
const scheduleDailySync = () => {
  logger.info('Programando sincronización diaria con casa central');
  cron.schedule('0 2 * * *', async () => {
    try {
      logger.info('Iniciando sincronización programada con casa central');
      await syncWithCentral();
      logger.info('Sincronización programada completada');
    } catch (error) {
      logger.error('Error en sincronización programada:', error);
    }
  });
};

// Generación de alertas de stock bajo (cada 4 horas)
const scheduleLowStockAlerts = () => {
  logger.info('Programando generación de alertas de stock bajo');
  cron.schedule('0 */4 * * *', async () => {
    try {
      logger.info('Iniciando generación programada de alertas de stock bajo');
      await generateLowStockAlerts();
      logger.info('Generación de alertas de stock bajo completada');
    } catch (error) {
      logger.error('Error en generación de alertas de stock bajo:', error);
    }
  });
};

// Generación de alertas de stock disponible en casa central (cada 6 horas)
const scheduleCentralStockAlerts = () => {
  logger.info('Programando generación de alertas de stock en casa central');
  cron.schedule('0 */6 * * *', async () => {
    try {
      logger.info('Iniciando generación programada de alertas de stock en casa central');
      await generateCentralStockAlerts();
      logger.info('Generación de alertas de stock en casa central completada');
    } catch (error) {
      logger.error('Error en generación de alertas de stock en casa central:', error);
    }
  });
};

// Iniciar todas las tareas programadas
const initScheduledJobs = () => {
  scheduleDailySync();
  scheduleLowStockAlerts();
  scheduleCentralStockAlerts();
  logger.info('Todas las tareas programadas han sido iniciadas');
};

module.exports = {
  initScheduledJobs,
};