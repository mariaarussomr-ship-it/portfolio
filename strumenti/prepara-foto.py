# Prepara le foto caricate da Maria in materiali/ per il sito.
# Per ogni progetto (materiali/progetti/<id>/) e ogni tappa di chi sono
# (materiali/chi-sono/...) crea copie leggere in media/ (jpg, max 1800 px)
# e scrive content/foto.json: l'elenco delle foto per ogni cartella.
# La copertina è la prima foto (o quella che si chiama "copertina").
# I PDF vengono copiati così come sono. Uso: python3 strumenti/prepara-foto.py
import json, os, re, shutil, unicodedata
from PIL import Image, ImageOps

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RADICE, "materiali")
OUT = os.path.join(RADICE, "media")
FOTO = (".png", ".jpg", ".jpeg", ".webp", ".avif", ".heic", ".tif", ".tiff")

def nome(s):
    s = unicodedata.normalize("NFKD", os.path.splitext(s)[0]).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "foto"

def prepara(cartella, dest):
    file = sorted(f for f in os.listdir(cartella) if f != "LEGGIMI.md" and not f.startswith("."))
    file.sort(key=lambda f: 0 if nome(f).startswith("copertina") else 1)
    risultato = []
    for f in file:
        sorg = os.path.join(cartella, f)
        ext = os.path.splitext(f)[1].lower()
        os.makedirs(os.path.join(OUT, dest), exist_ok=True)
        if ext in FOTO:
            uscita = f"{dest}/{nome(f)}.jpg"
            p = os.path.join(OUT, uscita)
            if not os.path.exists(p) or os.path.getmtime(p) < os.path.getmtime(sorg):
                im = ImageOps.exif_transpose(Image.open(sorg)).convert("RGB")
                im.thumbnail((1800, 1800))
                im.save(p, "JPEG", quality=82, optimize=True, progressive=True)
            w, h = Image.open(p).size
            risultato.append({"src": "/media/" + uscita, "w": w, "h": h})
        elif ext == ".pdf":
            uscita = f"{dest}/{nome(f)}.pdf"
            shutil.copyfile(sorg, os.path.join(OUT, uscita))
            risultato.append({"src": "/media/" + uscita, "pdf": True})
    return risultato

dati = {"progetti": {}, "chi_sono": {}}
for id in sorted(os.listdir(os.path.join(SRC, "progetti"))):
    r = prepara(os.path.join(SRC, "progetti", id), f"progetti/{id}")
    if r: dati["progetti"][id] = r
cs = os.path.join(SRC, "chi-sono")
for base, dirs, files in os.walk(cs):
    rel = os.path.relpath(base, cs)
    if dirs: continue
    r = prepara(base, "chi-sono/" + rel)
    if r: dati["chi_sono"][rel] = r
json.dump(dati, open(os.path.join(RADICE, "content", "foto.json"), "w"), ensure_ascii=False, indent=2)
print(len(dati["progetti"]), "progetti con foto;", len(dati["chi_sono"]), "cartelle di chi sono")
