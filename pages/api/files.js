
import { listFiles } from '../../lib/db';

export default function handler(req, res) {
  const room = req.query.room;
  if (!room) return res.status(400).json({ error: 'room required' });
  const files = listFiles(room).sort((a,b)=>b.uploadedAt - a.uploadedAt);
  res.json({ files });
}
