# Instrucciones de Despliegue para BearingLink

Este documento describe los pasos necesarios para desplegar BearingLink en un entorno de producción.

## Requisitos Previos

- Node.js (v14 o superior)
- MongoDB (v4.4 o superior)
- Servidor web (Nginx o Apache) para proxy inverso (opcional)
- Certificado SSL para HTTPS (recomendado)

## Pasos para el Despliegue

### 1. Configuración del Entorno

1. Clonar el repositorio:
   ```bash
   git clone <url-del-repositorio>
   cd bearingLink
   ```

2. Configurar variables de entorno:
   ```bash
   cp backend/.env.production backend/.env
   # Editar el archivo .env con la configuración adecuada
   ```

3. Instalar dependencias:
   ```bash
   # Backend
   cd backend
   npm install --production
   
   # Frontend
   cd ../frontend
   npm install --production
   ```

### 2. Configuración de la Base de Datos

1. Asegurarse de que MongoDB esté en ejecución:
   ```bash
   sudo systemctl status mongod
   # Si no está en ejecución:
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

2. Crear usuario administrador:
   ```bash
   cd backend
   npm run create-admin
   ```

### 3. Construcción del Frontend

```bash
cd frontend
npm run build
```

### 4. Despliegue

#### Opción 1: Despliegue Simple

```bash
cd backend
npm run start:prod
```

#### Opción 2: Despliegue con PM2 (recomendado)

1. Instalar PM2:
   ```bash
   npm install -g pm2
   ```

2. Iniciar la aplicación:
   ```bash
   cd backend
   pm2 start src/index.js --name bearinglink
   pm2 save
   pm2 startup
   ```

### 5. Configuración del Servidor Web (Opcional)

#### Nginx

```nginx
server {
    listen 80;
    server_name bearinglink.example.com;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 6. Configuración de SSL (Recomendado)

Utilizar Certbot para obtener un certificado SSL gratuito:

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d bearinglink.example.com
```

### 7. Tareas Programadas

Las tareas programadas se inician automáticamente en modo producción:
- Sincronización diaria con casa central (2 AM)
- Generación de alertas de stock bajo (cada 4 horas)
- Generación de alertas de stock en casa central (cada 6 horas)

### 8. Verificación

1. Verificar que la aplicación esté en ejecución:
   ```bash
   curl http://localhost:5001/api
   ```

2. Acceder a la aplicación web:
   - http://bearinglink.example.com (o la URL configurada)
   - Iniciar sesión con el usuario administrador creado

### 9. Mantenimiento

- **Logs**: Los logs se encuentran en la salida estándar o en los logs de PM2
- **Backups**: Configurar backups regulares de la base de datos MongoDB
- **Actualizaciones**: Para actualizar la aplicación, hacer pull del repositorio y reiniciar el servicio

## Solución de Problemas

- **Error de conexión a MongoDB**: Verificar que MongoDB esté en ejecución y que la URL de conexión sea correcta
- **Error de permisos**: Verificar que el usuario tenga permisos para acceder a los archivos y directorios
- **Error de puerto**: Verificar que el puerto 5001 no esté siendo utilizado por otra aplicación