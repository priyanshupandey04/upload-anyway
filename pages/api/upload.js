
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';
import { addFile } from '../../lib/db';
import { nanoid } from 'nanoid';

export const config = {
  api: {
    bodyParser: false,
  },
};

const MAX_BYTES = 100 * 1024 * 1024; // 100 MB

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const roomId = req.query.room;
  if (!roomId) return res.status(400).json({ error: 'room query required' });

  const form = new formidable.IncomingForm({ multiples: false, maxFileSize: MAX_BYTES });
  const uploadDir = path.join(process.cwd(), 'uploads', roomId);
  fs.mkdirSync(uploadDir, { recursive: true });

  form.parse(req, (err, fields, files) => {
    if (err) {
      console.error('formidable error', err);
      return res.status(400).json({ error: err.message || 'upload error' });
    }
    if (!files.file) return res.status(400).json({ error: 'no file' });
    const file = files.file;
    const id = nanoid(10);
    const ext = path.extname(file.originalFilename || file.newFilename || '');
    const safeName = `${id}${ext}`;
    const dest = path.join(uploadDir, safeName);
    fs.copyFileSync(file.filepath, dest);
    const meta = {
      id,
      originalName: file.originalFilename || 'file',
      size: file.size,
      mime: file.mimetype || 'application/octet-stream',
      url: `/api/file?room=${roomId}&name=${encodeURIComponent(safeName)}`,
      uploadedAt: Date.now()
    };
    addFile(roomId, meta);
    res.status(201).json(meta);
  });
}
