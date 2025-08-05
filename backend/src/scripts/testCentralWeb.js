const axios = require('axios');
const FormData = require('form-data');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Función para probar la conexión a través del sitio web
async function testCentralWeb() {
  try {
    console.log('Probando conexión con casa central (sitio web)...');
    
    // Obtener la página de inicio para cookies/tokens CSRF
    const initialResponse = await axios.get(baseUrl);
    const cookies = initialResponse.headers['set-cookie'];
    
    console.log('Obtenida página inicial');
    
    // Crear formulario de login (ajustar nombres de campos según el formulario real)
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    // Intentar login
    const loginResponse = await axios.post(`${baseUrl}/login`, formData, {
      headers: {
        ...formData.getHeaders(),
        Cookie: cookies?.join('; ') || ''
      }
    });
    
    console.log('Intento de login completado');
    
    // Verificar si el login fue exitoso (esto depende de cómo responda el sitio)
    const loginSuccessful = !loginResponse.data.includes('error') && 
                           !loginResponse.data.includes('invalid');
    
    if (loginSuccessful) {
      console.log('Login exitoso, obteniendo página de stock...');
      
      // Obtener cookies de la sesión
      const sessionCookies = loginResponse.headers['set-cookie'] || cookies;
      
      // Consultar página de stock
      const stockResponse = await axios.get(`${baseUrl}/stock`, {
        headers: {
          Cookie: sessionCookies?.join('; ') || ''
        }
      });
      
      console.log('Página de stock obtenida');
      
      // Aquí se podría analizar el HTML para extraer la información de stock
      // Pero para esta prueba solo verificamos si se pudo acceder
      
      return {
        success: true,
        message: 'Conexión exitosa con el sitio web de casa central',
        // Devolvemos una parte del HTML para verificar
        data: stockResponse.data.substring(0, 500) + '...'
      };
    } else {
      console.error('Login fallido');
      return {
        success: false,
        message: 'Error de autenticación en el sitio web',
        error: 'Credenciales inválidas o formato de login incorrecto'
      };
    }
  } catch (error) {
    console.error('Error al conectar con el sitio web de casa central:');
    
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.status);
    } else if (error.request) {
      console.error('No se recibió respuesta del servidor');
    } else {
      console.error('Error:', error.message);
    }
    
    return {
      success: false,
      message: 'Error al conectar con el sitio web de casa central',
      error: error.message
    };
  }
}

// Ejecutar la prueba
testCentralWeb()
  .then(result => {
    console.log('\nResultado final:', result.success ? 'ÉXITO' : 'ERROR');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error inesperado:', err);
    process.exit(1);
  });