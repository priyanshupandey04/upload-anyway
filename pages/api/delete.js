
import fs from 'fs';
import path from 'path';
import { deleteFile } from '../../lib/db';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { room, fileId, fileName } = req.body || {};
  if (!room || !fileId || !fileName) return res.status(400).json({ error: 'room,fileId,fileName required' });
  const removed = deleteFile(room, fileId);
  if (!removed) return res.status(404).json({ error: 'not found in db' });
  const full = path.join(process.cwd(), 'uploads', room, fileName);
  try {
    if (fs.existsSync(full)) fs.unlinkSync(full);
  } catch (e) {
    console.error('unlink error', e);
  }
  res.json({ ok: true });
}
