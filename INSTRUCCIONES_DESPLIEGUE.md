# 🚀 Instrucciones de Despliegue - BearingLink

## Scripts Disponibles

### 1. Iniciar BearingLink
```bash
./deploy-bearinglink.sh
```

**¿Qué hace este script?**
- ✅ Verifica todas las dependencias (Node.js, Python, MongoDB)
- ✅ Detiene procesos existentes para evitar conflictos
- ✅ Instala dependencias si es necesario
- ✅ Inicia MongoDB
- ✅ Inicia el proxy de integración (puerto 5004)
- ✅ Inicia el backend (puerto 5002)
- ✅ Inicia el frontend (puerto 3001)
- ✅ Verifica que todo esté funcionando correctamente
- ✅ Muestra las URLs de acceso
- ✅ Mantiene logs en tiempo real

### 2. Detener BearingLink
```bash
./stop-bearinglink.sh
```

**¿Qué hace este script?**
- 🛑 Detiene el frontend
- 🛑 Detiene el backend
- 🛑 Detiene el proxy
- 🛑 Limpia archivos PID
- 🛑 Verifica que todo esté detenido

## Uso Básico

### Para Iniciar BearingLink:
1. Abre Terminal
2. Navega al directorio de BearingLink:
   ```bash
   cd /Users/gustavo/Documents/develp/bearingLink
   ```
3. Ejecuta el script de despliegue:
   ```bash
   ./deploy-bearinglink.sh
   ```
4. Espera a ver el mensaje "¡BearingLink desplegado exitosamente!"
5. Accede a la aplicación en: `http://localhost:3001`

### Para Detener BearingLink:
1. En otra terminal (o presiona Ctrl+C en la terminal actual)
2. Ejecuta:
   ```bash
   ./stop-bearinglink.sh
   ```

## URLs de Acceso

- **PC Local**: `http://localhost:3001`
- **Dispositivos en la red**: `http://[IP-DE-TU-MAC]:3001`
- **API Backend**: `http://localhost:5002`
- **Proxy**: `http://localhost:5004`

## Solución de Problemas

### Si el script falla:
1. **Verifica dependencias**:
   ```bash
   node --version
   npm --version
   python3 --version
   brew services list | grep mongodb
   ```

2. **Revisa los logs**:
   - Backend: `backend/backend.log`
   - Frontend: `frontend/frontend.log`
   - Proxy: `backend/src/scripts/proxy.log`

3. **Reinicia completamente**:
   ```bash
   ./stop-bearinglink.sh
   sleep 5
   ./deploy-bearinglink.sh
   ```

### Puertos en uso:
Si algún puerto está ocupado, el script intentará detener los procesos automáticamente.

### MongoDB no inicia:
```bash
brew services restart mongodb-community
```

## Características del Script

- 🎨 **Interfaz colorida** para fácil lectura
- 🔍 **Verificación automática** de dependencias
- 🛡️ **Manejo de errores** robusto
- 📊 **Logs en tiempo real**
- 🔄 **Limpieza automática** de procesos existentes
- ✅ **Verificación de estado** de todos los componentes

## Para Instalación en Cliente

Copia toda la carpeta `bearingLink` al servidor del cliente y ejecuta:
```bash
./deploy-bearinglink.sh
```

El script se encargará de todo automáticamente.