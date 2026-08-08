import { uploadFile } from '../services/storage.service.js';

export async function uploadFileController(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Aucun fichier reçu.' });
  }

  const url = await uploadFile(req.file.buffer, req.file.originalname, req.file.mimetype);
  res.json({ url });
}
