import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Alert,
  CircularProgress,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

// Importamos la biblioteca ZXing directamente
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from '@zxing/library';

const StableScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const streamRef = useRef(null);
  
  // Función para iniciar la cámara con configuración optimizada
  const startCamera = async () => {
    try {
      setIsInitializing(true);
      setError('');
      
      // Detener cualquier stream anterior
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      // Configuración optimizada para la cámara
      const constraints = {
        video: {
          facingMode: 'environment', // Usar cámara trasera
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 15 }, // Reducir para mejor rendimiento
          focusMode: 'continuous' // Enfoque continuo
        }
      };
      
      console.log('Solicitando acceso a la cámara...');
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Acceso a la cámara concedido');
      
      // Guardar referencia al stream
      streamRef.current = mediaStream;
      
      // Asignar el stream al elemento de video
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        
        // Esperar a que el video esté listo
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata cargada');
          videoRef.current.play()
            .then(() => {
              console.log('Video reproduciendo');
              // Iniciar el escáner después de un breve retraso
              setTimeout(() => {
                startScanner();
                setIsInitializing(false);
              }, 1000);
            })
            .catch(err => {
              console.error('Error al reproducir video:', err);
              setError(`Error al iniciar la cámara: ${err.message}`);
              setIsInitializing(false);
            });
        };
      }
    } catch (err) {
      console.error('Error al acceder a la cámara:', err);
      setError(`Error al acceder a la cámara: ${err.message}`);
      setIsInitializing(false);
    }
  };
  
  // Función para iniciar el escáner
  const startScanner = () => {
    try {
      // Configurar las pistas para el escáner
      const hints = new Map();
      // Formatos de códigos de barras a detectar
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.CODE_39,
        BarcodeFormat.CODE_128,
        BarcodeFormat.QR_CODE
      ]);
      // Intentar más veces antes de fallar
      hints.set(DecodeHintType.TRY_HARDER, true);
      
      // Crear el lector con las pistas
      const codeReader = new BrowserMultiFormatReader(hints);
      scannerRef.current = codeReader;
      
      console.log('Iniciando escáner...');
      
      // Decodificar continuamente
      codeReader.decodeFromVideoDevice(
        undefined, 
        videoRef.current, 
        (result, error) => {
          if (result) {
            // Código detectado
            const scannedCode = result.getText();
            console.log('Código escaneado:', scannedCode);
            
            // Reproducir sonido de éxito
            try {
              const audio = new Audio();
              audio.src = '/sounds/beep.mp3';
              audio.play().catch(e => console.log('No se pudo reproducir el sonido'));
            } catch (e) {
              console.log('Error al reproducir sonido:', e);
            }
            
            // Detener el escáner y la cámara
            stopEverything();
            
            // Cerrar el diálogo
            setOpen(false);
            
            // Llamar al callback
            if (onScan) {
              onScan(scannedCode);
            }
          }
          
          if (error && !(error instanceof TypeError)) {
            // Solo registrar errores significativos
            console.log('Error de escaneo (normal durante la búsqueda):', error);
          }
        }
      );
    } catch (err) {
      console.error('Error al iniciar el escáner:', err);
      setError(`Error al iniciar el escáner: ${err.message}`);
    }
  };
  
  // Función para detener todo
  const stopEverything = () => {
    console.log('Deteniendo escáner y cámara...');
    
    // Detener el escáner
    if (scannerRef.current) {
      try {
        scannerRef.current.reset();
        scannerRef.current = null;
      } catch (e) {
        console.error('Error al detener el escáner:', e);
      }
    }
    
    // Detener el stream
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      } catch (e) {
        console.error('Error al detener el stream:', e);
      }
    }
    
    // Limpiar el video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };
  
  // Iniciar la cámara cuando se abre el diálogo
  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopEverything();
    }
    
    // Limpiar al desmontar
    return () => {
      stopEverything();
    };
  }, [open]);
  
  const handleOpen = () => {
    setError('');
    setOpen(true);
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
          
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              height: 0,
              paddingBottom: '75%',
              overflow: 'hidden',
              borderRadius: 1,
              bgcolor: 'black',
            }}
          >
            {isInitializing && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 10,
                }}
              >
                <CircularProgress color="success" />
              </Box>
            )}
            
            <video
              ref={videoRef}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
              autoPlay
              playsInline
              muted
            />
            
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
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button 
            onClick={() => {
              // Reiniciar la cámara y el escáner
              stopEverything();
              setTimeout(() => {
                startCamera();
              }, 500);
            }}
            color="primary"
          >
            Reiniciar cámara
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default StableScanner;