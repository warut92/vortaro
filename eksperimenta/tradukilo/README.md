# tradukilo — แปลคำไทย → เอสเปรันโต

แปลคำจาก `theo-vortaro.txt` (รายการคำไทย) เป็นภาษาเอสเปรันโต โดยใช้คำประสมก่อน แล้วจึงใช้รากศัพท์เฉพาะ

**ผลลัพธ์:** `../theo.tsv` (ข้อมูล) และ `../theo.html` (หน้าค้นหา ใช้ CSS และธีมของหน้าหลัก)

## ขั้นตอน

| ขั้น | คำสั่ง | ใช้ token | หน้าที่ |
|---|---|---|---|
| 1 | `python prep.py` | ไม่ใช้ | กลับด้าน `eoth-vortaro.js` เพื่อนำคำแปลที่มีอยู่แล้วมาใช้ → `fiksa.tsv` ส่วนคำที่เหลือเรียงจากสั้นไปยาว → `farenda.txt` |
| 2 | `python traduki.py --n 300 --aroj 200 > progreso.log` | ใช้ (Sonnet) | แปลคำใน `farenda.txt` ทีละชุด พร้อมคำใบ้จากคำแปลของส่วนย่อย → `datumoj/ai.tsv` |
| 3a | `python revizii.py --tasko demandoj --aroj 30 > progreso.log` | ใช้ (Opus) | แปลใหม่เฉพาะคำที่ได้แค่ "?" → `datumoj/revizio.tsv` |
| 3b | `python kunigi.py` แล้วตามด้วย `python revizii.py --tasko specoj --aroj 10 > progreso.log` | ใช้ (Sonnet) | แก้คำใน `kontrolo.txt` ที่ชนิดคำไม่ตรงกับท้ายคำ → `datumoj/revizio.tsv` |
| 4 | `python kunigi.py` | ไม่ใช้ | รวมทุกแหล่ง → `../theo.tsv` + `../theo.html` และตรวจชนิดคำ → `kontrolo.txt` |

- ทุกคำสั่งหยุดแล้วรันต่อได้ จะข้ามคำที่ทำไปแล้ว
- ถ้าชนโควตาแพ็กเกจ สคริปต์จะรอจนถึงเวลารีเซ็ตแล้วทำต่อเอง
- ดูความคืบหน้า: `python monitori.py 1000` (พิมพ์หนึ่งบรรทัดทุก 1,000 คำ อ่านจาก `progreso.log`)
- ใช้ `claude.exe` ที่มากับส่วนขยาย Claude Code ใน VSCodium หรือ VS Code โดยอัตโนมัติ ไม่ต้องมี API key

## ไฟล์

| ไฟล์ | |
|---|---|
| `datumoj/ai1.tsv` | ชุดทดลอง 1,000 คำแรก (แปลในแชต) |
| `datumoj/ai.tsv` | ผลจากขั้น 2 |
| `datumoj/revizio.tsv` | ผลจากขั้น 3 ใช้แทนคำแปลเดิมตอนรวม |
| `datumoj/protokolo.jsonl` | บันทึก token และเวลาของแต่ละชุด |
| `fiksa.tsv`, `farenda.txt`, `kontrolo.txt` | ไฟล์ชั่วคราว สร้างใหม่ได้ด้วย `prep.py` / `kunigi.py` |
| `sxablono.html` | แม่แบบหน้าค้นหา |

**ลำดับความสำคัญตอนรวม:** `ai` < `revizio` < `fiksa` (พจนานุกรมเดิมและชุด 1,000 คำชนะเสมอ)
