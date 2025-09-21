import React from "react";
import TermTable from "./TermTable";
import AudioPlayer from "./AudioPlayer";

/**
 * Highlights words in summary using main_points and glossary terms.
 */
function highlightSummary(summary, main_points = [], glossary = []) {
  if (!summary) return "";
  // collect highlight words from main_points and glossary terms
  const terms = new Set();
  (main_points || []).forEach(mp => {
    // split mp into words, add longer words (>3 chars)
    mp.split(/\W+/).forEach(w => { if (w.length>3) terms.add(w); });
  });
  (glossary || []).forEach(g => {
    if (g.term) terms.add(g.term);
    // also split phrase into words
    g.term?.split(/\W+/).forEach(w => { if (w.length>3) terms.add(w); });
  });

  // sort by length desc to avoid partial replacements
  const list = Array.from(terms).sort((a,b)=>b.length-a.length);

  let out = summary;
  list.forEach(term => {
    // replace all case-insensitive occurrences with highlighted span
    const re = new RegExp(`\\b(${escapeRegExp(term)})\\b`, "gi");
    out = out.replace(re, <span class="highlight">$1</span>);
  });

  return out;
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default function ResultPanel({ data }) {
  const { summary, main_points, glossary, audio_url } = data;
  const highlighted = highlightSummary(summary, main_points, glossary);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="col-span-2 space-y-4">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-2">Simplified Summary</h2>
          <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: highlighted }} />
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-2">Main Points</h2>
          <ul className="list-disc ml-6">
            {Array.isArray(main_points) ? main_points.map((m, idx) => <li key={idx}>{m}</li>) : <li>{main_points}</li>}
          </ul>
        </div>

        <AudioPlayer audioUrl={audio_url} />
      </div>

      <div>
        <TermTable glossary={glossary} />
      </div>
    </div>
  );
}