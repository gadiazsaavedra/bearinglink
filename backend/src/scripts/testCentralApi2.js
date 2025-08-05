const axios = require('axios');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Función para probar la conexión - Método alternativo
async function testCentralApi() {
  try {
    console.log('Probando conexión con casa central (método alternativo)...');
    
    // Algunos sistemas usan autenticación básica
    const auth = {
      username,
      password
    };
    
    // Intentar consulta directa con autenticación básica
    const response = await axios.get(`${baseUrl}/api/stock`, { auth });
    
    console.log('Consulta exitosa. Primeros 5 items:');
    console.log(response.data.slice(0, 5));
    
    return {
      success: true,
      message: 'Conexión exitosa con casa central',
      data: response.data.slice(0, 5)
    };
  } catch (error) {
    console.error('Error al conectar con casa central:');
    
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.status, error.response.data);
      
      // Si el error es 404, puede que la ruta sea diferente
      if (error.response.status === 404) {
        console.log('\nIntentando rutas alternativas...');
        try {
          // Probar rutas alternativas comunes
          const routes = [
            '/stock',
            '/inventario',
            '/productos',
            '/api/inventario',
            '/api/productos'
          ];
          
          for (const route of routes) {
            try {
              console.log(`Probando ruta: ${baseUrl}${route}`);
              const altResponse = await axios.get(`${baseUrl}${route}`, { auth });
              console.log(`¡Éxito con ruta ${route}!`);
              return {
                success: true,
                message: `Conexión exitosa con ruta alternativa: ${route}`,
                data: altResponse.data.slice(0, 5)
              };
            } catch (routeError) {
              console.log(`Ruta ${route} no válida.`);
            }
          }
        } catch (altError) {
          console.error('Error al probar rutas alternativas:', altError.message);
        }
      }
    } else if (error.request) {
      console.error('No se recibió respuesta del servidor');
    } else {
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