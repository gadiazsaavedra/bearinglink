# 🏷️ Sistema de Versiones - BearingLink

## Estructura de Versiones

### Formato: `v1.0.0 (2025-01-02) Build #1`
- **Major.Minor.Patch**
- **Fecha de build**
- **Número de build incremental**

## Uso del Sistema

### 1. Build Automático (Patch)
```bash
./scripts/build-with-version.sh
```
**Resultado:** `1.0.0 → 1.0.1`

### 2. Build Minor (Nuevas funcionalidades)
```bash
./scripts/build-with-version.sh minor "Agregado escáner mejorado"
```
**Resultado:** `1.0.5 → 1.1.0`

### 3. Build Major (Cambios importantes)
```bash
./scripts/build-with-version.sh major "Versión 2.0 con nueva arquitectura"
```
**Resultado:** `1.5.3 → 2.0.0`

### 4. Solo Incrementar Versión (sin build)
```bash
node scripts/increment-version.js patch "Corrección de bugs"
node scripts/increment-version.js minor "Nueva funcionalidad"
node scripts/increment-version.js major "Cambio mayor"
```

## Archivos Afectados

### Automáticamente actualizados:
- ✅ `version.json` - Archivo principal de versión
- ✅ `frontend/package.json` - Versión del frontend
- ✅ `backend/package.json` - Versión del backend

### Contenido de `version.json`:
```json
{
  "version": "1.0.0",
  "buildDate": "2025-01-02",
  "buildNumber": 1,
  "releaseNotes": "Versión inicial de BearingLink"
}
```

## Integración en la Aplicación

### Frontend
- **Componente VersionInfo** muestra la versión en la esquina
- **Tooltip** con información detallada
- **Posición configurable**

### Uso en componentes:
```jsx
import VersionInfo from './components/VersionInfo';

// En cualquier componente
<VersionInfo position="bottom-right" />
```

## Flujo de Trabajo Recomendado

### Para Desarrollo Diario:
```bash
# Cada vez que hagas cambios menores
./scripts/build-with-version.sh
```

### Para Nuevas Funcionalidades:
```bash
# Cuando agregues funcionalidades nuevas
./scripts/build-with-version.sh minor "Agregado sistema de reportes"
```

### Para Versiones Mayores:
```bash
# Para cambios arquitectónicos importantes
./scripts/build-with-version.sh major "BearingLink 2.0 - Nueva interfaz"
```

## Ventajas del Sistema

### ✅ Automático
- Incremento automático en cada build
- Fecha automática
- Número de build incremental

### ✅ Flexible
- Control manual para minor/major
- Notas de release personalizables
- Múltiples archivos sincronizados

### ✅ Visible
- Versión mostrada en la aplicación
- Información detallada en tooltip
- Fácil identificación de builds

### ✅ Trazable
- Historial completo en version.json
- Sincronización con package.json
- Notas de cada release

## Ejemplos de Progresión

### Desarrollo Normal:
```
v1.0.0 → v1.0.1 → v1.0.2 → v1.0.3 → v1.0.4
```

### Con Funcionalidades:
```
v1.0.4 → v1.1.0 → v1.1.1 → v1.1.2 → v1.2.0
```

### Con Cambios Mayores:
```
v1.5.3 → v2.0.0 → v2.0.1 → v2.0.2 → v2.1.0
```

## Distribución

El script `build-with-version.sh` crea una carpeta `dist/` con:
- ✅ Código compilado
- ✅ Información de versión
- ✅ Scripts de despliegue
- ✅ Documentación

## Comandos Rápidos

```bash
# Ver versión actual
cat version.json

# Build rápido
./scripts/build-with-version.sh

# Build con notas
./scripts/build-with-version.sh patch "Corrección de bug en login"

# Ayuda
./scripts/build-with-version.sh --help
```