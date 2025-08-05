require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Crear una instancia de axios con manejo de cookies
const axiosInstance = axios.create({
  withCredentials: true
});

// Función para extraer el token CSRF de una página Django
function extractCSRFToken(html) {
  const $ = cheerio.load(html);
  return $('input[name="csrfmiddlewaretoken"]').val();
}

// Función para iniciar sesión
async function login() {
  try {
    console.log('Iniciando sesión...');
    
    // Paso 1: Obtener la página de login para extraer el token CSRF
    const loginPageResponse = await axiosInstance.get(`${baseUrl}/login/`);
    const csrfToken = extractCSRFToken(loginPageResponse.data);
    
    if (!csrfToken) {
      console.error('No se pudo encontrar el token CSRF');
      return false;
    }
    
    console.log(`Token CSRF obtenido: ${csrfToken}`);
    
    // Obtener cookies de la sesión
    const cookies = loginPageResponse.headers['set-cookie'];
    
    // Paso 2: Intentar iniciar sesión
    const loginData = new URLSearchParams();
    loginData.append('username', username);
    loginData.append('password', password);
    loginData.append('csrfmiddlewaretoken', csrfToken);
    loginData.append('next', '');
    
    const loginResponse = await axiosInstance.post(`${baseUrl}/login/`, loginData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': cookies?.join('; ') || '',
        'Referer': `${baseUrl}/login/`
      },
      maxRedirects: 5
    });
    
    // Verificar si el login fue exitoso
    const isLoginSuccessful = loginResponse.request.path !== '/login/';
    
    if (isLoginSuccessful) {
      console.log('Login exitoso');
      return {
        success: true,
        cookies: loginResponse.headers['set-cookie'] || cookies
      };
    } else {
      console.error('Login fallido');
      return {
        success: false,
        error: 'Credenciales inválidas'
      };
    }
  } catch (error) {
    console.error('Error al iniciar sesión:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Función para buscar un producto
async function searchProduct(code, cookies) {
  try {
    console.log(`\nBuscando producto con código: ${code}`);
    
    // Acceder a la página de consulta
    const queryResponse = await axiosInstance.get(`${baseUrl}/query/`, {
      headers: {
        'Cookie': cookies?.join('; ') || ''
      }
    });
    
    // Extraer token CSRF de la página de consulta
    const queryCSRFToken = extractCSRFToken(queryResponse.data);
    
    if (!queryCSRFToken) {
      console.error('No se pudo encontrar el token CSRF en la página de consulta');
      return [];
    }
    
    // Realizar la búsqueda
    const searchData = new URLSearchParams();
    searchData.append('search_term', code);
    searchData.append('csrfmiddlewaretoken', queryCSRFToken);
    
    const searchResponse = await axiosInstance.post(`${baseUrl}/query/`, searchData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': cookies?.join('; ') || '',
        'Referer': `${baseUrl}/query/`
      }
    });
    
    // Analizar los resultados
    const $ = cheerio.load(searchResponse.data);
    const results = [];
    
    // Extraer datos de la tabla de resultados
    const table = $('table');
    if (!table.length) {
      console.log('No se encontró la tabla de resultados');
      return [];
    }
    
    $('table tbody tr').each((i, row) => {
      const cells = $(row).find('td');
      if (cells.length > 0) {
        const item = {
          codigo: $(cells[0]).text().trim(),
          descripcion: $(cells[1]).text().trim(),
          precio: $(cells[2]).text().trim(),
          stock: $(cells[3]).text().trim()
        };
        
        // Solo agregar si es un producto (no información de condiciones de pago)
        if (!item.codigo.toLowerCase().includes('condición') && 
            !item.codigo.toLowerCase().includes('descuento')) {
          results.push(item);
        }
      }
    });
    
    console.log(`Se encontraron ${results.length} resultados`);
    return results;
  } catch (error) {
    console.error('Error al buscar producto:', error.message);
    return [];
  }
}

async function testCentralIntegration() {
  try {
    console.log('Probando integración con casa central...');
    
    // Paso 1: Probar login
    console.log('\n1. Probando login...');
    const loginResult = await login();
    
    if (!loginResult.success) {
      console.error('Error al iniciar sesión:', loginResult.error);
      return;
    }
    
    // Paso 2: Buscar un producto específico
    console.log('\n2. Buscando un producto específico...');
    const searchResults = await searchProduct('6203', loginResult.cookies);
    
    if (searchResults.length > 0) {
      console.log('Resultados de la búsqueda:');
      console.log(searchResults);
    } else {
      console.log('No se encontraron resultados para el código 6203');
    }
    
    // Paso 3: Obtener todos los productos
    console.log('\n3. Obteniendo todos los productos...');
    const allProducts = await searchProduct('', loginResult.cookies);
    
    console.log(`Se encontraron ${allProducts.length} productos en total`);
    if (allProducts.length > 0) {
      console.log('Primeros 3 productos:');
      console.log(allProducts.slice(0, 3));
    }
    
    console.log('\nPrueba de integración completada con éxito');
  } catch (error) {
    console.error('Error inesperado durante la prueba:', error);
  }
}

// Ejecutar la prueba
testCentralIntegration()
  .then(() => {
    console.log('Prueba finalizada');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error en la prueba:', err);
    process.exit(1);
  });