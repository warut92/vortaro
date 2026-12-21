# -*- coding: utf-8 -*-
"""ขั้น 1: เตรียมข้อมูลแปลไทย→เอสเปรันโต โดยไม่ใช้ AI
ผลลัพธ์ (ในโฟลเดอร์นี้):
  fiksa.tsv  คำที่ได้คำแปลจาก eoth-vortaro.js (กลับด้าน) + ชุด 1000 คำที่แปลแล้ว
  farenda.txt คำที่เหลือต้องแปลด้วย AI (เรียงจากสั้นไปยาว เพื่อให้คำพื้นฐานถูกแปลก่อน)
รัน: python prep.py   (จากโฟลเดอร์ใดก็ได้)
"""
import re, os, collections
AQ = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(AQ, '..', '..'))
EO = r"[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'\-]+"
TH = re.compile(r'[\u0E00-\u0E7F]')

def speco(eo):
    if eo.endswith('i'): return 'ก.'
    if eo.endswith('o') or eo.endswith('oj'): return 'น.'
    if eo.endswith('a'): return 'ว.'
    if eo.endswith('e'): return 'ว.'
    return ''

def inversigi():
    inv = collections.defaultdict(list)
    for line in open(os.path.join(ROOT, 'eoth-vortaro.js'), encoding='utf-8'):
        line = re.sub(r'@[^@]*@', '', line)
        if not re.match(EO, line): continue
        for k, part in enumerate(line.split('; ')):
            m = re.match(r'\s*(' + EO + r'(?: ' + EO + r')*)\*?(.*)', part)
            if not m: continue
            eo, rest = m.group(1), m.group(2)
            if eo.startswith('-') or eo.endswith('-'): continue
            rest = re.sub(r'\{[^}]*\}|\[[^\]]*\]|//[^/]*//|\([^)]*\)|<[^>]*>', ' ', rest)
            rest = re.sub(r'\b\d+\.', ',', rest)
            for g, th in enumerate(re.split(r'[,/]', rest)):
                th = th.strip()
                if TH.search(th) and len(th) < 40:
                    # k=0 คือคำหลัก ให้คะแนนสูงกว่าคำรอง; g=0 คือความหมายแรก
                    inv[th].append((k, g, eo))
    out = {}
    for th, lst in inv.items():
        lst.sort()
        seen = []
        for _, _, eo in lst:
            if eo not in seen: seen.append(eo)
        out[th] = seen[:3]
    return out

def main():
    words, seen = [], set()
    for w in open(os.path.join(AQ, 'theo-vortaro.txt'), encoding='utf-8'):
        w = w.strip()
        if w and w not in seen:
            seen.add(w); words.append(w)
    inv = inversigi()
    fiksa, farenda, forj = {}, [], []
    # ชุด 1000 คำแรกที่แปลไว้แล้ว (ตรวจแล้วระดับหนึ่ง) ให้ถือเป็นหลัก
    for l in open(os.path.join(AQ, 'datumoj', 'ai1.tsv'), encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        th, sp, eo = l.rstrip('\n').split('\t')[:3]
        fiksa[th] = (sp, eo, 'ai1')
    for w in words:
        if w in fiksa: continue
        if '.' in w or w.startswith('ๆ'):
            forj.append(w); continue
        if w.endswith('ๆ'):          # คำซ้ำ: ให้ AI/คนจัดการภายหลัง แต่ไม่ทิ้ง
            farenda.append(w); continue
        if w in inv:
            eo = inv[w]
            fiksa[w] = (speco(eo[0]), ', '.join(eo), 'eoth')
        else:
            farenda.append(w)
    farenda.sort(key=lambda s: (len(s), s))
    with open(os.path.join(AQ, 'fiksa.tsv'), 'w', encoding='utf-8', newline='\n') as f:
        for th, (sp, eo, src) in fiksa.items(): f.write(f'{th}\t{sp}\t{eo}\t{src}\n')
    open(os.path.join(AQ, 'farenda.txt'), 'w', encoding='utf-8', newline='\n').write('\n'.join(farenda) + '\n')
    print('unique', len(words), '| fiksa', len(fiksa), '| farenda', len(farenda), '| forjxetita', len(forj))

if __name__ == '__main__':
    main()
