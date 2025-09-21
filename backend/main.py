import os, io, json, uuid, traceback
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from gtts import gTTS

from utils import extract_text_from_pdf_bytes, extract_text_from_docx_bytes, clean_text

# load .env
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("Set GEMINI_API_KEY in .env (GEMINI_API_KEY)")

# Gemini client
import google.generativeai as genai
genai.configure(api_key=GEMINI_API_KEY)

app = FastAPI(title="Legal Document Simplifier")

# Allow local frontend to call
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for production: set exact origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ensure folders
UPLOAD_DIR = "uploads"
AUDIO_DIR = "audio"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

# serve audio statically
app.mount("/audio", StaticFiles(directory=AUDIO_DIR), name="audio")


def call_gemini_structure(text: str):
    """
    Ask Gemini to return JSON with keys:
      - summary (string)
      - main_points (list of strings)
      - glossary (list of {term, definition})
    """
    prompt = f"""
You are an expert legal-language assistant. Given the document below, produce a JSON object ONLY with keys:
- "summary": a concise, plain-language summary of the document focusing on the main and most important content (3-6 short paragraphs or 4-8 sentences).
- "main_points": an array of the most important clauses or points (each 1 sentence, max 10 items).
- "glossary": an array of objects with keys "term" and "definition" that lists up to 12 complex legal terms/phrases from the document and a one-line plain-language definition for each.

Document:
\"\"\"{text}\"\"\"

Return valid JSON only (no extra commentary). If you cannot produce JSON, return a JSON string as fallback.
"""
    model = genai.GenerativeModel("gemini-1.5-flash")
    resp = model.generate_content(prompt)
    out = resp.text if hasattr(resp, "text") else str(resp)
    # try parse JSON robustly
    try:
        parsed = json.loads(out)
        return parsed
    except Exception:
        try:
            start = out.find("{")
            end = out.rfind("}")
            if start != -1 and end != -1:
                snippet = out[start:end+1]
                return json.loads(snippet)
        except Exception:
            pass
    return {"summary": out, "main_points": [], "glossary": []}


@app.post("/upload")
async def upload(file: UploadFile = File(...), language: str = Form("en")):
    try:
        contents = await file.read()
        ext = os.path.splitext(file.filename)[1].lower()
        if ext == ".pdf":
            text = extract_text_from_pdf_bytes(contents)
        elif ext == ".docx":
            text = extract_text_from_docx_bytes(contents)
        elif ext == ".txt":
            try:
                text = contents.decode("utf-8")
            except:
                text = contents.decode("latin-1", errors="ignore")
        else:
            return JSONResponse({"error": "Unsupported file type. Use .pdf, .docx, or .txt"}, status_code=400)

        text = clean_text(text)
        if not text.strip():
            return JSONResponse({"error": "Could not extract text from the file"}, status_code=400)

        doc_id = uuid.uuid4().hex
        saved_path = os.path.join(UPLOAD_DIR, f"{doc_id}{ext}")
        with open(saved_path, "wb") as f:
            f.write(contents)

        gem_res = call_gemini_structure(text)
        summary = gem_res.get("summary", "")
        main_points = gem_res.get("main_points", [])
        glossary = gem_res.get("glossary", [])

        safe_lang = language if language else "en"
        audio_name = f"{doc_id}.mp3"
        audio_path = os.path.join(AUDIO_DIR, audio_name)
        tts_text = summary if summary else (text[:2500] + "...")
        tts = gTTS(text=tts_text, lang=safe_lang)
        tts.save(audio_path)

        audio_url = f"/audio/{audio_name}"

        return {
            "doc_id": doc_id,
            "summary": summary,
            "main_points": main_points,
            "glossary": glossary,
            "audio_url": audio_url
        }

    except Exception as e:
        traceback.print_exc()
        return JSONResponse({"error": "Server error: " + str(e)}, status_code=500)


@app.get("/audio/{fn}")
async def get_audio(fn: str):
    p = os.path.join(AUDIO_DIR, fn)
    if not os.path.exists(p):
        return JSONResponse({"error": "Audio not found"}, status_code=404)
    return FileResponse(p, media_type="audio/mpeg")