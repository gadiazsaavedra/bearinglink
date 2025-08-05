const axios = require('axios');

// Configuración
const config = {
  proxyUrl: process.env.CENTRAL_PROXY_URL || 'http://192.168.1.78:5004'
};

/**
 * Valida las credenciales contra el sistema de casa central
 * @param {string} username - Nombre de usuario
 * @param {string} password - Contraseña
 * @returns {Promise<Object>} - Resultado de la validación
 */
async function validateCredentials(username, password) {
  try {
    console.log(`Validando credenciales para usuario: ${username}`);
    
    const response = await axios.post(`${config.proxyUrl}/api/validate-credentials`, {
      username,
      password
    });
    
    return {
      success: response.data.success,
      message: response.data.message,
      userData: response.data.userData
    };
  } catch (error) {
    console.error('Error al validar credenciales en casa central:', error.message);
    return {
      success: false,
      message: error.message
    };
  }
}

module.exports = {
  validateCredentials
};