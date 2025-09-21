import React from "react";

export default function TermTable({ glossary }) {
  return (
    <div className="bg-white p-4 rounded shadow h-full">
      <h2 className="text-xl font-semibold mb-4">Complex Terms</h2>
      {Array.isArray(glossary) && glossary.length ? (
        <div className="space-y-3">
          {glossary.map((g, idx) => (
            <div key={idx} className="border p-3 rounded">
              <div className="font-semibold">{g.term || g.name || Term `${idx+1}`}</div>
              <div className="text-sm text-slate-600">{g.definition || g.meaning || ""}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No complex terms detected.</p>
      )}
    </div>
  );
}