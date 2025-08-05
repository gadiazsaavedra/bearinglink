import React, { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Alert,
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';

const SafariScanner = ({ onScan, buttonText = 'Escanear código', dialogTitle = 'Ingresar código' }) => {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  
  const handleOpen = () => {
    setCode('');
    setOpen(true);
  };
  
  const handleClose = () => {
    setOpen(false);
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim() && onScan) {
      onScan(code.trim());
      setOpen(false);
    }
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
          <Alert severity="info" sx={{ mb: 2 }}>
            El escáner de cámara no está disponible en iOS. Por favor, ingresa el código manualmente.
          </Alert>
          
          <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Ingresa el código manualmente:
            </Typography>
            
            <TextField
              autoFocus
              fullWidth
              label="Código"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              variant="outlined"
              margin="normal"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button 
            onClick={handleSubmit}
            variant="contained" 
            color="primary"
            disabled={!code.trim()}
          >
            Aceptar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SafariScanner;