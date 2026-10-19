"""Create private, offline M4A readings of the Grado Medio Máquinas Eléctricas PDFs.

Usage: python3 scripts/generate-audio-t3.py [--limit 1]
The source index is built from the PDFs and retains physical PDF page numbers.
"""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "apuntes" / "tutor-index.json"
OUTPUT = ROOT / "audios-t3"


def slug(value):
    value = unicodedata.normalize("NFKD", value)
    value = "".join(char for char in value if not unicodedata.combining(char))
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:70]


def speech_text(document):
    title = document["topic"].split(":", 1)[-1].strip()
    subject = document["subject"].split(".", 1)[-1].strip()
    spoken = [f"Universae Grado Medio. Trimestre tres. {subject}. {document['topic']}."]
    for page in document["pages"]:
        # The cover and table of contents add little to a spoken study session.
        if page["number"] <= 2:
            continue
        text = page["text"].strip()
        if not text:
            continue
        header = rf"(?:\b\d+\s+)?Máquinas eléctricas\s*\|\s*UNIDAD\s+{document['idx']}\s+{re.escape(title)}\s*(?:\d+)?"
        text = re.sub(header, " ", text, count=1, flags=re.IGNORECASE)
        # PDF extraction may split a word across lines, such as "domóti- ca".
        text = re.sub(r"([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])-\s+([a-záéíóúüñ])", r"\1\2", text)
        text = re.sub(r"\s+", " ", text)
        spoken.append(f"Página {page['number']}. {text}")
    spoken.append(f"Fin de la unidad: {title}.")
    return "\n\n".join(spoken) + "\n"


def duration(path):
    info = subprocess.check_output(["afinfo", str(path)], text=True)
    match = re.search(r"estimated duration:\s+([0-9.]+) sec", info)
    if not match or float(match.group(1)) <= 1:
        raise RuntimeError(f"Audio vacío: {path}")
    return round(float(match.group(1)))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--limit", type=int, default=0, help="Generate only the first N topics")
    parser.add_argument("--voice", default="Mónica")
    parser.add_argument("--rate", type=int, default=175)
    parser.add_argument("--force", action="store_true", help="Regenerate existing audio files")
    args = parser.parse_args()

    index = json.loads(INDEX.read_text(encoding="utf-8"))
    documents = [document for document in index["documents"] if document["bid"] == "pestana8"]
    if args.limit:
        documents = documents[:args.limit]
    OUTPUT.mkdir(exist_ok=True)
    manifest = []
    for number, document in enumerate(documents, start=1):
        source = ROOT / document["url"]
        if hashlib.sha256(source.read_bytes()).hexdigest() != document["sha256"]:
            raise ValueError(f"El PDF ha cambiado: {source}")
        folder = OUTPUT / slug(document["subject"].split(".", 1)[-1])
        folder.mkdir(exist_ok=True)
        title = document["topic"].split(":", 1)[-1].strip()
        target = folder / f"{document['idx']:02d}-{slug(title)}.m4a"
        if args.force or not target.exists() or target.stat().st_size < 10000:
            with tempfile.TemporaryDirectory(prefix="universae-audio-") as temp:
                temp = Path(temp)
                script = temp / "lectura.txt"
                intermediate = temp / "lectura.aiff"
                script.write_text(speech_text(document), encoding="utf-8")
                subprocess.run(["say", "-v", args.voice, "-r", str(args.rate), "-f", str(script), "-o", str(intermediate)], check=True)
                if duration(intermediate) <= 1:
                    raise RuntimeError(f"No se generó voz para {source}")
                subprocess.run(["avconvert", "--source", str(intermediate), "--preset", "PresetAppleM4A",
                                "--output", str(target), "--replace"], check=True, stdout=subprocess.DEVNULL)
        seconds = duration(target)
        manifest.append({"tema": document["topic"], "asignatura": document["subject"],
                         "audio": str(target.relative_to(OUTPUT)), "pdf": document["url"],
                         "paginas": len(document["pages"]), "duracion_segundos": seconds})
        (OUTPUT / "indice.json").write_text(json.dumps({"trimestre": "T3", "voz": args.voice,
                                                       "velocidad": args.rate, "unidades": manifest},
                                                      ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[{number}/{len(documents)}] {target.relative_to(OUTPUT)} ({seconds // 60} min)", flush=True)


if __name__ == "__main__":
    main()
