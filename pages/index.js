
import { useState } from 'react';
import Router from 'next/router';

export default function Home() {
  const [room, setRoom] = useState('');
  async function createRoom() {
    const res = await fetch('/api/rooms', { method: 'POST' });
    const data = await res.json();
    Router.push(`/room/${data.roomId}`);
  }
  function joinRoom(e) {
    e.preventDefault();
    if (!room) return;
    Router.push(`/room/${room}`);
  }
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-slate-800/60 backdrop-blur-md rounded-2xl p-8 w-full max-w-3xl">
        <h1 className="text-3xl font-semibold mb-4">ShareFiles — rooms for any files</h1>
        <p className="mb-6 text-slate-300">Upload files up to <strong>100MB</strong>. Create a room and share the link with others.</p>
        <div className="flex gap-3">
          <button onClick={createRoom} className="px-4 py-2 bg-indigo-600 rounded-md">Create new room</button>
          <form onSubmit={joinRoom} className="flex gap-2">
            <input value={room} onChange={e=>setRoom(e.target.value)} placeholder="Enter room id" className="px-3 py-2 rounded-md text-black"/>
            <button type="submit" className="px-3 py-2 bg-slate-200 text-black rounded-md">Join</button>
          </form>
        </div>
      </div>
    </div>
  );
}
