const nodemailer = require('nodemailer');
const User = require('../models/User');
const Alert = require('../models/Alert');

// Configuración del transporte de correo
const createTransporter = () => {
  // En producción, usar configuración real
  if (process.env.NODE_ENV === 'production') {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  } 
  
  // En desarrollo, usar ethereal.email (servicio de prueba)
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: 'ethereal.user@ethereal.email', // Reemplazar con credenciales de prueba
      pass: 'ethereal.password', // Reemplazar con credenciales de prueba
    },
  });
};

// Enviar notificación por email
const sendEmailNotification = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    
    const info = await transporter.sendMail({
      from: `"BearingLink" <${process.env.EMAIL_FROM || 'noreply@bearinglink.com'}>`,
      to,
      subject,
      html,
    });
    
    console.log('Email enviado:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error al enviar email:', error);
    throw error;
  }
};

// Enviar notificaciones de alertas a administradores
const sendAlertNotifications = async (alert) => {
  try {
    // Obtener todos los usuarios administradores
    const admins = await User.find({ role: 'admin' });
    
    if (!admins || admins.length === 0) {
      console.log('No hay administradores para notificar');
      return;
    }
    
    // Preparar el contenido del email
    const subject = `Alerta: ${alert.type === 'low_stock' ? 'Stock Bajo' : 'Stock Disponible en Casa Central'}`;
    
    const html = `
      <h2>Alerta de Stock</h2>
      <p><strong>Tipo:</strong> ${alert.type === 'low_stock' ? 'Stock Bajo' : 'Stock Disponible en Casa Central'}</p>
      <p><strong>Código:</strong> ${alert.data.code}</p>
      <p><strong>Descripción:</strong> ${alert.data.description}</p>
      <p><strong>Stock Actual:</strong> ${alert.data.currentStock}</p>
      ${alert.type === 'low_stock' 
        ? `<p><strong>Stock Mínimo:</strong> ${alert.data.minStock}</p>` 
        : `<p><strong>Stock en Casa Central:</strong> ${alert.data.centralStock}</p>`}
      <p><strong>Mensaje:</strong> ${alert.message}</p>
      <p>Acceda al sistema para gestionar esta alerta.</p>
    `;
    
    // Enviar email a cada administrador
    for (const admin of admins) {
      if (admin.email) {
        await sendEmailNotification(admin.email, subject, html);
      }
    }
    
    return true;
  } catch (error) {
    console.error('Error al enviar notificaciones de alerta:', error);
    return false;
  }
};

module.exports = {
  sendEmailNotification,
  sendAlertNotifications,
};