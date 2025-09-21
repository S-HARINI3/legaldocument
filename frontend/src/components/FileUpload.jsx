import React, { useState } from "react";

const LANGS = [
  { code: "en", label: "English (en)" },
  { code: "hi", label: "Hindi (hi)" },
  { code: "ta", label: "Tamil (ta)" },
  { code: "te", label: "Telugu (te)" },
  { code: "es", label: "Spanish (es)" },
  { code: "fr", label: "French (fr)" }
];

export default function FileUpload({ onUpload, loading }) {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("en");

  return (
    <div className="bg-white shadow rounded p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-700">Upload Document</label>
          <input
            accept=".pdf,.docx,.txt"
            onChange={(e) => setFile(e.target.files[0])}
            type="file"
            className="mt-2"
          />
          <p className="text-xs text-slate-500 mt-1">Supported: .pdf, .docx, .txt</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Language (Audio)</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mt-2 p-2 border rounded">
            {LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
          </select>
        </div>

        <div className="flex items-end">
          <button
            disabled={!file || loading}
            onClick={() => onUpload(file, language)}
            className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded disabled:opacity-60"
          >
            {loading ? "Processing..." : "Summarize & Simplify"}
          </button>
        </div>
      </div>
    </div>
  );
}