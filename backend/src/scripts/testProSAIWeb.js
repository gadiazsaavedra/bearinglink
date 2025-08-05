const axios = require('axios');
const FormData = require('form-data');
const cheerio = require('cheerio');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Función para extraer el token CSRF de una página Django
function extractCSRFToken(html) {
  const $ = cheerio.load(html);
  return $('input[name="csrfmiddlewaretoken"]').val();
}

// Función para probar la conexión con ProSAI Web
async function testProSAIWeb() {
  try {
    console.log('Probando conexión con ProSAI Web...');
    
    // Paso 1: Obtener la página de login para extraer el token CSRF
    const loginPageResponse = await axios.get(`${baseUrl}/login/`);
    console.log('Página de login obtenida');
    
    const csrfToken = extractCSRFToken(loginPageResponse.data);
    if (!csrfToken) {
      console.log('No se pudo encontrar el token CSRF');
    } else {
      console.log('Token CSRF encontrado:', csrfToken);
    }
    
    // Obtener cookies de la sesión
    const cookies = loginPageResponse.headers['set-cookie'];
    
    // Paso 2: Intentar iniciar sesión
    const loginData = new URLSearchParams();
    loginData.append('username', username);
    loginData.append('password', password);
    if (csrfToken) {
      loginData.append('csrfmiddlewaretoken', csrfToken);
    }
    
    const loginResponse = await axios.post(`${baseUrl}/login/`, loginData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': cookies?.join('; ') || '',
        'Referer': `${baseUrl}/login/`
      },
      maxRedirects: 0,
      validateStatus: status => status >= 200 && status < 400
    });
    
    console.log('Respuesta de login recibida, status:', loginResponse.status);
    
    // Obtener cookies actualizadas después del login
    const sessionCookies = loginResponse.headers['set-cookie'] || cookies;
    
    // Paso 3: Intentar acceder a la página de consulta
    const queryResponse = await axios.get(`${baseUrl}/query/`, {
      headers: {
        'Cookie': sessionCookies?.join('; ') || ''
      }
    });
    
    console.log('Página de consulta accedida correctamente');
    
    // Paso 4: Realizar una búsqueda
    const searchData = new URLSearchParams();
    const queryCSRFToken = extractCSRFToken(queryResponse.data);
    if (queryCSRFToken) {
      searchData.append('csrfmiddlewaretoken', queryCSRFToken);
    }
    searchData.append('search_term', '');
    
    const searchResponse = await axios.post(`${baseUrl}/query/`, searchData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': sessionCookies?.join('; ') || '',
        'Referer': `${baseUrl}/query/`
      }
    });
    
    console.log('Búsqueda realizada correctamente');
    
    // Analizar los resultados
    const $ = cheerio.load(searchResponse.data);
    const results = [];
    
    // Intentar extraer datos de la tabla de resultados
    $('table tbody tr').each((i, row) => {
      const columns = $(row).find('td');
      if (columns.length > 0) {
        results.push({
          codigo: $(columns[0]).text().trim(),
          descripcion: $(columns[1]).text().trim(),
          precio: $(columns[2]).text().trim(),
          stock: $(columns[3]).text().trim()
        });
      }
    });
    
    console.log(`Se encontraron ${results.length} resultados`);
    
    return {
      success: true,
      message: 'Conexión exitosa con ProSAI Web',
      results: results.slice(0, 5) // Mostrar solo los primeros 5 resultados
    };
  } catch (error) {
    console.error('Error al conectar con ProSAI Web:');
    
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.status);
      console.error('URL intentada:', error.config.url);
      
      // Si tenemos acceso a la respuesta HTML, podemos buscar pistas
      if (error.response.data && typeof error.response.data === 'string') {
        if (error.response.data.includes('login') && error.response.data.includes('password')) {
          console.log('La página parece ser un formulario de login');
        }
        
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
      message: 'Error al conectar con ProSAI Web',
      error: error.message
    };
  }
}

// Ejecutar la prueba
testProSAIWeb()
  .then(result => {
    console.log('\nResultado final:', result);
    process.exit(0);
  })
  .catch(err => {
    console.error('Error inesperado:', err);
    process.exit(1);
  });