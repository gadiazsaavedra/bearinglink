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
  Tabs,
  Tab,
  Paper,
  TextField,
  CircularProgress,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import KeyboardIcon from '@mui/icons-material/Keyboard';
import Quagga from 'quagga';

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

const QuaggaScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  
  const scannerRef = useRef(null);
  
  // Iniciar el escáner
  const startScanner = () => {
    if (!scannerRef.current) return;
    
    setIsScanning(true);
    setError('');
    
    Quagga.init({
      inputStream: {
        name: "Live",
        type: "LiveStream",
        target: scannerRef.current,
        constraints: {
          facingMode: "environment", // Usar cámara trasera
          width: { min: 640 },
          height: { min: 480 },
          aspectRatio: { min: 1, max: 2 }
        },
      },
      locator: {
        patchSize: "medium",
        halfSample: true
      },
      numOfWorkers: 2,
      frequency: 10,
      decoder: {
        readers: [
          "code_128_reader",
          "ean_reader",
          "ean_8_reader",
          "code_39_reader",
          "code_39_vin_reader",
          "upc_reader",
          "upc_e_reader"
        ],
        debug: {
          showCanvas: true,
          showPatches: true,
          showFoundPatches: true,
          showSkeleton: true,
          showLabels: true,
          showPatchLabels: true,
          showRemainingPatchLabels: true,
        }
      },
      locate: true
    }, function(err) {
      if (err) {
        console.error("Error iniciando Quagga:", err);
        setError(`Error al iniciar el escáner: ${err}`);
        setIsScanning(false);
        return;
      }
      
      console.log("Quagga iniciado correctamente");
      
      // Comenzar a escanear
      Quagga.start();
      
      // Evento cuando se detecta un código de barras
      Quagga.onDetected((result) => {
        if (result && result.codeResult) {
          const code = result.codeResult.code;
          console.log("Código detectado:", code);
          
          // Reproducir sonido de éxito
          try {
            const audio = new Audio();
            audio.src = 'data:audio/mp3;base64,SUQzBAAAAAABEVRYWFgAAAAtAAADY29tbWVudABCaWdTb3VuZEJhbmsuY29tIC8gTGFTb25vdGhlcXVlLm9yZwBURU5DAAAAHQAAA1N3aXRjaCBQbHVzIMKpIE5DSCBTb2Z0d2FyZQBUSVQyAAAABgAAAzIyMzUAVFNTRQAAAA8AAANMYXZmNTcuODMuMTAwAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
            audio.play().catch(e => console.log('No se pudo reproducir el sonido'));
          } catch (e) {
            console.log('Error al reproducir sonido:', e);
          }
          
          // Detener el escáner
          stopScanner();
          
          // Cerrar el diálogo
          setOpen(false);
          
          // Llamar al callback
          if (onScan) {
            onScan(code);
          }
        }
      });
      
      setIsScanning(false);
    });
  };
  
  // Detener el escáner
  const stopScanner = () => {
    try {
      Quagga.stop();
    } catch (e) {
      console.error("Error al detener Quagga:", e);
    }
  };
  
  // Manejar cambio de pestaña
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    
    if (newValue === 0) {
      // Si cambiamos a la pestaña de cámara, iniciar el escáner
      setTimeout(() => {
        startScanner();
      }, 300);
    } else {
      // Si cambiamos a la pestaña manual, detener el escáner
      stopScanner();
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
  
  // Iniciar el escáner cuando se abre el diálogo y estamos en la pestaña de cámara
  useEffect(() => {
    if (open && tabValue === 0) {
      setTimeout(() => {
        startScanner();
      }, 500);
    }
    
    return () => {
      stopScanner();
    };
  }, [open, tabValue]);
  
  const handleOpen = () => {
    setError('');
    setManualCode('');
    setOpen(true);
  };
  
  const handleClose = () => {
    stopScanner();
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
              {isScanning && (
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
              
              <div
                ref={scannerRef}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                }}
              />
            </Box>
            
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 2 }}>
              Coloca el código de barras dentro del recuadro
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
                stopScanner();
                setTimeout(() => {
                  startScanner();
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

export default QuaggaScanner;