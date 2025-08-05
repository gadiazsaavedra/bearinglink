import React, { useState, useEffect } from 'react';
import { Box, Typography, Chip, Tooltip } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';

const VersionInfo = ({ position = 'bottom-right' }) => {
  const [versionInfo, setVersionInfo] = useState(null);

  useEffect(() => {
    // En desarrollo, intentar cargar desde el archivo local
    // En producción, esto debería venir del backend o estar embebido
    fetch('/version.json')
      .then(response => response.json())
      .then(data => setVersionInfo(data))
      .catch(() => {
        // Fallback si no se puede cargar el archivo
        setVersionInfo({
          version: '1.0.0',
          buildDate: new Date().toISOString().split('T')[0],
          buildNumber: 1
        });
      });
  }, []);

  if (!versionInfo) return null;

  const positionStyles = {
    'bottom-right': {
      position: 'fixed',
      bottom: 16,
      right: 16,
      zIndex: 1000
    },
    'bottom-left': {
      position: 'fixed',
      bottom: 16,
      left: 16,
      zIndex: 1000
    },
    'top-right': {
      position: 'fixed',
      top: 16,
      right: 16,
      zIndex: 1000
    },
    'inline': {
      display: 'inline-block'
    }
  };

  return (
    <Box sx={positionStyles[position]}>
      <Tooltip 
        title={
          <Box>
            <Typography variant="body2">
              <strong>Versión:</strong> {versionInfo.version}
            </Typography>
            <Typography variant="body2">
              <strong>Fecha:</strong> {versionInfo.buildDate}
            </Typography>
            <Typography variant="body2">
              <strong>Build:</strong> #{versionInfo.buildNumber}
            </Typography>
            {versionInfo.releaseNotes && (
              <Typography variant="body2">
                <strong>Notas:</strong> {versionInfo.releaseNotes}
              </Typography>
            )}
          </Box>
        }
        arrow
      >
        <Chip
          icon={<InfoIcon />}
          label={`v${versionInfo.version}`}
          size="small"
          variant="outlined"
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(4px)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 1)',
            }
          }}
        />
      </Tooltip>
    </Box>
  );
};

export default VersionInfo;