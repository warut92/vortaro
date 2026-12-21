# -*- coding: utf-8 -*-
"""ขั้น 2: แปลคำใน farenda.txt เป็นชุดๆ ผ่าน `claude -p` (ใช้โควตาแพ็กเกจ ไม่ต้องมี API key)
- ส่งเฉพาะคำที่ยังไม่มีคำแปล จึงหยุดแล้วรันต่อได้เสมอ ผลต่อท้าย datumoj/ai.tsv
- แต่ละคำแนบ "คำใบ้" = คำแปลของส่วนย่อยที่รู้แล้ว (เช่น กระดาษทราย → กระดาษ=papero | ทราย=sablo)
  farenda.txt เรียงจากสั้นไปยาว คำพื้นฐานจึงถูกแปลก่อนและกลายเป็นคำใบ้ให้คำยาวในชุดถัดไป
- ชนโควตาแพ็กเกจ: รอจนถึงเวลารีเซ็ตแล้วทำต่อเอง
ตัวอย่าง:
  python traduki.py --n 300 --aroj 200 > progreso.log    # แปลจนครบ (ดูความคืบหน้า: python monitori.py)
"""
import argparse, glob, json, os, re, subprocess, time
AQ = os.path.dirname(os.path.abspath(__file__))
DAT = os.path.join(AQ, 'datumoj')
SPECOJ = {'น.', 'ก.', 'ว.', 'สรรพ.', 'สัน.', 'บ.', 'อ.', 'ลักษณ.'}

SISTEMO = """You translate Thai dictionary headwords into Esperanto for a Thai–Esperanto dictionary.
Rules:
1. Prefer transparent Esperanto compounds and derivations from common roots and affixes (-ilo, -ejo, -isto, -ujo, -aĵo, -eco, -igi, -iĝi, mal-, ek-, re-, ĉef-, …) over rare specific roots. Use a specific root only when a compound would be unnatural or a standard international word exists (biology, chemistry, countries, technology).
2. When a line has "hint:", those are known translations of its parts: reuse them so the dictionary stays consistent.
3. Part of speech (Thai labels): น. noun, ก. verb, ว. adjective/adverb, สรรพ. pronoun, สัน. conjunction, บ. preposition, อ. interjection, ลักษณ. classifier. Several: "น.; ก.".
4. Esperanto field: never put Thai labels (น. ก. ว.) inside it. Senses separated by "; ", synonyms inside a sense by ", ". At most 3 senses, short. Esperanto endings must match the part of speech. Short Esperanto notes in parentheses are allowed.
5. A Thai field containing ", " is a group of synonyms: give one translation for the whole group and copy the Thai field unchanged.
6. Proper names: usual Esperanto form (Thai = taja, Thai person = tajo, Thailand = Tajlando). Archaic, rare or uncertain words: begin the Esperanto field with "? " followed by your best guess; a bare "?" only if you have no idea at all.
7. Output ONLY tab-separated lines: Thai<TAB>POS<TAB>Esperanto — exactly one line per input line, Thai copied exactly. No header, no numbering, no commentary, no code fences."""

# ---------- ส่วนที่ใช้ร่วมกับ revizii.py ----------

def claude_exe():
    for c in glob.glob(os.path.expanduser('~/.vscode-oss/extensions/anthropic.claude-code-*/resources/native-binary/claude.exe')) + \
             glob.glob(os.path.expanduser('~/.vscode/extensions/anthropic.claude-code-*/resources/native-binary/claude.exe')):
        return c
    return 'claude'

def legi_tsv(f):
    """คืน dict ไทย → [ไทย, ชนิดคำ, เอสเปรันโต, ที่มา]"""
    out = {}
    if os.path.exists(f):
        for l in open(f, encoding='utf-8'):
            if l.startswith('#'): continue
            p = l.rstrip('\n').split('\t')
            if len(p) >= 3 and p[2]: out[p[0]] = (p + [''])[:4]
    return out

def legi_konatajn():
    """ไทย → คำแปล จากทุกแหล่ง (fiksa ทับ ai, revizio ทับ ai)"""
    kon = {}
    for f in [os.path.join(DAT, 'ai.tsv'), os.path.join(DAT, 'revizio.tsv'), os.path.join(AQ, 'fiksa.tsv')]:
        for th, p in legi_tsv(f).items(): kon[th] = p[2]
    return kon

def skribi(f, vicoj, fonto):
    with open(f, 'a', encoding='utf-8', newline='\n') as o:
        for th, (sp, eo) in vicoj.items(): o.write(f'{th}\t{sp}\t{eo}\t{fonto}\n')

def gxis_restarigo(msg):
    """ถ้าเป็นข้อความชนโควตา ("resets 2:30pm") คืนจำนวนวินาทีที่ต้องรอ (+2 นาที) ไม่ใช่ก็คืน 0"""
    if 'usage_limit_reached' not in msg and 'hit your' not in msg: return 0
    m = re.search(r'resets (\d{1,2})(?::(\d{2}))?\s*([ap]m)', msg, re.I)
    if not m: return 3600
    h, mi = int(m.group(1)) % 12, int(m.group(2) or 0)
    if m.group(3).lower() == 'pm': h += 12
    nun = time.localtime()
    cel = time.mktime((nun.tm_year, nun.tm_mon, nun.tm_mday, h, mi, 0, 0, 0, -1))
    if cel <= time.time(): cel += 86400
    return min(int(cel - time.time()) + 120, 6 * 3600)

def voki(prompt, sistemo, modelo, exe):
    """เรียก claude -p หนึ่งครั้ง พร้อมลองใหม่ (5, 10, 20 นาที) และรอเมื่อชนโควตา คืน (ข้อความ, json) หรือ None"""
    cmd = [exe, '-p', '--model', modelo, '--output-format', 'json', '--tools', '',
           '--system-prompt', sistemo, '--strict-mcp-config', '--disable-slash-commands',
           '--no-session-persistence', '--max-turns', '1']
    provo = 0
    while provo < 4:
        r = subprocess.run(cmd, input=prompt, capture_output=True, text=True, encoding='utf-8', cwd=DAT)
        if r.returncode == 0:
            d = json.loads(r.stdout)
            return d.get('result', ''), d
        msg = (r.stderr or '')[-400:] + ' ' + (r.stdout or '')[-800:]
        atendo = gxis_restarigo(msg)
        if atendo:
            print(f'ชนโควตา: รอถึง {time.strftime("%H:%M", time.localtime(time.time() + atendo))} แล้วทำต่อ', flush=True)
            time.sleep(atendo); continue
        print('ผิดพลาด:', msg[-300:], flush=True)
        provo += 1
        if provo < 4: time.sleep(300 * 2 ** (provo - 1))
    return None

def analizi(teksto, vortoj):
    """แยกคำตอบเป็นบรรทัดที่ใช้ได้ {ไทย: (ชนิดคำ, เอสเปรันโต)} และบรรทัดเสีย"""
    atend = set(vortoj)
    bonaj, malbonaj = {}, []
    for l in teksto.splitlines():
        l = l.strip().strip('`')
        if not l: continue
        p = [x.strip() for x in l.split('\t')]
        if len(p) != 3 or p[0] not in atend or not p[2]:
            malbonaj.append(l); continue
        sp = [s.strip() for s in p[1].split(';') if s.strip()]
        if not sp or any(s not in SPECOJ for s in sp):
            malbonaj.append(l); continue
        bonaj[p[0]] = (p[1], p[2])
    return bonaj, malbonaj

def protokoli(modelo, tasko, petitaj, bonaj, malbonaj, d, sekundoj):
    u = d.get('usage', {})
    with open(os.path.join(DAT, 'protokolo.jsonl'), 'a', encoding='utf-8') as f:
        f.write(json.dumps({'tempo': time.strftime('%Y%m%d-%H%M%S'), 'tasko': tasko, 'modelo': modelo,
                            'petitaj': petitaj, 'bonaj': bonaj, 'malbonaj': malbonaj, 'usage': u,
                            'cost_usd': d.get('total_cost_usd'), 'sekundoj': sekundoj}, ensure_ascii=False) + '\n')
    return (u.get('input_tokens', 0) + u.get('cache_read_input_tokens', 0) + u.get('cache_creation_input_tokens', 0),
            u.get('output_tokens', 0))

def ruli(aroj_fn, sistemo, prompt_fn, celo, fonto, tasko, a):
    """วนแปลเป็นชุด: aroj_fn() คืนรายการคำที่เหลือ, prompt_fn(aro, kon) สร้างข้อความ"""
    os.makedirs(DAT, exist_ok=True)
    exe, malaj = claude_exe(), 0
    for k in range(a.aroj):
        kon = legi_konatajn()
        resto = aroj_fn(kon)
        if not resto:
            print('แปลครบแล้ว', flush=True); break
        aro = resto[:a.n]
        t = time.time()
        res = voki(prompt_fn(aro, kon), sistemo, a.modelo, exe)
        if res is None:
            print('หยุด: ผิดพลาดซ้ำหลายครั้ง รันคำสั่งเดิมอีกครั้งเพื่อทำต่อ', flush=True); break
        teksto, d = res
        bonaj, malbonaj = analizi(teksto, aro)
        skribi(celo, bonaj, fonto)
        ti, to = protokoli(a.modelo, tasko, len(aro), len(bonaj), len(malbonaj), d, round(time.time() - t))
        print(f'ชุด {k+1}: {len(bonaj)}/{len(aro)} คำ, บรรทัดเสีย {len(malbonaj)}, in {ti} out {to} tok, '
              f'{round(time.time()-t)} วิ, เหลือ {len(resto)-len(bonaj)}', flush=True)
        for m in malbonaj[:3]: print('  เสีย:', m, flush=True)
        if len(bonaj) < len(aro) * 0.5:   # ป้องกันเสียโควตาฟรีถ้ารูปแบบคำตอบเพี้ยน
            malaj += 1
            if malaj >= 2:
                print('หยุด: คำตอบใช้ไม่ได้ 2 ชุดติดกัน', flush=True); break
        else:
            malaj = 0

# ---------- คำใบ้จากส่วนย่อยของคำ ----------

_VORTARO = None
def vortaro():
    """คำไทยทั้งหมดใน theo-vortaro.txt ใช้ตัดคำ (ไม่ใช่เฉพาะคำที่แปลแล้ว จึงตัดคำผิดที่น้อยลง)"""
    global _VORTARO
    if _VORTARO is None:
        _VORTARO = set()
        for w in open(os.path.join(AQ, 'theo-vortaro.txt'), encoding='utf-8'):
            for p in w.strip().split(', '):
                if len(p) >= 2 and '.' not in p: _VORTARO.add(p)
    return _VORTARO

def sugestoj(vorto, kon, maks=4):
    """ตัดคำด้วย DP (ครอบคลุมมากสุด แล้วจำนวนส่วนน้อยสุด) แล้วแนบคำแปลของส่วนที่รู้แล้ว"""
    if ', ' in vorto: vorto = vorto.split(', ')[0]
    voc = vortaro()
    n = len(vorto)
    best = [(0, 0, None)] * (n + 1)  # (ตัวอักษรที่ครอบคลุม, -จำนวนส่วน, ย้อนกลับ)
    for i in range(1, n + 1):
        best[i] = (best[i-1][0], best[i-1][1], (i-1, None))
        for j in range(max(0, i - 25), i - 1):  # ส่วนยาว >= 2
            s = vorto[j:i]
            if s != vorto and (s in voc or s in kon):
                c = (best[j][0] + (i - j), best[j][1] - 1, (j, s))
                if c[:2] > best[i][:2]: best[i] = c
    partoj, i = [], n
    while i > 0:
        j, s = best[i][2]
        if s: partoj.append(s)
        i = j
    partoj.reverse()
    return ' | '.join([f'{s}={kon[s].split(";")[0][:60]}' for s in partoj
                       if s in kon and kon[s].strip(' ?')][:maks])

def prompt_traduki(aro, kon):
    linioj = []
    for v in aro:
        h = sugestoj(v, kon)
        linioj.append(v + (f'\thint: {h}' if h else ''))
    return 'Translate these Thai headwords:\n' + '\n'.join(linioj)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--n', type=int, default=300, help='จำนวนคำต่อชุด')
    ap.add_argument('--aroj', type=int, default=1, help='จำนวนชุด')
    ap.add_argument('--modelo', default='sonnet')
    a = ap.parse_args()
    farenda = [w.strip() for w in open(os.path.join(AQ, 'farenda.txt'), encoding='utf-8') if w.strip()]
    ruli(lambda kon: [w for w in farenda if w not in kon], SISTEMO, prompt_traduki,
         os.path.join(DAT, 'ai.tsv'), 'ai', 'traduki', a)

if __name__ == '__main__':
    main()
