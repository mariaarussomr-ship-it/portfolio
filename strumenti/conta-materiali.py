# Aggiorna in materiali/elenco.md la colonna "già caricate":
# per ogni riga con un link "carica qui" conta i file nella cartella collegata.
import os, re

ELENCO = "materiali/elenco.md"
COL = "già caricate"
LINK = re.compile(r"/upload/[^/]+/(materiali/[^)\s]+)\)")

def celle(riga):
    return [c.strip() for c in riga.strip().strip("|").split("|")]

def riga(cs):
    return "| " + " | ".join(cs) + " |"

def conta(cartella):
    if not os.path.isdir(cartella):
        return 0
    return sum(1 for f in os.listdir(cartella) if f != "LEGGIMI.md" and not f.startswith("."))

righe = open(ELENCO, encoding="utf-8").read().split("\n")
pos = None  # indice della colonna "già caricate" nella tabella corrente
for i, r in enumerate(righe):
    if not r.startswith("|"):
        pos = None
        continue
    cs = celle(r)
    if i + 1 < len(righe) and re.match(r"^\|[-| ]+\|$", righe[i + 1]):  # intestazione
        if COL not in cs:
            # dopo la colonna che contiene i link "carica qui" (la seconda o la terza)
            j = i + 2
            while j < len(righe) and righe[j].startswith("|") and "carica qui" not in righe[j]:
                j += 1
            if j < len(righe) and "carica qui" in righe[j]:
                k = next(n for n, c in enumerate(celle(righe[j])) if "carica qui" in c)
                cs.insert(k + 1, COL)
                righe[i] = riga(cs)
                righe[i + 1] = riga(["---"] * len(cs))
            else:
                pos = None
                continue
        pos = cs.index(COL)
        continue
    if pos is None or re.match(r"^\|[-| ]+\|$", r):
        continue
    m = LINK.search(r)
    intest = next(h for h in range(i, -1, -1) if re.match(r"^\|[-| ]+\|$", righe[h])) - 1
    if len(cs) < len(celle(righe[intest])):
        cs.insert(pos, "")
    if m:
        n = conta(m.group(1))
        cs[pos] = f"✅ {n} file" if n else "—"
    righe[i] = riga(cs)

open(ELENCO, "w", encoding="utf-8").write("\n".join(righe))
