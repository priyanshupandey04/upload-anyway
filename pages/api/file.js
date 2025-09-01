
import fs from 'fs';
import path from 'path';
export default function handler(req, res) {
  const room = req.query.room;
  const name = req.query.name;
  if (!room || !name) return res.status(400).json({ error: 'room and name required' });
  const full = path.join(process.cwd(), 'uploads', room, decodeURIComponent(name));
  if (!fs.existsSync(full)) return res.status(404).json({ error: 'not found' });
  const stat = fs.statSync(full);
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Content-Disposition', `inline; filename="${path.basename(full)}"`);
  const stream = fs.createReadStream(full);
  stream.pipe(res);
}
