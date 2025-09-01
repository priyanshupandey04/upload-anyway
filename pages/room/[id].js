
import { useRouter } from 'next/router';
import { useEffect, useState, useCallback } from 'react';
import useSWR from 'swr';
import Dropzone from 'react-dropzone';
import clsx from 'clsx';

const fetcher = (url)=>fetch(url).then(r=>r.json());

export default function Room() {
  const router = useRouter();
  const room = router.query.id;
  const { data, mutate } = useSWR(() => room ? `/api/files?room=${room}` : null, fetcher, { refreshInterval: 3000 });
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (!room) return;
    const file = acceptedFiles[0];
    if (!file) return;
    if (file.size > 100*1024*1024) {
      alert('File too big (max 100MB)');
      return;
    }
    const form = new FormData();
    form.append('file', file);
    setUploading(true);
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/upload?room=${room}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded/e.total)*100));
    };
    xhr.onload = async () => {
      setUploading(false);
      setProgress(0);
      if (xhr.status === 201) mutate();
      else alert('Upload failed');
    };
    xhr.send(form);
  }, [room, mutate]);

  async function doDelete(item) {
    if (!confirm('Delete this file?')) return;
    await fetch('/api/delete', {
      method: 'POST',
      headers:{'content-type':'application/json'},
      body: JSON.stringify({ room, fileId: item.id, fileName: item.url.split('/name=')[1] || (item.url.split('/').pop()) })
    });
    mutate();
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto bg-slate-800/60 p-6 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Room: <span className="text-indigo-300">{room}</span></h2>
          <div>
            <input className="px-2 py-1 rounded-md text-black" value={typeof window !== 'undefined' ? window.location.href : ''} readOnly />
          </div>
        </div>

        <Dropzone onDrop={onDrop} multiple={false} maxSize={100*1024*1024}>
          {({getRootProps, getInputProps, isDragActive}) => (
            <div {...getRootProps()} className={clsx("p-6 rounded-lg border-2 border-dashed", isDragActive ? "border-indigo-400" : "border-slate-600")}>
              <input {...getInputProps()} />
              <div className="text-center">
                <p className="mb-2">Drag & drop a file here, or click to choose</p>
                <p className="text-sm text-slate-300">Max: 100MB — audio, video, text — all supported</p>
                {uploading && <div className="mt-3">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className="h-2 rounded-full bg-indigo-500" style={{width: progress + '%'}}></div>
                  </div>
                  <div className="text-sm mt-1">{progress}%</div>
                </div>}
              </div>
            </div>
          )}
        </Dropzone>

        <div className="mt-6">
          <h3 className="text-lg mb-3">Files</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data?.files?.length ? data.files.map(f => (
              <div key={f.id} className="bg-slate-700 p-3 rounded-md flex items-start gap-3">
                <div className="flex-1">
                  <div className="font-medium">{f.originalName}</div>
                  <div className="text-sm text-slate-300">{(f.size/1024/1024).toFixed(2)} MB</div>
                  <div className="mt-2">
                    {f.mime.startsWith('image') && <img src={f.url} alt={f.originalName} className="max-h-40 rounded" />}
                    {f.mime.startsWith('video') && <video src={f.url} controls className="max-h-40 rounded" />}
                    {f.mime.startsWith('audio') && <audio src={f.url} controls />}
                    {f.mime.includes('text') && <a href={f.url} target="_blank" rel="noreferrer" className="underline">Open text</a>}
                    {!f.mime.startsWith('image') && !f.mime.startsWith('video') && !f.mime.startsWith('audio') && !f.mime.includes('text') && (
                      <a href={f.url} target="_blank" rel="noreferrer" className="underline">Download / Open</a>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <a className="px-3 py-1 bg-indigo-600 rounded-md" href={f.url} target="_blank" rel="noreferrer">Open</a>
                  <button onClick={()=>doDelete(f)} className="px-3 py-1 bg-red-600 rounded-md">Delete</button>
                </div>
              </div>
            )) : <div className="text-slate-400">No files yet — upload to share</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
