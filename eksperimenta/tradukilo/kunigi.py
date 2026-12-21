# -*- coding: utf-8 -*-
"""ขั้น 4: รวมผลทั้งหมด → ../theo.tsv และสร้างหน้าค้นหา ../theo.html ใหม่
พร้อมตรวจเบื้องต้นโดยไม่ใช้ AI → kontrolo.txt
  - ชนิดคำไม่ตรงกับท้ายคำเอสเปรันโต (เช่น ก. แต่คำแปลไม่ลงท้าย -i)
รัน: python kunigi.py
"""
import glob, os, re
AQ = os.path.dirname(os.path.abspath(__file__))
SUP = os.path.abspath(os.path.join(AQ, '..'))

def legi(f):
    for l in open(f, encoding='utf-8'):
        p = l.rstrip('\n').split('\t')
        if len(p) >= 3 and p[2] and not p[0].startswith('#'):
            yield p[0], p[1], p[2], (p[3] if len(p) > 3 else '')

def unua_vorto(eo):
    eo = re.sub(r'^\?\s*', '', eo)
    eo = re.sub(r'\([^)]*\)', '', eo)
    m = re.match(r"\s*([A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'\-]+)", eo)
    return m.group(1).lower() if m else ''

def kontroli(sp, eo):
    """คืนข้อความเตือนถ้าชนิดคำแรกไม่ตรงกับท้ายคำของความหมายแรก (ข้ามคำหลายคำ/ชื่อเฉพาะ)"""
    sp0 = sp.split(';')[0].strip()
    senco = eo.split(';')[0]
    if ' ' in re.sub(r'\([^)]*\)', '', senco).strip(' ?'): return ''   # วลี ไม่ตรวจ
    v = unua_vorto(senco)
    if not v or v[0].isupper(): return ''
    if sp0 == 'ก.' and not v.endswith('i'): return 'ก. แต่ไม่ลงท้าย -i'
    if sp0 == 'น.' and not re.search(r'(o|oj)$', v): return 'น. แต่ไม่ลงท้าย -o'
    return ''

def main():
    tuto = {}
    # ลำดับความสำคัญ: ai < revizio (ทบทวนแล้ว) < fiksa (พจนานุกรมเดิม + ชุด 1000 คำ)
    for f in ['ai.tsv', 'revizio.tsv']:
        p = os.path.join(AQ, 'datumoj', f)
        if os.path.exists(p):
            for th, sp, eo, src in legi(p): tuto[th] = (sp, eo, src or 'ai')
    for th, sp, eo, src in legi(os.path.join(AQ, 'fiksa.tsv')): tuto[th] = (sp, eo, src)
    # เรียงตามลำดับใน theo-vortaro.txt
    ordo, vid = [], set()
    for w in open(os.path.join(AQ, 'theo-vortaro.txt'), encoding='utf-8'):
        w = w.strip()
        if w in tuto and w not in vid: vid.add(w); ordo.append(w)
    averto = []
    with open(os.path.join(SUP, 'theo.tsv'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('# ไทย\tชนิดคำ\tเอสเปรันโต\tที่มา\n'
                '# ชนิดคำ: น.=นาม ก.=กริยา ว.=วิเศษณ์/คุณศัพท์ สรรพ.=สรรพนาม สัน.=สันธาน บ.=บุพบท อ.=อุทาน ลักษณ.=ลักษณนาม\n'
                '# ที่มา: eoth=กลับด้านจาก eoth-vortaro.js, ai1=ชุดทดลอง 1000 คำ, ai=แปลด้วย AI (Sonnet), rev-demandoj=แปลใหม่ด้วย Opus, rev-specoj=แก้ชนิดคำแล้ว; "?" = ไม่แน่นอน ควรตรวจสอบ\n')
        for th in ordo:
            sp, eo, src = tuto[th]
            f.write(f'{th}\t{sp}\t{eo}\t{src}\n')
            a = kontroli(sp, eo) if src.startswith(('ai', 'rev')) and src != 'ai1' else ''
            if a: averto.append(f'{th}\t{sp}\t{eo}\t{a}')
    open(os.path.join(AQ, 'kontrolo.txt'), 'w', encoding='utf-8', newline='\n').write('\n'.join(averto) + '\n')
    # หน้าค้นหา (ข้อมูลฝังในหน้า เปิดได้โดยไม่ต้องมีเซิร์ฟเวอร์)
    datumoj = open(os.path.join(SUP, 'theo.tsv'), encoding='utf-8').read().strip()
    assert '</script' not in datumoj.lower()
    sx = open(os.path.join(AQ, 'sxablono.html'), encoding='utf-8').read()
    open(os.path.join(SUP, 'theo.html'), 'w', encoding='utf-8', newline='\n').write(sx.replace('__DATA__', datumoj))
    fontoj = {}
    for sp, eo, src in tuto.values(): fontoj[src] = fontoj.get(src, 0) + 1
    print('รวม', len(ordo), 'คำ', fontoj, '| คำเตือน', len(averto))

if __name__ == '__main__':
    main()
