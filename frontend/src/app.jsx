import React, { useState } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState("en");
  const [summary, setSummary] = useState("");
  const [mainPoints, setMainPoints] = useState([]);
  const [glossary, setGlossary] = useState([]);
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) {
      alert("Please upload a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", language);

    setLoading(true);
    try {
      const res = await axios.post("http://127.0.0.1:8000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Gemini AI backend returns:
      // { summary: string, main_points: array, glossary: array of {term, definition}, audio_url: string }
      setSummary(res.data.summary || "");
      setMainPoints(res.data.main_points || []);
      setGlossary(res.data.glossary || []);
      setAudioUrl(res.data.audio_url || "");
    } catch (err) {
      console.error(err);
      alert("Error uploading file");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-8">
      <h1 className="text-4xl font-bold mb-6 text-center text-purple-700">
        ⚖ AI Legal Document Simplifier
      </h1>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-2xl">
        Upload a contract, rental agreement, or terms document — get a clear summary, main points, glossary, and audio.
      </p>

      {/* Upload Section */}
      <div className="bg-white text-black shadow-lg rounded-2xl p-6 w-full max-w-3xl">
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={handleFileChange}
          className="block mb-4 w-full"
        />

        <label className="block font-semibold mb-2">Language (Audio)</label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="border p-2 rounded mb-4 w-full"
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
          <option value="te">Telugu</option>
          <option value="fr">French</option>
        </select>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-2 rounded-lg shadow-md hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Summarize & Simplify"}
        </button>
      </div>

      {/* Summary Section */}
      {summary && (
        <div className="mt-8 bg-white text-black shadow-lg rounded-2xl p-6 w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4 text-purple-600">📝 Simplified Summary</h2>
          <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{summary}</p>
        </div>
      )}

      {/* Main Points Section */}
      {mainPoints.length > 0 && (
        <div className="mt-8 bg-white text-black shadow-lg rounded-2xl p-6 w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4 text-indigo-600">📌 Main Points</h2>
          <ul className="list-disc ml-6 space-y-2">
            {mainPoints.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Glossary Section */}
      {glossary.length > 0 && (
        <div className="mt-8 bg-white text-black shadow-lg rounded-2xl p-6 w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4 text-blue-600">📚 Glossary (Complex Terms)</h2>
          <ul className="list-disc pl-6 space-y-2">
            {glossary.map((g, idx) => (
              <li key={idx}>
                <span className="font-semibold text-purple-700">{g.term}:</span> {g.definition}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Audio Section */}
      {audioUrl && (
        <div className="mt-8 bg-white text-black shadow-lg rounded-2xl p-6 w-full max-w-3xl">
          <h2 className="text-2xl font-bold mb-4 text-green-600">🔊 Listen</h2>
          <audio controls src={audioUrl.startsWith("http") ? audioUrl : `http://127.0.0.1:8000${audioUrl}`} className="w-full"></audio>
  </div>
)}
          
    </div>
  );
}

export default App;