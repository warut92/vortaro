# -*- coding: utf-8 -*-
"""ขั้น 3: ทบทวนผล AI → datumoj/revizio.tsv (ทับคำแปลเดิมตอนรวมด้วย kunigi.py)
  --tasko demandoj  คำที่ได้แค่ "?" → ส่งให้โมเดลที่เก่งกว่า (ค่าเริ่มต้น opus) แปลใหม่
  --tasko specoj    คำใน kontrolo.txt (ชนิดคำไม่ตรงกับท้ายคำเอสเปรันโต) → แก้ให้ตรงกัน (ค่าเริ่มต้น sonnet)
หยุดแล้วรันต่อได้เสมอ (ข้ามคำที่ทบทวนในงานเดียวกันไปแล้ว)
ตัวอย่าง:
  python revizii.py --tasko demandoj --aroj 30 > progreso.log
  python kunigi.py                                   # สร้าง kontrolo.txt ใหม่ก่อน
  python revizii.py --tasko specoj --aroj 10 > progreso.log
  python kunigi.py
"""
import argparse, os
import traduki as t

PLI_DEMANDOJ = """
These words were left untranslated ("?") in an earlier pass because they are rare, archaic, Pali/Sanskrit, regional or proper names. Think about their Thai meaning carefully (Royal Institute dictionary senses), then translate. If still unsure, give "? " plus your best guess; a bare "?" only if the word is truly unknown to you."""

SISTEMO_SPECOJ = """You fix entries of a Thai–Esperanto dictionary where the Thai part of speech (POS) and the Esperanto word class disagree.
Each input line: Thai<TAB>POS<TAB>Esperanto. Decide the correct POS of the Thai headword, then make the Esperanto agree with it (noun → -o form, e.g. reciti → recitado; verb → -i; adjective/adverb → -a/-e), or correct the POS if the Esperanto is already right. Keep the meaning and keep a leading "? " if present.
POS labels: น. noun, ก. verb, ว. adjective/adverb, สรรพ. pronoun, สัน. conjunction, บ. preposition, อ. interjection, ลักษณ. classifier. Several: "น.; ก.".
Output ONLY tab-separated lines: Thai<TAB>POS<TAB>Esperanto — exactly one line per input line, Thai copied exactly. No header, no commentary, no code fences."""

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tasko', choices=['demandoj', 'specoj'], required=True)
    ap.add_argument('--n', type=int, default=0, help='จำนวนคำต่อชุด (ค่าเริ่มต้น demandoj 100, specoj 200)')
    ap.add_argument('--aroj', type=int, default=1, help='จำนวนชุด')
    ap.add_argument('--modelo', default='')
    a = ap.parse_args()
    celo = os.path.join(t.DAT, 'revizio.tsv')
    fonto = 'rev-' + a.tasko

    def jam_faritaj():
        return {th for th, p in t.legi_tsv(celo).items() if p[3] == fonto}

    if a.tasko == 'demandoj':
        a.n, a.modelo = a.n or 100, a.modelo or 'opus'
        ai = t.legi_tsv(os.path.join(t.DAT, 'ai.tsv'))
        celoj = [th for th, p in ai.items() if p[2].strip() == '?']
        aroj_fn = lambda kon: [w for w in celoj if w not in jam_faritaj()]
        ruli_args = (t.SISTEMO + PLI_DEMANDOJ, t.prompt_traduki)
    else:
        a.n, a.modelo = a.n or 200, a.modelo or 'sonnet'
        kontrolo = os.path.join(t.AQ, 'kontrolo.txt')
        vicoj = {}
        for l in open(kontrolo, encoding='utf-8'):
            p = l.rstrip('\n').split('\t')
            if len(p) >= 3: vicoj[p[0]] = p[:3]
        aroj_fn = lambda kon: [w for w in vicoj if w not in jam_faritaj()]
        prompt = lambda aro, kon: 'Fix these entries:\n' + '\n'.join('\t'.join(vicoj[w]) for w in aro)
        ruli_args = (SISTEMO_SPECOJ, prompt)

    print(f'งาน {a.tasko}: {len(aroj_fn(None))} คำ, โมเดล {a.modelo}, ชุดละ {a.n}', flush=True)
    t.ruli(aroj_fn, ruli_args[0], ruli_args[1], celo, fonto, a.tasko, a)

if __name__ == '__main__':
    main()
