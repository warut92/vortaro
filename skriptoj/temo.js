//TEMO KAJ TIPARO — ธีมและฟอนต์ (บันทึกใน localStorage, ใช้ร่วมกันทุกหน้า)
//โหลดใน <head> เพื่อให้ธีมถูกใช้ก่อนหน้าเว็บแสดงผล (ไม่กะพริบ)

const TEMOJ = {
  auto:      'อัตโนมัติ (ตามระบบ)',
  hela:      'สว่าง',
  malhela:   'มืด',
  naturo:    'ธรรมชาติ',
  cyber:     'ไซเบอร์',
  antikva:   'โบราณ',
  moderna:   'ทันสมัย',
  kosmo:     'อวกาศ',
  plain:     'plain',
  plainmalhela: 'dark plain',
  viola:     'ม่วง',
  ruga:      'แดง',
  oranga:    'ส้ม',
  griza:     'เทา',
  bruna:     'น้ำตาล'
}

//ฟอนต์ไทย: url = ไฟล์ CSS ที่ต้องโหลด (โหลดเฉพาะฟอนต์ที่ถูกเลือก)
const LW = 'https://cdn.jsdelivr.net/gh/lazywasabi/thai-web-fonts@7/fonts/'
const TAJAJ_TIPAROJ = {
  'Sarabun':                 LW + 'Sarabun/Sarabun.css',
  'Kanit':                   LW + 'Kanit/Kanit.css',
  'Prompt':                  LW + 'Prompt/Prompt.css',
  'Loma':                    LW + 'Loma/Loma.css',
  'Mali':                    LW + 'Mali/Mali.css',
  'Tlwg Typewriter':         LW + 'TlwgTypewriter/TlwgTypewriter.css',
  'Tlwg Typist':             LW + 'TlwgTypist/TlwgTypist.css',
  'Sriracha':                LW + 'Sriracha/Sriracha.css',
  'Srisakdi':                LW + 'Srisakdi/Srisakdi.css',
  'Boon':                    'https://cdn.jsdelivr.net/gh/lazywasabi/thai-web-fonts@7.6.0/fonts/Boon/Boon.css',
  'Garuda':                  LW + 'Garuda/Garuda.css',
  'Umpush':                  LW + 'Umpush/Umpush.css',
  'IBM Plex Sans Thai Looped': 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai+Looped:wght@400;500;700&display=swap'
}

//ฟอนต์ละติน (ไม่มีอักษรไทยในตัว อักษรไทยจึงใช้ฟอนต์ไทยที่เลือกแทน)
const GF = 'https://fonts.googleapis.com/css2?display=swap&family='
const LATINAJ_TIPAROJ = {
  'Verdana':          null,
  'Georgia':          null,
  'Times New Roman':  null,
  'Courier New':      null,
  'Trebuchet MS':     null,
  'Roboto':           GF + 'Roboto:wght@400;700',
  'Lora':             GF + 'Lora:ital,wght@0,400;0,700;1,400',
  'Merriweather':     GF + 'Merriweather:ital,wght@0,400;0,700;1,400',
  'EB Garamond':      GF + 'EB+Garamond:ital,wght@0,400;0,700;1,400',
  'Comfortaa':        GF + 'Comfortaa:wght@400;700',
  'Orbitron':         GF + 'Orbitron:wght@400;700',
  'Source Code Pro':  GF + 'Source+Code+Pro:wght@400;700'
}

const TIPAROJ = Object.assign({}, LATINAJ_TIPAROJ, TAJAJ_TIPAROJ)

//ส่วนที่ตั้งฟอนต์ได้ — '' = ค่าเริ่มต้น
const TIPARAJ_CELOJ = {
  latina:   'อักษรลาติน',
  taja:     'อักษรไทย',
  gxenerala:'ทั่วไป (ทั้งหน้า)',
  kapvorto: 'คำหลัก',
  subvorto: 'คำรอง'
}

const AGORDA_SXLOSILO = 'vortaro-agordoj'
//ขนาด/ตัวหนา/ตัวเอียง ของคำหลักและคำรอง
const STILAJ_CELOJ = { kapvorto: 'คำหลัก', subvorto: 'คำรอง' }
const GRANDECOJ = [12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 48]

const DEFAULTAJ = {
  temo: 'auto', latina: '', taja: '', gxenerala: '', kapvorto: '', subvorto: '',
  kapvorto_grandeco: '', kapvorto_grasa: false, kapvorto_kursiva: false,
  subvorto_grandeco: '', subvorto_grasa: false, subvorto_kursiva: false
}

function legiAgordojn() {
  try {
    const a = JSON.parse(localStorage.getItem(AGORDA_SXLOSILO))
    return Object.assign({}, DEFAULTAJ, a || {})
  } catch (e) {
    return Object.assign({}, DEFAULTAJ)
  }
}

function konserviAgordojn(a) {
  try { localStorage.setItem(AGORDA_SXLOSILO, JSON.stringify(a)) } catch (e) {}
}

function sxargiTiparon(nomo) {
  const url = TIPAROJ[nomo]
  if (!url || document.querySelector('link[data-tiparo="' + nomo + '"]')) return
  const l = document.createElement('link')
  l.rel = 'stylesheet'
  l.href = url
  l.dataset.tiparo = nomo
  document.head.appendChild(l)
}

const citi = nomo => '"' + nomo + '"'

function aplikiAgordojn(a) {
  const r = document.documentElement
  r.dataset.temo = a.temo in TEMOJ ? a.temo : 'auto'

  for (const celo in TIPARAJ_CELOJ) if (a[celo]) sxargiTiparon(a[celo])

  //ฟอนต์พื้นฐาน = ฟอนต์ละติน ตามด้วยฟอนต์ไทย
  //(ฟอนต์ละตินไม่มีอักษรไทย เบราว์เซอร์จึงใช้ฟอนต์ถัดไปกับอักษรไทยเอง)
  const baza = [a.latina && citi(a.latina), a.taja && citi(a.taja), 'var(--tiparo-temo)']
    .filter(Boolean).join(', ')
  r.style.setProperty('--tiparo-baza', baza)
  const kun = nomo => nomo ? citi(nomo) + ', ' + baza : ''
  for (const celo of ['gxenerala', 'kapvorto', 'subvorto']) {
    if (a[celo]) r.style.setProperty('--tiparo-' + celo, kun(a[celo]))
    else r.style.removeProperty('--tiparo-' + celo)
  }

  //ขนาด ตัวหนา ตัวเอียง
  const meti = (nomo, valoro) => valoro ? r.style.setProperty(nomo, valoro) : r.style.removeProperty(nomo)
  for (const celo in STILAJ_CELOJ) {
    meti('--' + celo + '-grandeco', a[celo + '_grandeco'] ? a[celo + '_grandeco'] + 'px' : '')
    meti('--' + celo + '-pezo', a[celo + '_grasa'] ? 'bold' : '')
    meti('--' + celo + '-stilo', a[celo + '_kursiva'] ? 'italic' : '')
  }
}

aplikiAgordojn(legiAgordojn())
