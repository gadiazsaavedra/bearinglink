const axios = require('axios');

// Configuración
const config = {
  proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://localhost:5004'
};

// Función para iniciar sesión en el sistema central
async function login(username = null, password = null) {
  try {
    console.log('Iniciando sesión en el sistema central a través del proxy...');
    
    const response = await axios.post(`${config.proxyUrl}/api/login`, 
      username && password ? { username, password } : {}
    );
    
    if (!response.data.success) {
      console.error('Login fallido:', response.data.message);
      return {
        success: false,
        error: response.data.message
      };
    }
    
    console.log('Login exitoso');
    
    return {
      success: true
    };
  } catch (error) {
    console.error('Error al iniciar sesión en el sistema central:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Función para buscar un producto por código
async function searchProductByCode(code) {
  try {
    console.log(`Buscando producto con código: ${code}`);
    
    const response = await axios.get(`${config.proxyUrl}/api/search`, {
      params: { code }
    });
    
    if (!response.data.success) {
      console.error('Error al buscar producto:', response.data.error);
      return {
        success: false,
        error: response.data.error
      };
    }
    
    console.log(`Se encontraron ${response.data.results.length} resultados`);
    
    return {
      success: true,
      results: response.data.results
    };
  } catch (error) {
    console.error('Error al buscar producto en el sistema central:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Función para obtener todos los productos
async function getAllProducts() {
  try {
    return await searchProductByCode('');
  } catch (error) {
    console.error('Error al obtener productos del sistema central:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  login,
  searchProductByCode,
  getAllProducts
};