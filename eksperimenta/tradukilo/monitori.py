# -*- coding: utf-8 -*-
"""ติดตาม progreso.log: พิมพ์หนึ่งบรรทัดทุกครั้งที่แปลได้ครบอีก --pasxo คำ (ค่าเริ่มต้น 1000)
และพิมพ์ทันทีเมื่อมีข้อผิดพลาด/หยุด/แปลครบ จากนั้นจบการทำงาน"""
import os, re, sys, time
AQ = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(AQ, 'progreso.log')
PASXO = int(sys.argv[1]) if len(sys.argv) > 1 else 1000

def stato():
    """นับคำจาก progreso*.log ทุกไฟล์ (รวมรอบก่อนๆ) แต่เหตุการณ์ (ผิดพลาด/หยุด) ดูเฉพาะ progreso.log ปัจจุบัน"""
    import glob
    tuto, resto, aroj, eventoj = 0, None, 0, []
    for f in sorted(glob.glob(os.path.join(AQ, 'progreso-*.log'))) + [LOG]:
        if not os.path.exists(f): continue
        for l in open(f, encoding='utf-8'):
            m = re.search(r'ชุด \d+: (\d+)/\d+ คำ.*เหลือ (\d+)', l)
            if m:
                tuto += int(m.group(1)); resto = int(m.group(2)); aroj += 1
            elif l.strip() and f == LOG:
                eventoj.append(l.strip())
    return tuto, aroj, resto, eventoj

tuto, _, _, ev0 = stato()
sojlo = (tuto // PASXO + 1) * PASXO
vidita = len(ev0)
komenco, komenca_tuto = time.time(), tuto
print(f'เริ่มติดตาม: แปลแล้ว {tuto:,} คำ', flush=True)
while True:
    tuto, aroj, resto, ev = stato()
    if tuto >= sojlo:
        # ความเร็วจาก 6 ชุดล่าสุดใน protokolo.jsonl (ไม่เพี้ยนเมื่อเพิ่งเริ่มติดตาม)
        try:
            import json
            pp = [json.loads(x) for x in open(os.path.join(AQ, 'rezulto', 'protokolo.jsonl'), encoding='utf-8')][-6:]
            rapido = sum(x['bonaj'] for x in pp) / max(1, sum(x['sekundoj'] for x in pp)) * 3600
        except Exception:
            rapido = (tuto - komenca_tuto) / max(1, time.time() - komenco) * 3600
        eta = f', อีกราว {resto / rapido:.1f} ชม.' if rapido > 0 and resto else ''
        print(f'แปลแล้ว {tuto:,} คำ ({aroj} ชุด), เหลือ {resto:,}{eta}', flush=True)
        sojlo = (tuto // PASXO + 1) * PASXO
    for e in ev[vidita:]:
        print('⚠ ' + e, flush=True)
    vidita = len(ev)
    if any(('หยุด' in e) or ('แปลครบ' in e) for e in ev):
        print(f'จบ: แปลแล้ว {tuto:,} คำ', flush=True); break
    time.sleep(15)
