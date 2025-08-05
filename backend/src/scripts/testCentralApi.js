const axios = require('axios');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Función para probar la conexión
async function testCentralApi() {
  try {
    console.log('Probando conexión con casa central...');
    
    // Intentar autenticación (ajustar según la API real)
    const authResponse = await axios.post(`${baseUrl}/api/auth/login`, {
      username,
      password
    });
    
    console.log('Autenticación exitosa:', authResponse.data);
    
    // Si la autenticación devuelve un token, usarlo para consultas
    const token = authResponse.data.token;
    
    // Consultar stock (ajustar según la API real)
    const stockResponse = await axios.get(`${baseUrl}/api/stock`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('Consulta de stock exitosa. Primeros 5 items:');
    console.log(stockResponse.data.slice(0, 5));
    
    return {
      success: true,
      message: 'Conexión exitosa con casa central',
      data: stockResponse.data.slice(0, 5)
    };
  } catch (error) {
    console.error('Error al conectar con casa central:');
    
    if (error.response) {
      // La solicitud fue realizada y el servidor respondió con un código de estado
      console.error('Respuesta del servidor:', error.response.status, error.response.data);
    } else if (error.request) {
      // La solicitud fue realizada pero no se recibió respuesta
      console.error('No se recibió respuesta del servidor');
    } else {
      // Error al configurar la solicitud
      console.error('Error:', error.message);
    }
    
    return {
      success: false,
      message: 'Error al conectar con casa central',
      error: error.message
    };
  }
}

// Ejecutar la prueba
testCentralApi()
  .then(result => {
    console.log('\nResultado final:', result.success ? 'ÉXITO' : 'ERROR');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error inesperado:', err);
    process.exit(1);
  });