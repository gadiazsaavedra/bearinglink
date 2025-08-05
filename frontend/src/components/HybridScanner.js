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
  TextField,
  Tabs,
  Tab,
  Paper,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import KeyboardIcon from '@mui/icons-material/Keyboard';

// Importamos la biblioteca ZXing directamente
import { BrowserMultiFormatReader, BarcodeFormat, DecodeHintType } from '@zxing/library';

// Componente TabPanel para las pestañas
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`scanner-tabpanel-${index}`}
      aria-labelledby={`scanner-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const HybridScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [isInitializing, setIsInitializing] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [manualCode, setManualCode] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const streamRef = useRef(null);
  
  // Detectar si es un dispositivo móvil
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
      setIsMobile(isMobileDevice);
      // En móviles, empezar con la pestaña de cámara
      // En desktop, empezar con la pestaña manual
      setTabValue(isMobileDevice ? 0 : 1);
    };
    
    checkMobile();
  }, []);
  
  // Función para iniciar la cámara con configuración optimizada
  const startCamera = async () => {
    if (tabValue !== 0) return; // Solo iniciar si estamos en la pestaña de cámara
    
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
          facingMode: isMobile ? 'environment' : 'user', // Cámara trasera en móviles, frontal en desktop
          width: { ideal: 1280 },
          height: { ideal: 720 },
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
            
            // Detener el escáner y la cámara
            stopEverything();
            
            // Cerrar el diálogo
            setOpen(false);
            
            // Llamar al callback
            if (onScan) {
              onScan(scannedCode);
            }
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
  
  // Manejar cambio de pestaña
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    
    if (newValue === 0) {
      // Si cambiamos a la pestaña de cámara, iniciarla
      startCamera();
    } else {
      // Si cambiamos a la pestaña manual, detener la cámara
      stopEverything();
    }
  };
  
  // Manejar envío del código manual
  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualCode.trim() && onScan) {
      setOpen(false);
      onScan(manualCode.trim());
    }
  };
  
  // Iniciar la cámara cuando se abre el diálogo y estamos en la pestaña de cámara
  useEffect(() => {
    if (open && tabValue === 0) {
      startCamera();
    }
    
    // Limpiar al desmontar
    return () => {
      stopEverything();
    };
  }, [open, tabValue]);
  
  const handleOpen = () => {
    setError('');
    setManualCode('');
    setOpen(true);
  };
  
  const handleClose = () => {
    setOpen(false);
    stopEverything();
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
          <Paper sx={{ width: '100%', mb: 2 }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="fullWidth"
              indicatorColor="primary"
              textColor="primary"
            >
              <Tab icon={<QrCodeScannerIcon />} label="Cámara" />
              <Tab icon={<KeyboardIcon />} label="Manual" />
            </Tabs>
          </Paper>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          
          <TabPanel value={tabValue} index={0}>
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
          </TabPanel>
          
          <TabPanel value={tabValue} index={1}>
            <Box component="form" onSubmit={handleManualSubmit}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Ingresa el código manualmente:
              </Typography>
              
              <TextField
                autoFocus
                fullWidth
                label="Código"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                variant="outlined"
                margin="normal"
              />
              
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                <Button 
                  type="submit"
                  variant="contained" 
                  color="primary"
                  disabled={!manualCode.trim()}
                >
                  Aceptar
                </Button>
              </Box>
            </Box>
          </TabPanel>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          {tabValue === 0 && (
            <Button 
              onClick={() => {
                stopEverything();
                setTimeout(() => {
                  startCamera();
                }, 500);
              }}
              color="primary"
            >
              Reiniciar cámara
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default HybridScanner;