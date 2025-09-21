# helper utilities for backend
import os
from PyPDF2 import PdfReader
import docx
import io

def extract_text_from_pdf_bytes(b: bytes) -> str:
    reader = PdfReader(io.BytesIO(b))
    pages = []
    for p in reader.pages:
        t = p.extract_text()
        if t:
            pages.append(t)
    return "\n".join(pages)

def extract_text_from_docx_bytes(b: bytes) -> str:
    buff = io.BytesIO(b)
    doc = docx.Document(buff)
    return "\n".join([p.text for p in doc.paragraphs if p.text])

def clean_text(text: str, max_chars: int = 150000) -> str:
    if not text:
        return ""
    s = text.strip()
    if len(s) <= max_chars:
        return s
    return s[:max_chars] + "\n\n[TRUNCATED]"