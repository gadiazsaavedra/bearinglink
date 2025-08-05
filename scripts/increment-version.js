#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Función para obtener la fecha actual en formato YYYY-MM-DD
function getCurrentDate() {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

// Función para incrementar versión
function incrementVersion(version, type = 'patch') {
  const parts = version.split('.').map(Number);
  
  switch (type) {
    case 'major':
      parts[0]++;
      parts[1] = 0;
      parts[2] = 0;
      break;
    case 'minor':
      parts[1]++;
      parts[2] = 0;
      break;
    case 'patch':
    default:
      parts[2]++;
      break;
  }
  
  return parts.join('.');
}

// Función principal
function updateVersion() {
  const versionFile = path.join(__dirname, '../version.json');
  const frontendPackageFile = path.join(__dirname, '../frontend/package.json');
  const backendPackageFile = path.join(__dirname, '../backend/package.json');
  
  try {
    // Leer archivo de versión actual
    const versionData = JSON.parse(fs.readFileSync(versionFile, 'utf8'));
    
    // Obtener tipo de incremento desde argumentos de línea de comandos
    const args = process.argv.slice(2);
    const versionType = args[0] || 'patch'; // patch, minor, major
    const releaseNotes = args[1] || 'Actualización automática';
    
    // Incrementar versión
    const newVersion = incrementVersion(versionData.version, versionType);
    const currentDate = getCurrentDate();
    
    // Actualizar datos de versión
    const updatedVersionData = {
      version: newVersion,
      buildDate: currentDate,
      buildNumber: versionData.buildNumber + 1,
      releaseNotes: releaseNotes
    };
    
    // Escribir archivo de versión actualizado
    fs.writeFileSync(versionFile, JSON.stringify(updatedVersionData, null, 2));
    
    // Actualizar package.json del frontend
    if (fs.existsSync(frontendPackageFile)) {
      const frontendPackageData = JSON.parse(fs.readFileSync(frontendPackageFile, 'utf8'));
      frontendPackageData.version = newVersion;
      fs.writeFileSync(frontendPackageFile, JSON.stringify(frontendPackageData, null, 2));
    }
    
    // Actualizar package.json del backend
    if (fs.existsSync(backendPackageFile)) {
      const backendPackageData = JSON.parse(fs.readFileSync(backendPackageFile, 'utf8'));
      backendPackageData.version = newVersion;
      fs.writeFileSync(backendPackageFile, JSON.stringify(backendPackageData, null, 2));
    }
    
    console.log(`✅ Versión actualizada: ${versionData.version} → ${newVersion}`);
    console.log(`📅 Fecha: ${currentDate}`);
    console.log(`🔢 Build: ${updatedVersionData.buildNumber}`);
    console.log(`📝 Notas: ${releaseNotes}`);
    
    return updatedVersionData;
    
  } catch (error) {
    console.error('❌ Error al actualizar versión:', error.message);
    process.exit(1);
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  updateVersion();
}

module.exports = { updateVersion, incrementVersion };