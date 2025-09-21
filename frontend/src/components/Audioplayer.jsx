import React from "react";

export default function AudioPlayer({ audioUrl }) {
  if (!audioUrl) return null;
  const src = audioUrl.startsWith("http") ? audioUrl : `http://127.0.0.1:8000${audioUrl}`;
  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="text-xl font-semibold mb-2">Audio Summary</h2>
      <audio controls src={src} className="w-full" />
      <p className="text-xs text-slate-500 mt-2">Download: <a className="text-indigo-600" href={src} target="_blank" rel="noreferrer">Save MP3</a></p>
    </div>
  );
}