import React, { useEffect, useState } from 'react';
import QuaggaScanner from './QuaggaScanner';
import SafariScanner from './SafariScanner';

// Componente que detecta el navegador y carga el escáner adecuado
const BrowserDetectScanner = (props) => {
  const [isSafariIOS, setIsSafariIOS] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    // Detectar si es cualquier navegador en iOS
    const ua = window.navigator.userAgent;
    const iOS = !!ua.match(/iPad/i) || !!ua.match(/iPhone/i);
    
    // En iOS, todos los navegadores usan el motor WebKit de Safari
    // y tienen las mismas limitaciones con getUserMedia
    setIsSafariIOS(iOS);
    setIsLoaded(true);
    
    console.log('Navegador detectado:', { 
      userAgent: ua, 
      isIOS: iOS, 
      usingSafeScanner: iOS 
    });
  }, []);
  
  if (!isLoaded) {
    return null; // Esperar a que se detecte el navegador
  }
  
  // Usar el escáner adecuado según el navegador
  return isSafariIOS ? <SafariScanner {...props} /> : <QuaggaScanner {...props} />;
};

export default BrowserDetectScanner;