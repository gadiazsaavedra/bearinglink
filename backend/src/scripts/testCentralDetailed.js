require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');

// Configuración
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

// Crear una instancia de axios con configuración específica
const axiosInstance = axios.create({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'es-ES,es;q=0.8,en-US;q=0.5,en;q=0.3',
    'Connection': 'keep-alive',
    'Upgrade-Insecure-Requests': '1'
  },
  maxRedirects: 5,
  withCredentials: true
});

// Almacenar cookies entre solicitudes
let cookies = [];

// Función para extraer el token CSRF de una página Django
function extractCSRFToken(html) {
  const $ = cheerio.load(html);
  return $('input[name="csrfmiddlewaretoken"]').val();
}

// Función para extraer el valor del campo 'next' del formulario
function extractNextValue(html) {
  const $ = cheerio.load(html);
  return $('input[name="next"]').val() || '';
}

// Función para guardar respuesta HTML para depuración
function saveResponseToFile(filename, data) {
  fs.writeFileSync(filename, data);
  console.log(`Respuesta guardada en ${filename}`);
}

// Función para iniciar sesión
async function login() {
  try {
    console.log('Paso 1: Obteniendo página de login...');
    
    // Obtener la página de login para extraer el token CSRF
    const loginPageResponse = await axiosInstance.get(`${baseUrl}/login/`);
    
    // Guardar la página de login para depuración
    saveResponseToFile('login_page.html', loginPageResponse.data);
    
    const csrfToken = extractCSRFToken(loginPageResponse.data);
    const nextValue = extractNextValue(loginPageResponse.data);
    
    if (!csrfToken) {
      console.error('No se pudo encontrar el token CSRF');
      return false;
    }
    
    console.log(`Token CSRF obtenido: ${csrfToken}`);
    console.log(`Valor de 'next' obtenido: ${nextValue}`);
    
    // Guardar cookies de la sesión
    if (loginPageResponse.headers['set-cookie']) {
      cookies = loginPageResponse.headers['set-cookie'];
      console.log('Cookies recibidas:', cookies);
    }
    
    console.log('\nPaso 2: Enviando formulario de login...');
    
    // Intentar iniciar sesión
    const loginData = new URLSearchParams();
    loginData.append('username', username);
    loginData.append('password', password);
    loginData.append('csrfmiddlewaretoken', csrfToken);
    loginData.append('next', nextValue);
    
    console.log('Datos de login:', {
      username,
      password: '********',
      csrfmiddlewaretoken: csrfToken,
      next: nextValue
    });
    
    console.log('Headers de la solicitud:', {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookies.join('; '),
      'Referer': `${baseUrl}/login/`,
      'Origin': baseUrl
    });
    
    const loginResponse = await axiosInstance.post(`${baseUrl}/login/`, loginData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': cookies.join('; '),
        'Referer': `${baseUrl}/login/`,
        'Origin': baseUrl
      }
    });
    
    // Guardar la respuesta del login para depuración
    saveResponseToFile('login_response.html', loginResponse.data);
    
    // Actualizar cookies después del login
    if (loginResponse.headers['set-cookie']) {
      cookies = [...cookies, ...loginResponse.headers['set-cookie']];
      console.log('Cookies actualizadas después del login:', cookies);
    }
    
    // Verificar si el login fue exitoso
    const responseUrl = loginResponse.request.res.responseUrl;
    console.log('URL de respuesta:', responseUrl);
    
    const isLoginSuccessful = responseUrl && !responseUrl.includes('/login');
    
    if (isLoginSuccessful) {
      console.log('Login exitoso, redirigido a:', responseUrl);
      return true;
    } else {
      console.error('Login fallido');
      
      // Verificar si hay un mensaje de error en la respuesta
      const $ = cheerio.load(loginResponse.data);
      const errorMsg = $('.errornote').text();
      if (errorMsg) {
        console.error('Mensaje de error:', errorMsg);
      }
      
      return false;
    }
  } catch (error) {
    console.error('Error durante el login:', error.message);
    if (error.response) {
      console.error('Código de estado:', error.response.status);
      console.error('Headers de respuesta:', error.response.headers);
      saveResponseToFile('login_error.html', error.response.data);
    }
    return false;
  }
}

// Función para buscar un producto
async function searchProduct(code) {
  try {
    console.log(`\nPaso 3: Accediendo a la página de consulta...`);
    
    // Acceder a la página de consulta
    const queryResponse = await axiosInstance.get(`${baseUrl}/query/`, {
      headers: {
        'Cookie': cookies.join('; '),
        'Referer': `${baseUrl}/`,
        'Origin': baseUrl
      }
    });
    
    // Guardar la página de consulta para depuración
    saveResponseToFile('query_page.html', queryResponse.data);
    
    // Actualizar cookies
    if (queryResponse.headers['set-cookie']) {
      cookies = [...cookies, ...queryResponse.headers['set-cookie']];
      console.log('Cookies actualizadas después de acceder a la página de consulta:', cookies);
    }
    
    // Extraer token CSRF de la página de consulta
    const queryCSRFToken = extractCSRFToken(queryResponse.data);
    
    if (!queryCSRFToken) {
      console.error('No se pudo encontrar el token CSRF en la página de consulta');
      return [];
    }
    
    console.log(`Token CSRF de la página de consulta: ${queryCSRFToken}`);
    
    console.log(`\nPaso 4: Realizando búsqueda con código: ${code}...`);
    
    // Realizar la búsqueda
    const searchData = new URLSearchParams();
    searchData.append('search_term', code);
    searchData.append('csrfmiddlewaretoken', queryCSRFToken);
    
    console.log('Datos de búsqueda:', {
      search_term: code,
      csrfmiddlewaretoken: queryCSRFToken
    });
    
    console.log('Headers de la solicitud de búsqueda:', {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': cookies.join('; '),
      'Referer': `${baseUrl}/query/`,
      'Origin': baseUrl
    });
    
    const searchResponse = await axiosInstance.post(`${baseUrl}/query/`, searchData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': cookies.join('; '),
        'Referer': `${baseUrl}/query/`,
        'Origin': baseUrl
      }
    });
    
    // Guardar la respuesta de búsqueda para depuración
    saveResponseToFile('search_response.html', searchResponse.data);
    
    // Actualizar cookies
    if (searchResponse.headers['set-cookie']) {
      cookies = [...cookies, ...searchResponse.headers['set-cookie']];
      console.log('Cookies actualizadas después de la búsqueda:', cookies);
    }
    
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
    console.error('Error durante la búsqueda:', error.message);
    if (error.response) {
      console.error('Código de estado:', error.response.status);
      console.error('Headers de respuesta:', error.response.headers);
      saveResponseToFile('search_error.html', error.response.data);
    }
    return [];
  }
}

// Función principal
async function main() {
  console.log('Iniciando prueba detallada de conexión con casa central...');
  
  // Paso 1 y 2: Login
  const loginSuccessful = await login();
  
  if (!loginSuccessful) {
    console.error('No se pudo iniciar sesión, finalizando prueba');
    return;
  }
  
  // Paso 3 y 4: Búsqueda
  const results = await searchProduct('6203');
  
  if (results.length > 0) {
    console.log('\nResultados encontrados:');
    console.table(results);
  } else {
    console.log('\nNo se encontraron resultados para el código 6203');
    
    // Intentar con una búsqueda vacía para ver si devuelve algún resultado
    console.log('\nIntentando búsqueda vacía para verificar si devuelve algún resultado...');
    const allResults = await searchProduct('');
    
    if (allResults.length > 0) {
      console.log(`Se encontraron ${allResults.length} resultados con búsqueda vacía`);
      console.table(allResults.slice(0, 5));
    } else {
      console.log('No se encontraron resultados con búsqueda vacía');
    }
  }
  
  console.log('\nPrueba completada');
}

// Ejecutar la prueba
main()
  .then(() => console.log('Script finalizado'))
  .catch(err => console.error('Error en el script:', err));