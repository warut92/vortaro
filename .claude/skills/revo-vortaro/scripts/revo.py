"""Fetch a Reta Vortaro article and print a compact text version.

Usage: python -I revo.py <word-or-root> <out-dir> [--brief]
  --brief drops example sentences (definitions + EN/FR/DE + img.fak only)
  e.g. python -I revo.py ŝraŭbo C:/.../scratchpad

Prints: definitions + examples (sources removed), EN/FR/DE translations only,
and a summary of subject icons (img.fak -> {CODE}) per headword/sense.
"""
import html
import re
import sys
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

XMAP = {"ĉ": "cx", "ĝ": "gx", "ĥ": "hx", "ĵ": "jx", "ŝ": "sx", "ŭ": "ux"}
ENDINGS = ("oj", "aj", "on", "an", "o", "a", "i", "e", "u")
KEEP_LANG = ("angle:", "france:", "germane:")


def to_x(word):
    return "".join(XMAP.get(c, c) for c in word.lower())


def candidates(word):
    w = word.lower().strip().rstrip("!")
    roots = []
    for end in ENDINGS:
        if w.endswith(end) and len(w) > len(end) + 1:
            roots.append(w[: -len(end)])
            break
    roots.append(w)
    out = []
    for r in roots:
        x = to_x(r)
        # ReVo file names are the root, sometimes truncated (ŝraŭb -> sxraux)
        for n in range(len(x), max(len(x) - 4, 1), -1):
            if x[:n] not in out:
                out.append(x[:n])
    return out


def get(url):
    with urllib.request.urlopen(url, timeout=20) as r:
        return r.read().decode("utf-8")


def from_index(word):
    """Look the headword up in ReVo's index page kap_<letter>.html.

    File names are irregular (harmonio -> harmon1, helikoptero -> heliko,
    horizontalo -> horizo1), so the index is the reliable way.
    """
    w = word.lower().strip()
    x = to_x(w)
    letter = x[:2] if len(x) > 1 and x[1] == "x" else x[:1]
    try:
        idx = get(f"https://reta-vortaro.de/revo/inx/kap_{letter}.html")
    except Exception:
        return []
    names = []
    for key in (w, w.rstrip("!")):
        pat = r'href="/revo/art/([^".#]+)\.html[^"]*"[^>]*>(?:<b>)?' + re.escape(key) + r"(?:</b>)?</a>"
        for m in re.finditer(pat, idx, re.IGNORECASE):  # proper nouns: Eŭropo, Esperanto
            if m.group(1) not in names:
                names.append(m.group(1))
    return names


def fetch(word, outdir):
    outdir = Path(outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    for name in from_index(word):
        try:
            data = get(f"https://reta-vortaro.de/revo/art/{name}.html")
        except Exception:
            continue
        (outdir / f"{name}.html").write_text(data, encoding="utf-8")
        return f"https://reta-vortaro.de/revo/art/{name}.html", data
    for name in candidates(word):  # fallback: guess the file name
        url = f"https://reta-vortaro.de/revo/art/{name}.html"
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                data = r.read().decode("utf-8")
        except Exception:
            continue
        # make sure the article really is about this root
        head = re.search(r"<h1[^>]*>(.*?)</h1>", data, re.S)
        headtxt = head.group(1) if head else ""
        headtxt = re.sub(r"<sup.*?</sup>", "", headtxt, flags=re.S)  # ofc grade, sources
        headtxt = re.sub(r"<[^>]+>", "", headtxt)
        root = re.sub(r"[\d*/]", "", headtxt).strip().lower()
        first = re.split(r"[^a-zĉĝĥĵŝŭ]+", root.strip(" ,!"))[0]
        if first and not word.lower().startswith(first[:3]):
            continue
        p = outdir / f"{name}.html"
        p.write_text(data, encoding="utf-8")
        print(f"WARNING: '{word}' is not in ReVo's index; {name}.html is only a guess "
              "-- check the headword (it may be a different word or a misspelling)")
        return url, data
    return None, None


def fak_summary(t):
    rows, cur, sense = [], None, ""
    pat = r'<h2[^>]*>(.*?)</h2>|<dt[^>]*>(.*?)</dt>|smb/([A-Z]+)\.png" class="fak"[^>]*title="([^"]*)"'
    for m in re.finditer(pat, t, re.S):
        if m.group(3):
            rows.append(f"{cur} {sense} -> {{{m.group(3)}}} ({m.group(4)})")
        elif m.group(1) is not None:
            cur = re.sub(r"<[^>]+>", "", m.group(1)).strip()
            sense = ""
        elif m.group(2) is not None:
            sense = re.sub(r"<[^>]+>", "", m.group(2)).strip()
    return rows


def to_text(t, brief=False):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", t, flags=re.S)
    if brief:  # drop example sentences, images and admin notes
        t = re.sub(r'<i class="ekz">.*?</i>', "", t, flags=re.S)
        t = re.sub(r'<figure.*?</figure>', "", t, flags=re.S)
        t = re.sub(r'<section class="admin.*?</section>', "", t, flags=re.S)
    t = re.sub(r'<div class="fontoj.*?</div>', "", t, flags=re.S)  # sources
    t = re.sub(r"<(br|p|div|h\d|dt|dd|li)[^>]*>", "\n", t)
    t = re.sub(r"<[^>]+>", "", t)
    t = html.unescape(t)
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n\s*\n+", "\n", t)
    out, skip = [], False
    for line in t.split("\n"):
        s = line.strip()
        if re.match(r"^[a-zĉĝĥĵŝŭ]+e:$", s) or s == "latinece:":
            skip = s not in KEEP_LANG
            if not skip:
                out.append(line)
            continue
        if skip:  # drop the single translation line of an unwanted language
            skip = False
            continue
        out.append(line)
    return "\n".join(out)


def main():
    args = [a for a in sys.argv[1:] if a != "--brief"]
    brief = "--brief" in sys.argv
    word, outdir = args[0], args[1]
    url, data = fetch(word, outdir)
    if not data:
        print("NOT FOUND for:", candidates(word))
        sys.exit(1)
    print("URL:", url)
    others = [n for n in from_index(word) if not url.endswith(f"/{n}.html")]
    if others:  # homonyms, e.g. oleo -> ole1 (tree genus) and ole (oil)
        print("OTHER ARTICLES WITH THIS HEADWORD:", ", ".join(others),
              "-- check which one matches the line's meaning")
    print(to_text(data, brief))
    print("\n=== img.fak ===")
    for r in fak_summary(data) or ["(none)"]:
        print(r)


if __name__ == "__main__":
    main()
