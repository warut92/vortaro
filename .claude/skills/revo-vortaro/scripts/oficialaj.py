"""Eltiri el la loka ReVo (revo-fonto) ĉiujn vortojn el la Oficialaj Aldonoj (<ofc>1</ofc> ... <ofc>9</ofc>).

Uzo:  python -I oficialaj.py > notoj/oficialaj_aldonoj.txt

Eligo (TSV, kun #-komentoj supre):  vorto <TAB> OA <TAB> artikolo <TAB> ĉefa kapvorto de la artikolo
- Vorto kun <ofc>*</ofc> (Fundamento) ne estas en la listo, eĉ se ĝi havas ankaŭ OA-numeron
  (tio signifas, ke OA aldonis nur novan sencon).
- Se vorto havas plurajn OA-numerojn, la plej malgranda validas.
"""
import sys, os, re, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import revox as R
import xml.etree.ElementTree as ET

def kap_vortoj(kap, rad):
    """Kapvortoj de <kap> sen la variaĵoj (<var>), kiuj havas propran <kap>."""
    cxiuj = R.kaptext(kap, rad)
    varoj = []
    for v in kap.findall("var"):
        vk = v.find("kap")
        if vk is not None:
            varoj += R.kaptext(vk, rad)
    rest = list(cxiuj)
    for w in varoj:
        if w in rest:
            rest.remove(w)
    return [w.replace("/", "") for w in rest]

def main():
    sys.stdout.reconfigure(encoding="utf-8")
    rezulto = {}  # vorto -> (oa, dosiero, cxefa)
    for f in sorted(glob.glob(os.path.join(R.REVO, "*.xml"))):
        try:
            art = R.parse(f).find("art")
        except ET.ParseError:
            continue
        rad, nomo = R.radiko(art), os.path.basename(f)[:-4]
        ak = art.find("kap")
        cxefa = kap_vortoj(ak, rad)[0] if ak is not None and kap_vortoj(ak, rad) else ""
        for kap in art.iter("kap"):
            ofc = [(o.text or "").strip() for o in kap.findall("ofc")]
            if not ofc or "*" in ofc:
                continue
            num = [int(o) for o in ofc if o.isdigit() and 1 <= int(o) <= 9]
            if not num:
                continue
            oa = min(num)
            for w in kap_vortoj(kap, rad):
                w = re.sub(r"\s+", " ", w).strip(" ,")
                if not w:
                    continue
                if w not in rezulto or oa < rezulto[w][0]:
                    rezulto[w] = (oa, nomo, cxefa)
    print("# Vortoj el la Oficialaj Aldonoj (OA 1-9) laŭ Reta Vortaro (revo-fonto, elemento <ofc>)")
    print("# kreita per .claude/skills/revo-vortaro/scripts/oficialaj.py")
    print("# vorto<TAB>OA<TAB>ReVo-artikolo<TAB>ĉefa kapvorto de la artikolo")
    for w in sorted(rezulto, key=lambda s: (rezulto[s][0], s.lower())):
        oa, nomo, cxefa = rezulto[w]
        print(f"{w}\t{oa}\t{nomo}\t{cxefa}")

if __name__ == "__main__":
    main()
