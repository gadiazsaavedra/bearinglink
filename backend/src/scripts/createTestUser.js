require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createTestUser() {
  try {
    // Conectar a la base de datos
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bearinglink');
    console.log('MongoDB Connected');
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ username: 'test' });
    
    if (existingUser) {
      console.log('El usuario de prueba ya existe');
      return;
    }
    
    // Crear usuario de prueba
    const testUser = new User({
      username: 'test',
      password: 'test123',
      name: 'Usuario de Prueba',
      role: 'user',
      isActive: true
    });
    
    await testUser.save();
    console.log('Usuario de prueba creado con éxito:');
    console.log('- Username: test');
    console.log('- Password: test123');
    
  } catch (error) {
    console.error('Error al crear usuario de prueba:', error);
  } finally {
    mongoose.disconnect();
  }
}

createTestUser();