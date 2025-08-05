const centralApiService = require('../services/centralApiService');
const Bearing = require('../models/Bearing');
const User = require('../models/User');

// Buscar un producto en casa central por código
exports.searchProductByCode = async (req, res) => {
  try {
    const { code } = req.query;
    
    if (!code) {
      return res.status(400).json({ message: 'Se requiere un código para la búsqueda' });
    }
    
    // Iniciar sesión en casa central (sin credenciales específicas)
    const loginResult = await centralApiService.login();
    if (!loginResult.success) {
      return res.status(500).json({ message: 'Error al conectar con casa central', error: loginResult.error });
    }
    
    const result = await centralApiService.searchProductByCode(code);
    
    if (!result.success) {
      return res.status(500).json({ message: 'Error al buscar en casa central', error: result.error });
    }
    
    res.json(result.results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Obtener todos los productos de casa central
exports.getAllProducts = async (req, res) => {
  try {
    // Obtener el usuario actual para usar sus credenciales
    const user = await User.findById(req.user.id);
    
    // Primero iniciar sesión con las credenciales del usuario
    await centralApiService.login(user.username, req.user.password);
    
    const result = await centralApiService.getAllProducts();
    
    if (!result.success) {
      return res.status(500).json({ message: 'Error al obtener productos de casa central', error: result.error });
    }
    
    res.json(result.results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sincronizar un producto específico con casa central
exports.syncProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Buscar el rodamiento local
    const bearing = await Bearing.findById(id);
    if (!bearing) {
      return res.status(404).json({ message: 'Rodamiento no encontrado' });
    }
    
    // Buscar en casa central por código
    const searchCode = bearing.articulo || bearing.code;
    console.log(`Buscando en casa central: ${searchCode}`);
    
    // Obtener el usuario actual para usar sus credenciales
    const user = await User.findById(req.user.id);
    
    // Primero verificar la conexión con casa central
    const loginResult = await centralApiService.login(user.username, req.user.password);
    if (!loginResult.success) {
      return res.status(500).json({ 
        message: 'Error al conectar con casa central', 
        error: loginResult.error,
        bearing
      });
    }
    
    // Buscar el producto
    const result = await centralApiService.searchProductByCode(searchCode);
    
    if (!result.success) {
      return res.status(500).json({ 
        message: 'Error al buscar en casa central', 
        error: result.error,
        bearing
      });
    }
    
    // Si no hay resultados, devolver el rodamiento sin actualizar
    if (result.results.length === 0) {
      return res.json({
        message: 'Producto no encontrado en casa central',
        bearing,
        centralStock: 0
      });
    }
    
    // Tomar el primer resultado
    const centralProduct = result.results[0];
    
    // Actualizar datos del rodamiento local
    bearing.centralStock = parseInt(centralProduct.stock) || 0;
    bearing.lastSyncDate = new Date();
    
    await bearing.save();
    
    res.json({
      message: 'Sincronización exitosa',
      bearing,
      centralProduct
    });
  } catch (error) {
    console.error('Error al sincronizar con casa central:', error);
    res.status(500).json({ message: error.message });
  }
};

// Verificar conexión con casa central
exports.checkConnection = async (req, res) => {
  try {
    // Obtener el usuario actual para usar sus credenciales
    const user = await User.findById(req.user.id);
    
    const loginResult = await centralApiService.login(user.username, req.user.password);
    
    if (loginResult.success) {
      res.json({ success: true, message: 'Conexión exitosa con casa central' });
    } else {
      res.status(500).json({ success: false, message: 'Error al conectar con casa central', error: loginResult.error });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Buscar un producto en casa central por código (para pruebas)
exports.testSearch = async (req, res) => {
  try {
    const { code } = req.query;
    
    if (!code) {
      return res.status(400).json({ message: 'Se requiere un código para la búsqueda' });
    }
    
    // Obtener el usuario actual para usar sus credenciales
    const user = await User.findById(req.user.id);
    
    // Primero iniciar sesión con las credenciales del usuario
    await centralApiService.login(user.username, req.user.password);
    
    const result = await centralApiService.searchProductByCode(code);
    
    if (!result.success) {
      return res.status(500).json({ message: 'Error al buscar en casa central', error: result.error });
    }
    
    res.json(result.results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};