const puppeteer = require('puppeteer');

// Credenciales
const username = 'gadiazsaavedra';
const password = 'padel2025';
const baseUrl = 'http://cebrian.consultacostos.com.ar';

async function testWithPuppeteer() {
  console.log('Iniciando prueba con Puppeteer...');
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    
    // Paso 1: Navegar a la página principal
    console.log('Navegando a la página principal...');
    await page.goto(baseUrl, { waitUntil: 'networkidle2' });
    console.log('Página principal cargada');
    
    // Capturar screenshot de la página principal
    await page.screenshot({ path: 'homepage.png' });
    
    // Buscar el enlace de login
    const loginLink = await page.$('a[href="/login/"]');
    if (loginLink) {
      console.log('Enlace de login encontrado, haciendo clic...');
      await loginLink.click();
      await page.waitForNavigation({ waitUntil: 'networkidle2' });
    } else {
      console.log('Enlace de login no encontrado, intentando navegar directamente...');
      await page.goto(`${baseUrl}/login/`, { waitUntil: 'networkidle2' });
    }
    
    console.log('Página de login cargada');
    await page.screenshot({ path: 'login_page.png' });
    
    // Verificar si estamos en la página de login
    const loginForm = await page.$('form[method="post"]');
    if (!loginForm) {
      console.log('No se encontró el formulario de login');
      return;
    }
    
    // Ingresar credenciales
    console.log('Ingresando credenciales...');
    await page.type('input[name="username"]', username);
    await page.type('input[name="password"]', password);
    
    // Enviar formulario
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);
    
    console.log('Formulario enviado');
    await page.screenshot({ path: 'after_login.png' });
    
    // Verificar si el login fue exitoso
    const logoutLink = await page.$('a:contains("Salir")');
    if (logoutLink) {
      console.log('Login exitoso');
    } else {
      console.log('Login fallido');
      return;
    }
    
    // Navegar a la página de consulta
    console.log('Navegando a la página de consulta...');
    await page.goto(`${baseUrl}/query/`, { waitUntil: 'networkidle2' });
    console.log('Página de consulta cargada');
    await page.screenshot({ path: 'query_page.png' });
    
    // Realizar una búsqueda
    console.log('Realizando búsqueda...');
    await page.type('input[name="search_term"]', '6203');
    
    await Promise.all([
      page.click('button[type="submit"]'),
      page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);
    
    console.log('Búsqueda completada');
    await page.screenshot({ path: 'search_results.png' });
    
    // Extraer resultados
    const results = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('table tbody tr'));
      return rows.map(row => {
        const columns = row.querySelectorAll('td');
        if (columns.length === 0) return null;
        
        return {
          codigo: columns[0]?.textContent.trim() || '',
          descripcion: columns[1]?.textContent.trim() || '',
          precio: columns[2]?.textContent.trim() || '',
          stock: columns[3]?.textContent.trim() || ''
        };
      }).filter(item => item !== null);
    });
    
    console.log('Resultados encontrados:', results.length);
    console.log(results);
    
    console.log('Prueba completada con éxito');
  } catch (error) {
    console.error('Error durante la prueba:', error);
  } finally {
    await browser.close();
  }
}

// Ejecutar la prueba
testWithPuppeteer()
  .then(() => console.log('Prueba finalizada'))
  .catch(err => console.error('Error en la prueba:', err));