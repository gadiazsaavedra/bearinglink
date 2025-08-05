require('dotenv').config();
const centralApiService = require('../services/centralApiService');

async function testCentralWithProxy() {
  try {
    console.log('Probando integración con casa central a través del proxy...');
    
    // Paso 1: Probar login
    console.log('\n1. Probando login...');
    const loginResult = await centralApiService.login();
    console.log('Resultado de login:', loginResult.success ? 'ÉXITO' : 'ERROR');
    
    if (!loginResult.success) {
      console.error('Error al iniciar sesión:', loginResult.error);
      return;
    }
    
    // Paso 2: Buscar un producto específico
    console.log('\n2. Buscando un producto específico...');
    const searchResult = await centralApiService.searchProductByCode('6203');
    console.log('Resultado de búsqueda:', searchResult.success ? 'ÉXITO' : 'ERROR');
    
    if (searchResult.success) {
      console.log(`Se encontraron ${searchResult.results.length} resultados:`);
      console.log(searchResult.results);
    } else {
      console.error('Error al buscar producto:', searchResult.error);
    }
    
    // Paso 3: Obtener todos los productos
    console.log('\n3. Obteniendo todos los productos...');
    const allProductsResult = await centralApiService.getAllProducts();
    console.log('Resultado de obtener todos los productos:', allProductsResult.success ? 'ÉXITO' : 'ERROR');
    
    if (allProductsResult.success) {
      console.log(`Se encontraron ${allProductsResult.results.length} productos en total`);
      console.log('Primeros 3 productos:');
      console.log(allProductsResult.results.slice(0, 3));
    } else {
      console.error('Error al obtener todos los productos:', allProductsResult.error);
    }
    
    console.log('\nPrueba de integración completada con éxito');
  } catch (error) {
    console.error('Error inesperado durante la prueba:', error);
  }
}

// Ejecutar la prueba
testCentralWithProxy()
  .then(() => {
    console.log('Prueba finalizada');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error en la prueba:', err);
    process.exit(1);
  });