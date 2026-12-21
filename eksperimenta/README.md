# eksperimenta — งานทดลอง

| ที่อยู่ | เนื้อหา |
|---|---|
| `theo.html` | พจนานุกรมไทย-เอสเปรันโต (หน้าทดลอง) ลิงก์จาก `pri.html` |
| `theo.tsv` | ข้อมูลของหน้า `theo.html` (ไทย ⇥ ชนิดคำ ⇥ เอสเปรันโต ⇥ ที่มา) |
| `tradukilo/` | เครื่องมือสร้าง `theo.tsv` และ `theo.html` จากรายการคำไทย `tradukilo/theo-vortaro.txt` (ดู `tradukilo/README.md`) |
| `datumoj/` | รายการข้อมูล: `etimologia-vortaro.txt` (ที่มาของคำ), `tajaj-vortoj.txt` (ชื่อหน่วยงานไทย), `ul.txt` (รายการคำ) |
| `provoj/` | หน้าและสคริปต์ทดลองเก่า (`addon.html`, `fusejs.html`, `kontrol-bro.html`, `test.html`, `vortaro.py`, `countWord.py`, ส่วนขยายเบราว์เซอร์ `kromaĵo/`) ไม่ได้ลิงก์จากหน้าหลัก และบางไฟล์อ้าง path ที่ไม่มีอยู่แล้ว |


## ขั้นต่อไป
- ส่งเฉพาะ 2,017 คำที่ได้แค่ "?" ไปให้ Opus แปลใหม่
- ส่ง 813 คำใน kontrolo.txt กลับไปแก้ชนิดคำอัตโนมัติ
