"""Index only Grado Medio PDFs by physical PDF page for the study tutor."""
import hashlib
import json
import re
from pathlib import Path
import subprocess

import fitz

ROOT = Path(__file__).resolve().parents[1]
mapping = json.loads(subprocess.check_output([
    "node", "-e",
    "const fs=require('fs'),vm=require('vm');const c=vm.createContext({});"
    "vm.runInContext(fs.readFileSync('data-t3-pdfs.js','utf8')+'\\nglobalThis.urls=PDF_T3_URLS',c);"
    "process.stdout.write(JSON.stringify(c.urls));"
], cwd=ROOT, text=True))

config = (ROOT / "data-config.js").read_text(encoding="utf-8")
documents = []
for block in re.finditer(r'bloque: "(pestana(?:5b|6|7|8))"([\s\S]*?)(?=\n\s*\},|\Z)', config):
    bid, body = block.groups()
    subject = re.search(r'titulo_boton: "([^"]+)"', body).group(1)
    topics = re.findall(r'\{ nombre: "([^"]+)"', body)
    for idx, url in sorted(mapping[bid].items(), key=lambda item: int(item[0])):
        path = ROOT / url
        if not path.is_file():
            raise FileNotFoundError(url)
        with fitz.open(path) as pdf:
            pages = [{"number": number + 1, "text": " ".join(page.get_text().split())}
                     for number, page in enumerate(pdf)]
        if not any(len(page["text"]) > 100 for page in pages):
            raise ValueError(f"No extractable text: {url}")
        documents.append({"id": f"{bid}:{idx}", "bid": bid, "idx": int(idx),
                          "subject": subject, "topic": topics[int(idx)], "url": url,
                          "pages": pages, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()})

if len(documents) != sum(map(len, mapping.values())):
    raise ValueError("Some Grado Medio PDF topics were not indexed")
payload = json.dumps(documents, ensure_ascii=False, separators=(",", ":"))
version = hashlib.sha256(payload.encode()).hexdigest()[:16]
target = ROOT / "apuntes" / "tutor-index.json"
target.write_text(json.dumps({"version": version, "documents": documents}, ensure_ascii=False,
                             separators=(",", ":")), encoding="utf-8")
print(f"Indexed {len(documents)} Grado Medio PDFs; corpus {version}")
