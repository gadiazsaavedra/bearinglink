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
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

// Importamos la biblioteca ZXing directamente
import { BrowserMultiFormatReader } from '@zxing/library';

const BasicScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  
  // Función para iniciar la cámara
  const startCamera = async () => {
    try {
      setError('');
      
      // Intentar obtener acceso a la cámara
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      // Asignar el stream al elemento de video
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        
        // Iniciar el escáner después de que el video esté listo
        videoRef.current.onloadedmetadata = () => {
          startScanner(mediaStream);
        };
      }
    } catch (err) {
      console.error('Error al acceder a la cámara:', err);
      setError(`Error al acceder a la cámara: ${err.message}`);
    }
  };
  
  // Función para iniciar el escáner
  const startScanner = (mediaStream) => {
    try {
      const codeReader = new BrowserMultiFormatReader();
      
      // Decodificar continuamente
      codeReader.decodeFromVideoDevice(
        undefined, 
        videoRef.current, 
        (result, error) => {
          if (result) {
            // Código detectado
            const scannedCode = result.getText();
            console.log('Código escaneado:', scannedCode);
            
            // Detener el escáner y la cámara
            stopCamera();
            
            // Cerrar el diálogo
            setOpen(false);
            
            // Llamar al callback
            if (onScan) {
              onScan(scannedCode);
            }
          }
          
          if (error && !(error instanceof TypeError)) {
            // Ignoramos errores de tipo TypeError que son normales durante el escaneo
            console.error('Error al escanear:', error);
          }
        }
      );
    } catch (err) {
      console.error('Error al iniciar el escáner:', err);
      setError(`Error al iniciar el escáner: ${err.message}`);
    }
  };
  
  // Función para detener la cámara
  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };
  
  // Iniciar la cámara cuando se abre el diálogo
  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
    
    // Limpiar al desmontar
    return () => {
      stopCamera();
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
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BasicScanner;