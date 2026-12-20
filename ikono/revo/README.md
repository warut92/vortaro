# ไอคอนหมวดคำจาก Reta Vortaro (ReVo)

ไฟล์ `*.svg` ในโฟลเดอร์นี้คือภาพสัญลักษณ์หมวดคำ (fakoj) ของ Reta Vortaro
คัดลอกจาก https://reta-vortaro.de/revo/smb/ เมื่อวันที่ 20-12-2026

- ที่มา (source): https://github.com/revuloj/voko-grundo/tree/master/smb
  (ต้นฉบับเป็นไฟล์ MetaPost `*.mp` ที่แปลงเป็น SVG)
- ลิขสิทธิ์: © ผู้พัฒนา Reta Vortaro / revuloj
- สัญญาอนุญาต: **GNU General Public License version 2** (ดูไฟล์ `LICENSE` ในโฟลเดอร์นี้)

ไฟล์เหล่านี้ใช้สัญญาอนุญาต GPL-2.0 ตามต้นฉบับ ไม่ใช่ MIT แบบโค้ดส่วนอื่นของโปรเจกต์

## การแก้ไข (ตาม GPL-2.0 ข้อ 2a)

20-12-2026 — แก้ `GRA.svg`, `FON.svg`, `TEKS.svg` ให้เบราว์เซอร์แสดงผลถูกต้อง:
- `clip-path="url(#CLIP1);"` → `clip-path="url(#CLIP1)"` (เครื่องหมาย `;` ทำให้เบราว์เซอร์ไม่ใช้ clip path)
- เพิ่ม `clip-rule="evenodd"` ใน `<clipPath>` เพื่อให้ตัวอักษร G / F ถูกเจาะเป็นสีขาว

เดิมทั้งสามไฟล์แสดงเป็นรูปทึบสีดำ (วงกลม/สี่เหลี่ยม) ตอนนี้ตรงกับไฟล์ PNG ของ ReVo แล้ว
ไฟล์อื่นไม่ได้แก้ไข
