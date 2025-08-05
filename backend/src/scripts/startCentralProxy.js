const { spawn } = require('child_process');
const path = require('path');

// Ruta al script de Python
const pythonScriptPath = path.join(__dirname, 'centralApiProxy.py');

// Iniciar el servidor proxy
console.log('Iniciando el servidor proxy para la API de casa central...');
const pythonProcess = spawn('python', [pythonScriptPath]);

// Manejar la salida estándar
pythonProcess.stdout.on('data', (data) => {
  console.log(`Salida del proxy: ${data}`);
});

// Manejar la salida de error
pythonProcess.stderr.on('data', (data) => {
  console.error(`Error del proxy: ${data}`);
});

// Manejar el cierre del proceso
pythonProcess.on('close', (code) => {
  console.log(`El proceso del proxy finalizó con código: ${code}`);
});

// Manejar señales de terminación
process.on('SIGINT', () => {
  console.log('Deteniendo el servidor proxy...');
  pythonProcess.kill('SIGINT');
  process.exit();
});

process.on('SIGTERM', () => {
  console.log('Deteniendo el servidor proxy...');
  pythonProcess.kill('SIGTERM');
  process.exit();
});