---
name: revo-vortaro
description: Look up an Esperanto word on Reta Vortaro (reta-vortaro.de) and draft a full Thai entry line for eoth-vortaro.js — main word, derivatives, verb type, numbered senses, subject codes {XXX} from img.fak icons, and timestamps. Use when the user says "คำต่อไป <word>", gives a word or an existing line from eoth-vortaro.js to expand, or asks to look a word up on ReVo / retavortaro. Draft only; never edit the file.
---

# ReVo → eoth-vortaro.js entry drafting

The user edits eoth-vortaro.js **by hand**. Never modify the file; show the draft line(s) in a code block for copy-paste. Reply in Thai.

## 1. Read the current line
`grep -n "<root>" eoth-vortaro.js` — note the existing line (codes like `{UL}`, level `[n]`, `[w]` marks, existing meanings, timestamps) and whether derivatives already exist as separate headwords elsewhere (mention duplicates/cross-refs like `>> ŝraŭbo`).

## 2. Fetch from ReVo
**Preferred (fast, local XML):** `scripts/revox.py` reads a local clone of ReVo's XML sources (`~/.cache/revo-fonto`, override with env `REVO_FONTO`) — a whole block of ~150 words in under 1 s, compact output (one line per drv/sense: `* kap (tr) {FAK} //(f)// EO-definition | en: …`).
```
python -I .claude/skills/revo-vortaro/scripts/revox.py --lines <scratchpad>/revo/X/orig.txt > <scratchpad>/revo/X_x.txt
python -I .claude/skills/revo-vortaro/scripts/revox.py <word> [<word>…]
```
`--lines` skips `<!-- -->` comments, already-timestamped lines and affix lines. Read the `!!` flags: several articles, ReVo headword differs (→ change headword), NOT IN REVO with did-you-mean (typos), verb-type mismatch, derivatives not in ReVo. Update the data with `git -C ~/.cache/revo-fonto pull` then `revox.py --reindex`. If the clone is missing: `git clone --depth 1 --filter=blob:none --sparse https://github.com/revuloj/revo-fonto ~/.cache/revo-fonto && git -C ~/.cache/revo-fonto sparse-checkout set revo cfg` and put the voko-grundo DTDs (vokosgn, vokourl, vokoxml, vokoenh, vokomll .dtd) in `~/.cache/revo-fonto/dtd/`. Examples are not printed; fall back to the online script below when examples matter.

**Fallback (online, slow):**
```
python -I .claude/skills/revo-vortaro/scripts/revo.py <word> <scratchpad>/revo [--brief]
```
Use `--brief` (no example sentences) when doing many words at once; long articles like ŝtono are otherwise too big. For a batch, loop over the words and save each output to a file.
The script first looks the word up in ReVo's index (`/revo/inx/kap_<letter>.html`), because file names are irregular (harmonio → `harmon1.html`, helikoptero → `heliko.html`, horizontalo → `horizo1.html`). Only if that fails does it guess `https://reta-vortaro.de/revo/art/<root>.html` (x-system: ĉ→cx ĝ→gx ĥ→hx ĵ→jx ŝ→sx ŭ→ux; the file name is the root, sometimes truncated, e.g. ŝraŭbo → `sxraux.html`, ŝpari → `sxpar.html`). It prints definitions + examples, only **angle/france/germane** translations, and an `=== img.fak ===` list of subject icons per headword/sense. Check the URL it prints is the right article (e.g. `spar.html` is the fish *sparo*, not *ŝpari*). Examples may mention unlisted derivatives (elŝpruci, ekŝpruci, ŝranketo, telerŝranko…) — include useful ones.

## 3. Decide Thai meanings
Priority: **Esperanto definition first**, then English, then French, then German. If a translation looks wrong (e.g. EN "standoff" for ŝraŭbkanelo), follow EO + FR/DE and say so. Keep the user's existing Thai meanings unless clearly wrong/typo — point out typos (e.g. พุ่งออกมาก, เหริยญ) rather than silently changing the user's own text.

## 4. Line format
```
headword {CODE} [n] //(tr)// 1. ความหมาย, ความหมาย, 2. {CODE} ..., 3. //(f)// ...; derivative {CODE} [w] //(ntr)// ความหมาย = synonym; phrase ความหมาย @old-timestamp@ @new-timestamp@
```
- Senses numbered `1. … , 2. …`; derivatives separated by `; `.
- Verb type after the word: `//(tr)//` or `//(ntr)//`.
- **Every parenthesised tag is wrapped in `// //`**: `//(f)//` (figure), `//(al iu)//`, `//(sonimito)//`, `//(frazaĵo)//`, `//(evitinde)//`. Thai explanatory parentheses, e.g. "(แบบแมว)", stay plain.
- Synonyms/refs: `= domaĝi`; alternatives joined with `/`: `kirasŝranko/monŝranko/gardoŝranko`.
- Keep existing `{UL}`, `[n]`, `[w]`, and the `*` right after a headword (it marks a Fundamento word: `hundo* {UL} [4] …`).
- Code placement (as the file does it): on a **headword** subject codes go **after** `[n]`, while `{UL}` stays before it (`hundo {UL} [4] {ZOO} …`, `heliko [x] {ZOO} …`). On a **derivative** they go before `[w]` (`flughaveno {AVI} [w]`) and before the verb type (`ŝraŭbigi {TEK} //(tr)//`). On a sense they go after the number (`1. {TEKS} ปั่น`).
- Use ReVo's headword (the word marked in the h1 / first drv) as the line's headword, even if the file has another form (ofta → **ofte**, originalo → **originala**, operacii → **operacio**, honoro → **honori**, ŝvito → **ŝviti**, horizontalo → **horizontala**). Keep `{UL}`/`[n]` on the new headword; the old headword becomes a derivative and takes the `[w]` that the new headword had as a derivative, if any (e.g. `honoro [6] …; honori [w] …` → `honori [6] …; honoro [w] …`). Remind the user that this can change alphabetical order.
- Skip affix/ending lines (headword starting with `-` or ending with `-`, e.g. `-o`, `-obl-`, `-os`); keep them verbatim.
- If the script prints `OTHER ARTICLES WITH THIS HEADWORD` (homonyms, e.g. oleo → `ole1` tree genus vs `ole` oil), fetch the one matching the line's meaning; mention the other sense if useful.
- Keep lines the user has already expanded (with a recent timestamp) as they are unless asked. If ReVo has no article, leave the line untouched and say so.
- Many words at once: write drafts to a scratch file keyed by headword, then rebuild the selected block in file order (unchanged lines verbatim), so the user can paste one block.

## 5. Subject codes from img.fak
Wherever ReVo shows `<img src="../smb/XXX.png" class="fak">`, put `{XXX}` on that headword/derivative/sense. The png name normally equals the code; if not, map by its title (e.g. SXIP → `{SHI}`). If a png code isn't in this list, ask the user instead of inventing one.

| Code | EO | Thai |
|---|---|---|
| AGR | agrokulturo | เกษตรกรรม |
| ARKE | arkeologio | โบราณคดี |
| ARKI | arkitekturo | สถาปัตยกรรม |
| AST | astronomio | ดาราศาสตร์ |
| AUT | aŭtomobiloj | ยานพาหนะ |
| AVI | aviado | การบิน |
| BAK | bakteriologio, virusologio | แบคทีเรียวิทยา, ไวรัสวิทยา |
| BELA | belartoj | วิจิตรศิลป์ |
| BELE | beletro | วรรณวิจิตร |
| BIB | biblio | พระคริสต์ธรรมคัมภีร์ |
| BIO | biologio, biontologio | ชีววิทยา |
| BOT | botaniko | พฤกษศาสตร์ |
| BUD | budhismo | พุทธศาสนา |
| EKOL | ekologio | นิเวศวิทยา |
| EKON | ekonomiko, financo, komerco | เศรษฐศาสตร์, การเงิน, การค้า |
| ELE | elektro | ไฟฟ้า |
| ELET | elektrotekniko | อิเล็กทรอนิกส์ |
| ESP | esperantismo | เอสเปรันโตนิยม |
| FER | fervojoj | รถไฟ |
| FIL | filozofio | ปรัชญา |
| FIZ | fiziko | ฟิสิกส์ |
| FIZL | fiziologio | สรีรวิทยา |
| FON | fonetiko | สัทศาสตร์ |
| FOT | fotografio, optiko | การถ่ายภาพ, ทัศนศาสตร์ |
| GEN | genealogio | ลำดับเครือญาติ |
| GEOD | geodezio, topografio | ภูมิมาตรศาสตร์, การแผนที่ |
| GEOG | geografio | ภูมิศาสตร์ |
| GEOL | geologio | ธรณีวิทยา |
| GRA | gramatiko | ไวยากรณ์ |
| HER | heraldiko | มุทราศาสตร์ |
| HIN | hinduismo | ศาสนาฮินดู |
| HIS | historio | ประวัติศาสตร์ |
| ANA | homa anatomio, histologio | กายวิภาคศาสตร์, มิญชวิทยา |
| HOR | hortikulturo, arbokulturo, silvikulturo | พืชกรรมสวน |
| ISL | islamo | อิสลาม |
| JUR | juro | กฎหมาย |
| KAL | kalendaro, tempomezurado | ปฏิทิน, หน่วยเวลา |
| KAT | katolikismo | คาทอลิก |
| KEM | kemio, biokemio | เคมี, ไบโอเคมี |
| KIN | kinoarto | ภาพยนตร์ |
| KIR | kirurgio | ศัลยกรรม |
| KOMP | komputiko | คอมพิวเตอร์ |
| KON | konstrutekniko | การก่อสร้าง |
| KRI | kristanismo | ศาสนาคริสต์ |
| KUI | kuirarto | อาหาร |
| LIN | lingvistiko, filologio | ภาษาศาสตร์, นิรุกติศาสตร์ |
| MAR | maraferoj | ทะเล |
| MAS | maŝinoj, mekaniko | เครื่องกล |
| MAT | matematiko | คณิตศาสตร์ |
| MAH | materialismo historia | วัตถุนิยมประวัติศาสตร์ |
| MED | medicino, farmacio | แพทยศาสตร์, เภสัชศาสตร์ |
| MET | meteologio | สภาพอากาศ |
| MIL | militaferoj | สงคราม |
| MIN | mineralogio | แร่วิทยา |
| MIT | mitologio | ปรัมปราวิทยา |
| MUZ | muziko | ดนตรี |
| NOM | nomoj | ชื่อ |
| PAL | paleontologio | บรรพชีวินวิทยา |
| PED | pedagogio | การศึกษา |
| PERS | personoj | คน |
| POE | poetiko, poezio | กวี |
| POL | politiko, sociologio, administrado | การเมือง, สังคมศาสตร์, การบริหารจัดการ |
| POSX | poŝto | ไปรษณีย์ |
| PRA | prahistorio | ก่อนประวัติศาสตร์ |
| TIP | presarto, libroj | การพิมพ์ |
| PSI | psikologio, psikiatrio | จิตวิทยา |
| RAD | radiofonio | วิทยุ |
| REL | religioj | ศาสนา |
| RET | retoj, Interreto | เครือข่าย, อินเทอร์เน็ต |
| SCI | sciencoj | วิทยาศาสตร์ |
| SHI | ŝipkonstruado, navigado | เรือ, การเดินเรือ |
| SPO | sporto, ludoj | กีฬา |
| TEA | teatro | การละคร |
| TEK | teknikoj | เทคนิค |
| TEKS | teksindustrio, vestoj | เสื้อผ้า |
| TEL | telekomunikoj | การสื่อสาร |
| TRA | trafiko | การจราจร |
| ZOO | zoologio | สัตววิทยา |
| THA | tajlandaj aferoj | เรื่องเกี่ยวกับไทย (ไม่มีใน ReVo; ไม่ใส่จาก img.fak) |

## 6. Timestamps
Format `@dd-mm-yyyy hh:mm:ss@` (get now with `date "+%d-%m-%Y %H:%M:%S"`). If the line already has timestamps, **keep them all** and append the new one at the end (`@26-05-2024 12:30:51@ @13-12-2026 11:08:02@`). If none, add just the new one.

## 7. Reply layout
1. Source URL + article version.
2. Short ReVo summary: senses (EO meaning in Thai) and derivatives; table with EN/FR/DE when helpful.
3. The draft line in a code block.
4. Brief notes: what changed vs. the old line, codes added, doubtful translations, typos, duplicates elsewhere in the file.

When the user pastes their edited lines and asks for something (e.g. add codes), apply only that change and keep their text verbatim.
