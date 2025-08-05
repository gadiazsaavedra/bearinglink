const express = require('express');
const multer = require('multer');
const fs = require('fs');
const importController = require('../controllers/importController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './src/data/uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
  }
});

// File filter to validate file types
const fileFilter = (req, file, cb) => {
  // Check file type
  if (
    file.mimetype === 'application/vnd.ms-excel' || // .xls
    file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || // .xlsx
    file.mimetype === 'text/csv' || // .csv
    file.mimetype === 'text/plain' || // .txt
    file.originalname.endsWith('.xls') ||
    file.originalname.endsWith('.xlsx') ||
    file.originalname.endsWith('.csv') ||
    file.originalname.endsWith('.txt')
  ) {
    cb(null, true);
  } else {
    cb(new Error('Formato de archivo no soportado. Use XLS, XLSX, CSV o TXT.'), false);
  }
};

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter
});

// Import routes (admin only)
router.post(
  '/excel',
  authenticate,
  authorize('admin'),
  upload.single('file'),
  (req, res, next) => {
    // Check if file is Excel format (xls or xlsx)
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const filename = req.file.originalname.toLowerCase();
    if (filename.endsWith('.xls') || filename.endsWith('.xlsx')) {
      return importController.importFromExcel(req, res, next);
    } else {
      // Delete the file if it's not an Excel file
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'El archivo debe ser formato Excel (.xls o .xlsx)' });
    }
  }
);

router.post(
  '/text',
  authenticate,
  authorize('admin'),
  upload.single('file'),
  importController.importFromText
);

module.exports = router;