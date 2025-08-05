import React, { useState, useEffect } from 'react';
import { useZxing } from 'react-zxing';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

const BarcodeScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [cameraPermission, setCameraPermission] = useState('prompt'); // 'prompt', 'granted', 'denied'
  
  // Verificar permisos de cámara cuando se abre el diálogo
  useEffect(() => {
    if (open) {
      checkCameraPermission();
    }
  }, [open]);
  
  const checkCameraPermission = async () => {
    try {
      // Verificar si el navegador soporta la API de permisos
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: 'camera' });
        setCameraPermission(result.state);
        
        result.onchange = () => {
          setCameraPermission(result.state);
        };
      } else {
        // Navegadores que no soportan la API de permisos
        // Intentaremos solicitar acceso directamente
        requestCameraAccess();
      }
    } catch (err) {
      console.error('Error checking camera permission:', err);
      // Intentar solicitar acceso directamente
      requestCameraAccess();
    }
  };
  
  const requestCameraAccess = async () => {
    try {
      // Intentar con configuración específica para mejorar compatibilidad
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user', // Usar cámara frontal primero (mejor para pruebas en Mac)
          width: { min: 640, ideal: 1280, max: 1920 },
          height: { min: 480, ideal: 720, max: 1080 }
        },
        audio: false
      });
      
      // Mostrar la cámara en la consola para depuración
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      console.log('Cámaras disponibles:', videoDevices);
      
      // Detener el stream para no mantenerlo activo innecesariamente
      stream.getTracks().forEach(track => track.stop());
      
      setCameraPermission('granted');
    } catch (err) {
      console.error('Error requesting camera access:', err);
      setCameraPermission('denied');
      setError(`No se pudo acceder a la cámara: ${err.message}. Por favor, otorga permisos desde la configuración de tu navegador.`);
    }
  };
  
  const { ref } = useZxing({
    onDecodeResult(result) {
      const scannedCode = result.getText();
      setOpen(false);
      if (onScan) {
        onScan(scannedCode);
      }
    },
    onError(error) {
      console.error('Error al escanear:', error);
      setError('Error al acceder a la cámara. Asegúrate de dar permisos.');
      // Intentar solicitar permisos nuevamente
      requestCameraAccess();
    },
    constraints: {
      facingMode: 'user', // Usar cámara frontal primero (mejor para pruebas en Mac)
      width: { min: 640, ideal: 1280, max: 1920 },
      height: { min: 480, ideal: 720, max: 1080 }
    },
    timeBetweenDecodingAttempts: 300,
    tryHarder: true,
  });

  const handleOpen = async () => {
    setError('');
    setOpen(true);
    
    // Si los permisos están denegados, mostrar mensaje de error
    if (cameraPermission === 'denied') {
      setError('El acceso a la cámara está bloqueado. Por favor, habilita el permiso en la configuración de tu navegador.');
    }
    // Si los permisos no están concedidos, intentar solicitarlos
    else if (cameraPermission !== 'granted') {
      await requestCameraAccess();
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Button
        variant="contained"
        color="primary"
        startIcon={<QrCodeScannerIcon />}
        onClick={handleOpen}
      >
        {buttonText}
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{dialogTitle}</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          {cameraPermission === 'denied' && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              El acceso a la cámara está bloqueado. Por favor, habilita el permiso en la configuración de tu navegador.
            </Alert>
          )}
          
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: 0,
              paddingBottom: '75%', // 4:3 aspect ratio
              overflow: 'hidden',
              borderRadius: 1,
              bgcolor: 'black',
            }}
          >
            {cameraPermission !== 'denied' && (
              <video
                ref={ref}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
                playsInline // Importante para iOS
                autoPlay // Importante para iniciar la cámara automáticamente
              />
            )}
            
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '80%',
                height: '40%',
                border: '2px solid #4caf50',
                borderRadius: 1,
                boxShadow: '0 0 0 1000px rgba(0, 0, 0, 0.5)',
                boxSizing: 'border-box',
              }}
            />
          </Box>
          
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
            Coloca el código de barras dentro del recuadro verde
          </Typography>
          
          {cameraPermission === 'prompt' && (
            <Box sx={{ mt: 2, textAlign: 'center' }}>
              <Button 
                variant="contained" 
                color="primary"
                onClick={requestCameraAccess}
              >
                Permitir acceso a la cámara
              </Button>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BarcodeScanner;