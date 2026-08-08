import express from 'express';
import multer from 'multer';
import { uploadFileController } from '../controllers/storage.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', requireAuth, upload.single('file'), uploadFileController);

export default router;
