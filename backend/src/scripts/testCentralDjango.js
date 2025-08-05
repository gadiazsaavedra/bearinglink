const axios = require('axios');
const FormData = require('form-data');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Función para probar la conexión a través del sitio web Django
async function testCentralDjango() {
  try {
    console.log('Probando conexión con casa central (Django)...');
    
    // Obtener la página de inicio
    const initialResponse = await axios.get(baseUrl);
    console.log('Obtenida página inicial');
    
    // Basado en las rutas que vimos en el error, intentamos login
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    // Intentar login usando la ruta que vimos en el error
    const loginResponse = await axios.post(`${baseUrl}/login/`, formData, {
      headers: {
        ...formData.getHeaders()
      }
    });
    
    console.log('Intento de login completado');
    
    // Intentar acceder a la ruta de consulta
    const queryResponse = await axios.get(`${baseUrl}/query/`, {
      headers: {
        Cookie: loginResponse.headers['set-cookie']?.join('; ') || ''
      }
    });
    
    console.log('Acceso a la página de consulta exitoso');
    
    // Intentar realizar una consulta
    const searchForm = new FormData();
    searchForm.append('search_term', ''); // Búsqueda vacía para obtener todos
    
    const searchResponse = await axios.post(`${baseUrl}/query/`, searchForm, {
      headers: {
        ...searchForm.getHeaders(),
        Cookie: loginResponse.headers['set-cookie']?.join('; ') || ''
      }
    });
    
    console.log('Consulta realizada con éxito');
    
    return {
      success: true,
      message: 'Conexión exitosa con el sitio web de casa central',
      data: searchResponse.data.substring(0, 500) + '...'
    };
  } catch (error) {
    console.error('Error al conectar con el sitio web de casa central:');
    
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.status);
      console.error('URL intentada:', error.config.url);
      
      // Si tenemos acceso a la respuesta HTML, podemos buscar pistas
      if (error.response.data && typeof error.response.data === 'string') {
        const htmlSnippet = error.response.data.substring(0, 200);
        console.error('Fragmento de respuesta:', htmlSnippet);
      }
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
testCentralDjango()
  .then(result => {
    console.log('\nResultado final:', result.success ? 'ÉXITO' : 'ERROR');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error inesperado:', err);
    process.exit(1);
  });