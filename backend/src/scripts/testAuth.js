require('dotenv').config();
const axios = require('axios');

async function testAuth() {
  try {
    console.log('Probando autenticación...');
    
    // Intentar login con usuario de prueba
    console.log('\n1. Intentando login con usuario de prueba:');
    const loginResponse = await axios.post('http://localhost:5002/api/auth/login', {
      username: 'test',
      password: 'test123'
    });
    
    console.log('Login exitoso!');
    console.log('Token:', loginResponse.data.token.substring(0, 20) + '...');
    console.log('Usuario:', loginResponse.data.user);
    
    // Usar el token para obtener el perfil
    console.log('\n2. Obteniendo perfil con el token:');
    const profileResponse = await axios.get('http://localhost:5002/api/auth/profile', {
      headers: {
        Authorization: `Bearer ${loginResponse.data.token}`
      }
    });
    
    console.log('Perfil obtenido exitosamente:');
    console.log(profileResponse.data);
    
    console.log('\nPrueba de autenticación completada con éxito');
  } catch (error) {
    console.error('Error en la prueba de autenticación:');
    if (error.response) {
      console.error(`Status: ${error.response.status}`);
      console.error('Datos:', error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testAuth();