import { Router } from 'express';
import multer from 'multer';
import { ImportController } from '../controllers/import.controller.js';

const router = Router();
const controller = new ImportController();

// Config Multer memory storage and file size limits
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10) * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed.'));
    }
  },
});

router.post('/upload', upload.single('file'), controller.upload);
router.post('/process', controller.process);

export default router;
