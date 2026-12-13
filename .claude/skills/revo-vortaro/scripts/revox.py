"""Fast, token-lean ReVo lookup from a local copy of the ReVo XML sources.

Setup once (about 30 s, 120 MB):
  git clone --depth 1 --filter=blob:none --sparse https://github.com/revuloj/revo-fonto.git ~/.cache/revo-fonto
  cd ~/.cache/revo-fonto && git sparse-checkout set revo
  mkdir dtd && curl -O .../voko-grundo/master/dtd/{vokosgn,vokourl,vokoxml,vokoenh,vokomll}.dtd
Update later: git -C ~/.cache/revo-fonto pull  (then run with --reindex)

Usage:
  python -I revox.py WORD [WORD...]        look words up
  python -I revox.py --lines orig.txt      look up every line of a block (skips affixes and
                                           lines with a timestamp) and flag differences
  python -I revox.py --reindex             rebuild the headword index

Output per word: the article file, every derivative with verb type, subject codes {XXX},
style labels //(f)// etc., numbered senses with the Esperanto definition cut short and the
English translation (French when English is missing). Examples, remarks, sources and other
languages are left out.
"""
import sys, os, re, json, glob, difflib
import xml.etree.ElementTree as ET

BASE = os.environ.get("REVO_FONTO", os.path.join(os.path.expanduser("~"), ".cache", "revo-fonto"))
REVO, DTD = os.path.join(BASE, "revo"), os.path.join(BASE, "dtd")
INDEX = os.path.join(BASE, "revox_index.json")
DIF_LEN, TRD_LEN = 55, 40
STL = {"FIG": "f", "RAR": "malofte", "EVI": "evitinde", "ARK": "arkaismo", "KOMUNE": "komune",
       "FRAZ": "frazaĵo", "POE": "poezie", "NEO": "neologismo", "VULG": "vulgare"}
SKIP = {"ekz", "fnt", "rim", "bld", "adm", "trd", "trdgrp", "url", "snc", "subsnc", "uzo", "gra"}

_ent = None
def entities():
    global _ent
    if _ent is None:
        raw = {}
        for f in glob.glob(os.path.join(DTD, "*.dtd")):
            for n, v in re.findall(r'<!ENTITY\s+([\w.-]+)\s+"([^"]*)"', open(f, encoding="utf-8").read()):
                raw[n] = v
        def res(v, d=0):
            v = re.sub(r"&#x([0-9a-fA-F]+);", lambda m: chr(int(m.group(1), 16)), v)
            v = re.sub(r"&#(\d+);", lambda m: chr(int(m.group(1))), v)
            return re.sub(r"&([\w.-]+);", lambda m: res(raw[m.group(1)], d + 1) if m.group(1) in raw and d < 5 else m.group(0), v)
        _ent = {n: res(v) for n, v in raw.items()}
    return _ent

def parse(path):
    t = open(path, encoding="utf-8").read()
    t = re.sub(r"<!DOCTYPE[^>]*>", "", t)
    e = entities()
    keep = {"amp", "lt", "gt", "quot", "apos"}
    t = re.sub(r"&([\w.-]+);", lambda m: m.group(0) if m.group(1) in keep else e.get(m.group(1), ""), t)
    return ET.fromstring(t)

def radiko(art):
    """Roots of an article: {"": main root, var-id: variant root}."""
    roots = {}
    k = art.find("kap")
    if k is not None:
        for r in k.iter("rad"):
            roots.setdefault(r.get("var", ""), (r.text or "").strip())
    roots.setdefault("", "")
    return roots

def tilde(c, rad):
    r = rad.get(c.get("var", ""), rad[""])
    lit = c.get("lit")
    return lit + r[1:] if lit else r

def kaptext(kap, rad):
    """Headwords of a <kap>, with <tld/> replaced by the root; variants (<var>) included."""
    out = []
    def walk(el, buf):
        if el.text: buf.append(el.text)
        for c in el:
            if c.tag == "tld":
                buf.append(tilde(c, rad))
            elif c.tag == "rad":
                buf.append(c.text or "")
            elif c.tag == "var":
                vk = c.find("kap")
                if vk is not None: out.extend(kaptext(vk, rad))
            elif c.tag not in ("fnt", "ofc"):
                walk(c, buf)
            if c.tail: buf.append(c.tail)
    buf = []
    walk(kap, buf)
    s = re.sub(r"\s+", " ", "".join(buf)).strip(" ,")
    return [w.strip() for w in s.split(",") if w.strip()] + out

def build_index():
    idx = {}
    for f in sorted(glob.glob(os.path.join(REVO, "*.xml"))):
        try:
            art = parse(f).find("art")
        except ET.ParseError:
            continue
        rad, name = radiko(art), os.path.basename(f)
        for drv in art.iter("drv"):
            k = drv.find("kap")
            if k is None: continue
            for w in kaptext(k, rad):
                idx.setdefault(w.lower(), [])
                if name not in idx[w.lower()]: idx[w.lower()].append(name)
    json.dump(idx, open(INDEX, "w", encoding="utf-8"), ensure_ascii=False)
    return idx

def index():
    if not os.path.exists(INDEX): return build_index()
    return json.load(open(INDEX, encoding="utf-8"))

def text(el, rad):
    """Plain text of an element without examples, sources, translations, sub-senses."""
    buf = []
    def walk(e):
        if e.text: buf.append(e.text)
        for c in e:
            if c.tag == "tld":
                buf.append(tilde(c, rad))
            elif c.tag not in SKIP:
                walk(c)
            if c.tail: buf.append(c.tail)
    walk(el)
    return re.sub(r"\s+", " ", "".join(buf)).strip(" :;,")

def short(s, n):
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"

def labels(el):
    """verb type, subject codes and style labels directly on an element."""
    out = []
    g = el.find("gra")
    if g is not None:
        v = g.find("vspec")
        if v is not None and v.text: out.append(f"({v.text.strip()})")
    for u in el.findall("uzo"):
        t = (u.text or "").strip()
        if u.get("tip") == "fak": out.append("{" + t + "}")
        elif u.get("tip") == "stl": out.append("//(" + STL.get(t, t.lower()) + ")//")
    return " ".join(out)

def trd(el):
    for lng in ("en", "fr"):
        ws = []
        for c in el:
            if c.tag == "trd" and c.get("lng") == lng:
                ws.append(re.sub(r"\s+", " ", "".join(c.itertext())).strip())
            elif c.tag == "trdgrp" and c.get("lng") == lng:
                ws += [re.sub(r"\s+", " ", "".join(t.itertext())).strip() for t in c.findall("trd")]
        if ws:
            return f"{lng}: " + short(", ".join(dict.fromkeys(w for w in ws if w)), TRD_LEN)
    return ""

def sense_line(prefix, el, rad, also=None):
    d = el.find("dif")
    dif = short(text(d, rad), DIF_LEN) if d is not None else ""
    if not dif:
        r = el.find("ref")
        if r is not None: dif = "= " + text(r, rad)
    parts = [p for p in (prefix + " " + labels(el)).split(" ") if p]
    s = " ".join(parts) + (" " + dif if dif else "")
    t = trd(el) or (trd(also) if also is not None else "")
    return s + (" | " + t if t else "")

def show_article(name, rad_out=None):
    art = parse(os.path.join(REVO, name)).find("art")
    rad = radiko(art)
    lines = [f"@ {name}"]
    for drv in art.iter("drv"):
        k = drv.find("kap")
        if k is None: continue
        kw = ", ".join(kaptext(k, rad))
        sncs = drv.findall("snc")
        if len(sncs) <= 1:
            el = sncs[0] if sncs else drv
            head = sense_line("* " + kw + " " + labels(drv), el, rad, drv if el is not drv else None)
            lines.append(head)
            subs = el.findall("subsnc")
            for j, ss in enumerate(subs):
                lines.append("   " + sense_line(chr(97 + j) + ")", ss, rad))
        else:
            lines.append(("* " + kw + " " + labels(drv)).rstrip() + (" | " + trd(drv) if trd(drv) else ""))
            for i, s in enumerate(sncs, 1):
                lines.append("   " + sense_line(f"{i}.", s, rad))
                for j, ss in enumerate(s.findall("subsnc")):
                    lines.append("     " + sense_line(chr(97 + j) + ")", ss, rad))
    if rad_out is not None:
        rad_out.append(art)
    return lines

def lookup(word, idx):
    keys = [w for w in word.split("/") if w]
    files = []
    for k in keys:
        for f in idx.get(k.lower(), []):
            if f not in files: files.append(f)
    return files

def main_kap(name):
    art = parse(os.path.join(REVO, name)).find("art")
    d = art.find(".//drv")
    return kaptext(d.find("kap"), radiko(art))[0] if d is not None else ""

def report(word, idx, user_line=None):
    out = [f"## {word}"]
    files = lookup(word, idx)
    if not files:
        sugg = difflib.get_close_matches(word.lower(), idx.keys(), n=4, cutoff=0.8)
        out.append("!! NOT IN REVO" + (" -- did you mean: " + ", ".join(sugg) if sugg else ""))
        return out
    if len(files) > 1:
        out.append("!! " + str(len(files)) + " articles: " + ", ".join(files) + " -- pick by meaning")
    for f in files:
        mk = main_kap(f)
        if mk and mk.lower() not in [w.lower() for w in word.split("/")]:
            out.append(f"!! ReVo headword of {f}: {mk}")
        body = show_article(f)
        out += body
        if user_line:
            # verb type check and derivatives in the user's line that ReVo lacks
            m = re.search(r"//\((tr|ntr|x)\)//", user_line.split(";")[0])
            rv = re.search(r"^\* [^|]*?\((tr|ntr|x)\)", "\n".join(body[1:2]))
            if m and rv and m.group(1) != rv.group(1):
                out.append(f"!! {word} verb type: line has ({m.group(1)}), ReVo ({rv.group(1)})")
    if user_line:
        missing = []
        for part in user_line.split(";")[1:]:
            w = part.strip().split(" ")[0] if part.strip() else ""
            for v in w.split("/"):
                v = v.strip(":,")
                if re.fullmatch(r"[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'-]+", v or "") and not idx.get(v.lower()):
                    missing.append(v)
        if missing:
            out.append("!! not in ReVo: " + ", ".join(missing))
    return out

def main():
    sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    if not os.path.isdir(REVO):
        sys.exit(f"ReVo sources not found in {REVO} -- see the setup lines at the top of this file")
    if "--reindex" in a:
        print("indexed", len(build_index()), "headwords"); return
    idx = index()
    if a and a[0] == "--lines":
        for line in open(a[1], encoding="utf-8"):
            line = line.strip()
            if not line or line.startswith("<!--") or "@" in line: continue
            w = line.split(" ")[0].rstrip("*")
            if w.endswith("-") or w.startswith("-"): continue
            print("\n".join(report(w, idx, line)))
        return
    for w in a:
        print("\n".join(report(w, idx)))

if __name__ == "__main__":
    main()
