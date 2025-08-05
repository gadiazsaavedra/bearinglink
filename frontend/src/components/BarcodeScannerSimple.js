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
  Alert,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

const BarcodeScannerSimple = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Escanear código de barras' }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  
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
    },
    constraints: {
      facingMode: 'user',
      width: { min: 640, ideal: 1280, max: 1920 },
      height: { min: 480, ideal: 720, max: 1080 }
    },
    timeBetweenDecodingAttempts: 300,
    tryHarder: true,
  });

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
              ref={ref}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
              playsInline
              autoPlay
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

export default BarcodeScannerSimple;