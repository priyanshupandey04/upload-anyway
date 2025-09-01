
import { nanoid } from 'nanoid';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const id = nanoid(10);
    res.status(201).json({ roomId: id, url: `/room/${id}` });
  } else {
    res.status(405).end();
  }
}
