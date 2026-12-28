//PRESI — จัดหน้าพจนานุกรมสำหรับพิมพ์/บันทึกเป็น PDF
//ใช้: vortaro (eoth-vortaro.js), fakindeksoj_ARR (vinjetoj.js), TAJAJ_TIPAROJ/LATINAJ_TIPAROJ (temo.js)
//ทั้งหมดอยู่ใน IIFE เพื่อไม่ให้ชื่อตัวแปรชนกับ temo.js / vinjetoj.js
(() => {
'use strict'

// ===== ฟอนต์ =====
//ใช้รายการฟอนต์เดียวกับหน้าตั้งค่าธีม (skriptoj/temo.js)
const LATINAJ = typeof LATINAJ_TIPAROJ === 'object' ? LATINAJ_TIPAROJ : {}
const TAJAJ = typeof TAJAJ_TIPAROJ === 'object' ? TAJAJ_TIPAROJ : {}
const CXIUJ_TIPAROJ = Object.assign({}, LATINAJ, TAJAJ)

//เติมตัวเลือกใน <select class="tiparoj" data-grupoj="latina taja"> แบบเดียวกับ pri.html
function plenigiTiparojn() {
  const grupoj = { latina: ['อักษรลาติน', LATINAJ], taja: ['อักษรไทย', TAJAJ] }
  for (const s of document.querySelectorAll('select.tiparoj')) {
    s.innerHTML = ''
    s.add(new Option('ค่าเริ่มต้น', ''))
    for (const g of s.dataset.grupoj.split(' ')) {
      const og = document.createElement('optgroup')
      og.label = grupoj[g][0]
      for (const nomo of Object.keys(grupoj[g][1])) {
        const o = new Option(nomo, nomo)
        o.style.fontFamily = '"' + nomo + '"'
        og.appendChild(o)
      }
      s.appendChild(og)
    }
  }
}

//โหลดไฟล์ CSS ของฟอนต์ (ถ้ามี) แล้วรอให้ไฟล์ฟอนต์โหลดเสร็จจริง ก่อนวัดขนาดตัวอักษร
async function sxargiTiparojn(nomoj) {
  nomoj = [...new Set(nomoj.filter(Boolean))]
  const jam = new Set([...document.querySelectorAll('link[data-tiparo]')].map(l => l.dataset.tiparo))
  await Promise.all(nomoj.filter(n => CXIUJ_TIPAROJ[n] && !jam.has(n)).map(n => new Promise(r => {
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = CXIUJ_TIPAROJ[n]
    l.dataset.tiparo = n
    l.onload = l.onerror = r
    document.head.appendChild(l)
  })))
  const provoj = []
  for (const n of nomoj) for (const v of ['', 'bold ', 'italic ', 'italic bold '])
    provoj.push(document.fonts.load(v + '16px "' + n + '"', 'Aaĉĝŭ กขคํ่').catch(() => {}))
  await Promise.all(provoj)
  await document.fonts.ready
}

// ===== การตั้งค่า =====
const PRESA_SXLOSILO = 'vortaro-presi'
//ฟอนต์เริ่มต้น = ฟอนต์ที่เลือกไว้ในหน้าตั้งค่าธีม (ถ้ามี)
const TEMA = typeof legiAgordojn === 'function' ? legiAgordojn() : {}
const DEFAULTAJ_P = {
  kapvorto: TEMA.kapvorto || '', kapvorto_pt: 10, kap_grasa: true, kap_kursiva: false,
  subvorto: TEMA.subvorto || '', subvorto_pt: 9, sub_grasa: true, sub_kursiva: false,
  latina: TEMA.latina || 'EB Garamond', korpo_pt: 9,
  taja: TEMA.taja || 'Sarabun', taja_skalo: 95,
  pagxo: 'A4', kolumnoj: 2, interspaco: 7, supra: 14, malsupra: 12, interna: 18, ekstera: 12,
  linio: 1.3, pendo: 1, interartikolo: 0.15, gxisrandigi: false, gvidvortoj: true,
  de: 'A', gxis: 'Z', fakoj: 'revo', subvortoj_linio: false, fundamento: true,
  niveloj: false, bildoj: false, antauxparto: true,
  //เล่มเย็บกลาง (หน้า A6)
  l_kolumnoj: 2, l_korpo_pt: 7, l_kapvorto_pt: 7.5, l_subvorto_pt: 7, l_linio: 1.25,
  l_supra: 7, l_malsupra: 6, l_interna: 9, l_ekstera: 6, l_interspaco: 4, l_yk: 8, l_markoj: true
}
const PAGXGRANDOJ = { A4: [210, 297], A5: [148, 210], B5: [176, 250], Letter: [215.9, 279.4], A6: [105, 148.5] }

const kampoj = [...document.querySelectorAll('[data-agordo]')]

function legiKonservitajn() {
  try { return Object.assign({}, DEFAULTAJ_P, JSON.parse(localStorage.getItem(PRESA_SXLOSILO)) || {}) }
  catch (e) { return Object.assign({}, DEFAULTAJ_P) }
}
function skribiFormon(ag) {
  for (const k of kampoj) {
    const v = ag[k.dataset.agordo]
    if (k.type === 'checkbox') k.checked = !!v
    else k.value = v
    //ค่าที่ไม่มีในรายการแล้ว (เช่น ฟอนต์ที่บันทึกจากเวอร์ชันก่อน) → ค่าเริ่มต้น
    if (k.tagName === 'SELECT' && k.value !== String(v)) k.value = DEFAULTAJ_P[k.dataset.agordo]
  }
}
function legiFormon() {
  const ag = Object.assign({}, DEFAULTAJ_P)
  for (const k of kampoj) {
    const nomo = k.dataset.agordo
    if (k.type === 'checkbox') ag[nomo] = k.checked
    else if (k.type === 'number') ag[nomo] = k.value === '' || isNaN(+k.value) ? DEFAULTAJ_P[nomo] : +k.value
    else ag[nomo] = k.value.trim()
  }
  ag.kolumnoj = Math.max(1, Math.min(4, Math.round(ag.kolumnoj)))
  return ag
}
function konservi(ag) { try { localStorage.setItem(PRESA_SXLOSILO, JSON.stringify(ag)) } catch (e) {} }

const citiT = n => n ? '"' + n.replace(/["\\]/g, '') + '"' : 'serif'

//ตั้งตัวแปร CSS ให้ element (หนังสือ หรือ ตัวอย่างฟอนต์)
function aplikiVariablojn(el, ag) {
  const s = el.style
  const [l, h] = PAGXGRANDOJ[ag.pagxo] || PAGXGRANDOJ.A4
  const v = {
    '--f-kap': citiT(ag.kapvorto || ag.latina), '--f-sub': citiT(ag.subvorto || ag.latina),
    '--f-lat': citiT(ag.latina), '--f-taja': citiT(ag.taja),
    '--korpo-pt': ag.korpo_pt + 'pt', '--kap-pt': ag.kapvorto_pt + 'pt', '--sub-pt': ag.subvorto_pt + 'pt',
    '--kap-pezo': ag.kap_grasa ? 'bold' : 'normal', '--kap-stilo': ag.kap_kursiva ? 'italic' : 'normal',
    '--sub-pezo': ag.sub_grasa ? 'bold' : 'normal', '--sub-stilo': ag.sub_kursiva ? 'italic' : 'normal',
    '--taja-skalo': ag.taja_skalo + '%', '--linio': ag.linio,
    '--pendo': ag.pendo + 'em', '--interartikolo': ag.interartikolo + 'em',
    '--vicigo': ag.gxisrandigi ? 'justify' : 'left',
    '--pl': l + 'mm', '--ph': h + 'mm', '--interspaco': ag.interspaco + 'mm',
    '--supra': ag.supra + 'mm', '--malsupra': ag.malsupra + 'mm',
    '--interna': ag.interna + 'mm', '--ekstera': ag.ekstera + 'mm'
  }
  for (const k in v) s.setProperty(k, v[k])
  document.getElementById('pagxa-stilo').textContent = '@page { size: ' + l + 'mm ' + h + 'mm; margin: 0 }'
}

// ===== ข้อมูล =====
const ALFABETO = 'A B C Ĉ D E F G Ĝ H Ĥ I J Ĵ K L M N O P R S Ŝ T U Ŭ V Z'.split(' ')
//ลำดับอักษรเอสเปรันโต: Intl.Collator('eo') ใช้ไม่ได้ใน Chrome (ไม่มีกฎภาษา eo จึงเรียง ĉ ปนกับ c)
//จึงแปลง ĉ→"c~" ฯลฯ: "~" มากกว่าทุกตัวอักษร a–z → คำที่ขึ้นต้นด้วย ĉ อยู่หลัง c ทั้งหมดและก่อน d
const ORDA = { ĉ: 'c~', ĝ: 'g~', ĥ: 'h~', ĵ: 'j~', ŝ: 's~', ŭ: 'u~' }
const ordaSxlosilo = s => s.replace(/[ĉĝĥĵŝŭ]/g, c => ORDA[c])
const esk = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const TAJA_RE = /[\u0E00-\u0E7F]+/g
//อนุญาต <sup> <sub> จากข้อมูล (เช่น NH<sub>3</sub>, 10<sup>-6</sup>) — tag อื่นยังถูก escape
const tajigi = s => esk(s).replace(TAJA_RE, '<span class="th">$&</span>')
  .replace(/&lt;(\/?)(sup|sub)&gt;/g, '<$1$2>')
const EO_SIGNOJ = /^[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'’\-\/!?.,:()]+$/
const EO_LITERO = /[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ]/

const ARTIKOLOJ = vortaro.normalize('NFC').split('\n')
  //>. และ >> เป็นเครื่องหมายในไฟล์ข้อมูล (เช่น บรรทัด ">." ท้ายไฟล์) — หน้าเว็บหลักก็ลบทิ้ง (skripto.js)
  .map(l => l.replace(/<!--.*?-->/g, '').replace(/>\.|>>/g, '').trim())
  .filter(l => l && !l.startsWith('<!--') && !/^\S$/.test(l))
  .map(linio => {
    const kap = linio.split(/\s/)[0].replace(/\*$/, '')
    return { linio, kap, sxlosilo: kap.replace(/-/g, '').toLowerCase() }
  })
  .filter(a => EO_LITERO.test(a.sxlosilo))   //คำหลักต้องมีตัวอักษร
  .map(a => Object.assign(a, { orda: ordaSxlosilo(a.sxlosilo) }))
  .sort((a, b) => a.orda < b.orda ? -1 : a.orda > b.orda ? 1 : 0)

//วันที่ปรับปรุงล่าสุดของข้อมูล
const LASTA_DATO = (() => {
  let plej = ''
  for (const m of vortaro.matchAll(/@(\d{2})-(\d{2})-(\d{4}) \d{2}:\d{2}:\d{2}@/g)) {
    const s = m[3] + m[2] + m[1]
    if (s > plej) plej = s
  }
  return plej ? plej.slice(6, 8) + '-' + plej.slice(4, 6) + '-' + plej.slice(0, 4) : ''
})()

//หมวดคำ: {ZOO} → [ไอคอน, ชื่อ EO, ชื่อไทย]
const FAKOJ = new Map((typeof fakindeksoj_ARR !== 'undefined' ? fakindeksoj_ARR : [])
  .map(([kodo, emoji, eo, th]) => [kodo.replace(/[{}]/g, ''), { emoji, eo, th: th || '' }]))

const SEN_REVO = new Set(['THA'])
const STELO = '<img class="fu" src="../ikono/stelo.svg" alt="*" title="Fundamento">'
function fakHTML(kodo, ag) {
  if (ag.fakoj === 'kasxi') return ''
  const f = FAKOJ.get(kodo)
  //ไอคอน ReVo (ikono/revo/*.svg, GPL-2.0) — {THA} ไม่มีใน ReVo จึงใช้อีโมจิแทน
  if (ag.fakoj === 'revo' && f && !SEN_REVO.has(kodo))
    return '<img class="fak-revo" src="../ikono/revo/' + kodo + '.svg" alt="' + esk(kodo) + '" title="' + esk(f.th) + '">'
  if ((ag.fakoj === 'emoji' || ag.fakoj === 'revo') && f) return '<span class="fak">' + f.emoji + '</span>'
  return '<span class="fak-k">' + esk(kodo.toLowerCase()) + '</span>'
}

//ข้อความธรรมดา: //(tr)// ที่ถูกแทนด้วย \u0001…\u0002 → ตัวเอียง, อักษรไทย → <span class="th">
const teksto = t => t.split(/(\u0001[^\u0002]*\u0002|\u0003[^\u0004]*\u0004)/)
  .map(p => p.startsWith('\u0001') ? '<i class="gr">(' + tajigi(p.slice(1, -1)) + ')</i>'
    : p.startsWith('\u0003') ? '<i class="ekz">' + tajigi(p.slice(1, -1)) + '</i>'
    : tajigi(p))
  .join('')

//แยกบรรทัดของพจนานุกรมเป็น "ชิ้น" HTML ที่สมบูรณ์ในตัว (แยกตรงช่องว่าง)
//เพื่อให้ตัดคำหลักยาว ๆ ข้ามคอลัมน์/หน้าได้โดยไม่ทำให้ tag เสีย
function tokenigi(linio, ag) {
  let bildo = null
  const s = linio
    .replace(/<!--.*?-->/g, '')
    .replace(/@[^@]*@/g, '')
    .replace(/IMG:\[(.*?)\]/g, (m, u) => { if (!bildo) bildo = u; return '' })
    .replace(/WIKI:\[.*?\]/g, '')
    .replace(/\[revo:[^\]]*\]/g, '')
    .replace(/\{UL\}/g, '')
    .replace(/ ?\{OA\d+\}/g, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\/\/\((.*?)\)\/\//g, (m, t) => '\u0001' + t.replace(/\s+/g, '\u00A0') + '\u0002')
    //ตัวอย่างประโยค //Mi estas…// → ตัวเอียง (ทีละคำ เพื่อให้ยังตัดบรรทัดได้)
    .replace(/\/\/([^(\/][^\/]*?)\/\//g, (m, t) => t.trim().split(/\s+/).map(v => '\u0003' + v + '\u0004').join(' '))
    .replace(/>>|>\./g, '')   //ตัดเครื่องหมาย >> และ >. ออก
  const krudaj = s.trim().split(/\s+/).filter(Boolean)
  const kap = krudaj.shift() || ''
  const fund = kap.endsWith('*')
  //คำจาก Fundamento: ดาว 5 แฉก (ikono/stelo.svg) ต่อท้ายคำหลัก
  const eroj = ['<span class="kap">' + tajigi(kap.replace(/\*$/, '')) + '</span>' +
    (fund && ag.fundamento ? STELO : '')]

  let subStato = false   //ชิ้นก่อนหน้าลงท้ายด้วย ; → คำละตินถัดไปคือคำรอง
  let unuaSub = false
  for (const t of krudaj) {
    let h, m, sub = false
    if ((m = t.match(/^\{([A-Za-z]{2,5})\}([,;.]?)$/))) {
      h = fakHTML(m[1], ag) + m[2]
    } else if ((m = t.match(/^\[([0-9xw])\]([,;]?)$/))) {
      h = (ag.niveloj ? '<span class="nv">' + m[1] + '</span>' : '') + m[2]
    } else if (/^\d{1,2}\.$/.test(t)) {
      h = '<b class="sn">' + t + '</b>'
    } else if (/^[a-h]\)$/.test(t)) {
      h = '<i class="sn">' + t + '</i>'
    } else if (subStato && EO_SIGNOJ.test(t) && EO_LITERO.test(t)) {
      sub = true
      const mm = t.match(/^(.*?)([,;:]?)$/)
      h = '<span class="sub">' + esk(mm[1]) + '</span>' + mm[2]
      if (unuaSub && ag.subvortoj_linio) h = '<br>' + h
    } else {
      h = teksto(t)
    }
    if (h) eroj.push(h)
    if (t.endsWith(';')) { subStato = true; unuaSub = true }
    else { subStato = sub; unuaSub = false }
  }
  if (bildo && ag.bildoj) eroj.push('<img class="bildo" src="' + esk(bildo) + '" alt="">')
  return eroj
}

// ===== การจัดหน้า =====
const libro = document.getElementById('libro')
const statoEl = document.getElementById('stato')
const stato = t => { statoEl.textContent = t }
const pauzo = () => new Promise(r => setTimeout(r, 0))

let pagxoj = []        // {el, speco, unua, lasta}
let kolumnoj = []
let kolIdx = 0
let nunaSpeco = 'vortaro'
let AG = null

function novaPagxo(speco) {
  nunaSpeco = speco
  const n = pagxoj.length + 1
  const p = document.createElement('div')
  p.className = 'pagxo ' + (n % 2 ? 'nepara' : 'para')
  const kunKapo = speco === 'vortaro' && AG.gvidvortoj
  p.innerHTML = (kunKapo ? '<header class="kapo"><span class="kap gv-unua"></span><span class="kap gv-lasta"></span></header>' : '') +
    '<div class="korpo">' + '<div class="kol"></div>'.repeat(speco === 'blanka' ? 0 : AG.kolumnoj) + '</div>' +
    (kunKapo ? '<footer class="piedo"></footer>' : '')
  libro.appendChild(p)
  pagxoj.push({ el: p, speco, unua: '', lasta: '' })
  kolumnoj = [...p.querySelectorAll('.kol')]
  kolIdx = 0
  return p
}

function sekvaKol() {
  kolIdx++
  if (kolIdx >= kolumnoj.length) novaPagxo(nunaSpeco)
}
const kol = () => kolumnoj[kolIdx]
const tauxgas = k => k.scrollHeight <= k.clientHeight + 1
const malplena = k => k.childElementCount <= 1   //มีแค่ element ที่เพิ่งใส่

function notiGvidvorton(kap) {
  const pg = pagxoj[pagxoj.length - 1]
  if (!pg.unua) pg.unua = kap
  pg.lasta = kap
}

async function atendiBildojn(el) {
  await Promise.all([...el.querySelectorAll('img')].map(img =>
    Promise.race([img.decode().catch(() => img.remove()), new Promise(r => setTimeout(r, 5000))])))
}

//วาง element ทั้งก้อน (ไม่ตัด): ถ้าไม่พอให้ย้ายไปคอลัมน์ถัดไป
function metiTuton(el) {
  let k = kol()
  k.appendChild(el)
  if (!tauxgas(k) && !malplena(k)) { el.remove(); sekvaKol(); kol().appendChild(el) }
}

let linioPx = 14
function metiLiteron(litero) {
  const d = document.createElement('div')
  d.className = 'litero'
  d.textContent = litero + ' ' + litero.toLowerCase()
  const k = kol()
  k.appendChild(d)
  //หัวอักษรต้องมีที่ว่างตามหลังอย่างน้อย 2 บรรทัด ไม่ให้ค้างอยู่ท้ายคอลัมน์
  if (!malplena(k) && d.offsetTop + d.offsetHeight + 2.2 * linioPx > k.clientHeight) {
    d.remove(); sekvaKol(); kol().appendChild(d)
  }
}

const kunigi = eroj => eroj.join(' ').replace(/^<br>/, '')

async function metiArtikolon(kap, eroj) {
  let dauxrigo = false
  while (eroj.length) {
    const k = kol()
    const p = document.createElement('p')
    p.className = dauxrigo ? 'art dauxr' : 'art'
    p.innerHTML = kunigi(eroj)
    k.appendChild(p)
    if (AG.bildoj && p.querySelector('img')) await atendiBildojn(p)
    if (tauxgas(k)) { notiGvidvorton(kap); return }

    //หาจำนวนชิ้นมากที่สุดที่ยังพอดีคอลัมน์ (binary search)
    let lo = 0, hi = eroj.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      p.innerHTML = kunigi(eroj.slice(0, mid))
      if (tauxgas(k)) lo = mid; else hi = mid - 1
    }
    let n = lo
    if (n < 3 && !malplena(k)) n = 0          //ไม่ทิ้งเศษสั้น ๆ ไว้ท้ายคอลัมน์ ย้ายไปทั้งคำ
    if (n === 0 && malplena(k)) n = Math.max(1, lo)  //คอลัมน์ว่างแต่ยังไม่พอ (เช่น รูปใหญ่): ใส่อย่างน้อย 1 ชิ้น
    if (n === 0) {
      p.remove()
    } else {
      p.innerHTML = kunigi(eroj.slice(0, n))
      notiGvidvorton(kap)
      eroj = eroj.slice(n)
      dauxrigo = true
    }
    sekvaKol()
  }
}

function titolaPagxo(nombro) {
  const p = novaPagxo('titolo')
  p.classList.add('titolo-pagxo')
  p.querySelector('.korpo').outerHTML =
    '<div class="t1">พจนานุกรม<br>เอสเปรันโต–ไทย</div>' +
    '<div class="t2">Vortaro Esperanta–Taja</div>' +
    '<div class="t3">' + nombro.toLocaleString('en-US') + ' คำหลัก' +
    (LASTA_DATO ? '<br>ปรับปรุงล่าสุด ' + LASTA_DATO : '') +
    '<br>vortaro.warut.net</div>'
}

function legendo() {
  novaPagxo('antaux')
  const ero = (s, d) => metiTuton(Object.assign(document.createElement('p'), { className: 'legendo-ero', innerHTML: s + ' = ' + tajigi(d) }))
  const titolo = s => metiTuton(Object.assign(document.createElement('div'), { className: 'legendo-titolo', innerHTML: tajigi(s) }))
  titolo('คำอธิบายสัญลักษณ์')
  const gr = [
    ['fin', 'ตัวลงท้าย (finaĵo)'], ['pre', 'อุปสรรค (prefikso)'], ['suf', 'ปัจจัย (sufikso)'],
    ['adv', 'กริยาวิเศษณ์ (adverbo)'], ['pro', 'สรรพนาม (pronomo)'], ['prep', 'บุพบท (prepozicio)'],
    ['kon', 'สันธาน (konjunkcio)'], ['ekkrio', 'อุทาน'], ['tr', 'สกรรมกริยา (transitiva verbo)'],
    ['ntr', 'อกรรมกริยา (netransitiva verbo)'], ['x', 'สกรรมกริยาและอกรรมกริยา'],
    ['ril', 'คำเชื่อมความ (rilata vorto)'], ['f', 'อุปมา, เชิงเปรียบเทียบ (figurasence)'],
    ['frazaĵo', 'สำนวน'], ['evitinde', 'ควรหลีกเลี่ยง']
  ]
  for (const [k, d] of gr) ero('<i class="gr">(' + k + ')</i>', d)
  ero('=', 'มีความหมายเหมือนกับ')
  ero('→', 'โปรดดู')
  if (AG.fundamento) ero(STELO, 'คำจาก Fundamento de Esperanto')
  if (AG.niveloj) {
    ero('<span class="nv">0</span>–<span class="nv">9</span>', 'กลุ่มคำพบบ่อย จาก Bazaj radikoj Esperanto-Esperanto (Wouter F. Pilger)')
    ero('<span class="nv">x</span>', 'คำพบบ่อยเพิ่มเติม จาก iOREL')
    ero('<span class="nv">w</span>', 'คำที่เพิ่มโดยผู้เรียบเรียง')
  }
  if (AG.fakoj !== 'kasxi' && FAKOJ.size) {
    titolo('หมวดคำ')
    for (const [kodo, f] of FAKOJ) ero(fakHTML(kodo, AG), f.th + ' (' + f.eo + ')')
    if (AG.fakoj === 'revo') metiTuton(Object.assign(document.createElement('p'), {
      className: 'legendo-ero',
      innerHTML: '<small>' + tajigi('ไอคอนหมวดคำจาก Reta Vortaro (reta-vortaro.de), สัญญาอนุญาต GNU GPL v2') + '</small>'
    }))
  }
}

// ===== เล่มเย็บกลาง: จัดหน้า A6 ลงกระดาษ A4 (imposition) =====
//กระดาษ A4 แนวตั้ง 1 แผ่น = ครึ่งบน + ครึ่งล่าง แต่ละครึ่ง = แผ่นพับ 1 แผ่น (หน้า A6 ซ้าย-ขวา, หน้า-หลัง = 4 หน้า)
//ลำดับแบบ "ตัดแล้ววางซ้อน" (cut & stack): ในยกที่มี A4 M แผ่น
//  แผ่นพับที่ k (0 = นอกสุด): k < M อยู่ครึ่งบนของ A4 แผ่นที่ k, k ≥ M อยู่ครึ่งล่างของแผ่นที่ k − M
//  → ตัดทั้งปึกครั้งเดียว วางกองครึ่งบนทับกองครึ่งล่าง แล้วพับ ได้ลำดับหน้าถูกต้องทันที
//แผ่นพับ k ในเล่ม N หน้า: ด้านหน้า [N−2k | 2k+1], ด้านหลัง [2k+2 | N−2k−1] (พิมพ์สองหน้าแบบพลิกด้านยาว)
function malplenaPagxo(n) {
  const d = document.createElement('div')
  d.className = 'pagxo blanka ' + (n % 2 ? 'nepara' : 'para')
  return d
}
function marko(f, css) {
  const m = document.createElement('div')
  m.className = 'marko'
  m.style.cssText = css
  f.appendChild(m)
}
function imposiYkon(pp, ykNum, folioNum) {
  const M = Math.max(1, Math.ceil(pp.length / 8))   //จำนวนกระดาษ A4
  const N = 8 * M                                    //จำนวนหน้า (เติมหน้าว่างท้ายยก)
  const P = i => pp[i - 1] || malplenaPagxo(i)
  for (let m = 0; m < M; m++) {
    for (const antaux of [true, false]) {
      const titolo = document.createElement('div')
      titolo.className = 'folio-titolo'
      titolo.textContent = 'ยก ' + ykNum + ' · กระดาษ A4 แผ่นที่ ' + (folioNum + m) + ' · ' + (antaux ? 'ด้านหน้า' : 'ด้านหลัง')
      const f = document.createElement('div')
      f.className = 'folio'
      ;[m, m + M].forEach((k, vico) => {
        const d = document.createElement('div')
        d.className = 'duono'
        const [mal, dek] = antaux ? [N - 2 * k, 2 * k + 1] : [2 * k + 2, N - 2 * k - 1]
        d.append(P(mal), P(dek))
        f.appendChild(d)
        if (AG.l_markoj && antaux) {
          //เลขแผ่นพับ (ลำดับจากนอกสุด) ที่รอยพับ ขอบล่างของแต่ละครึ่ง
          const l = document.createElement('div')
          l.className = 'folio-marko'
          l.style.top = (vico * 148.5 + 144.5) + 'mm'
          l.textContent = 'ยก ' + ykNum + ' · แผ่นพับ ' + (k + 1) + '/' + (2 * M)
          f.appendChild(l)
        }
      })
      if (AG.l_markoj) {
        //เส้นตัด (กลางแผ่นแนวนอน) ที่ขอบซ้าย-ขวา, เส้นพับ (กลางแนวตั้ง) ที่ขอบบน กลาง และล่าง
        marko(f, 'left:0; top:148.4mm; width:7mm; height:.2mm')
        marko(f, 'right:0; top:148.4mm; width:7mm; height:.2mm')
        marko(f, 'left:104.9mm; top:0; width:.2mm; height:6mm')
        marko(f, 'left:104.9mm; top:142.5mm; width:.2mm; height:12mm')
        marko(f, 'left:104.9mm; bottom:0; width:.2mm; height:6mm')
      }
      libro.append(titolo, f)
    }
  }
  return M
}
function imposi() {
  const pp = pagxoj.map(p => p.el)
  libro.innerHTML = ''
  let yk = Math.max(0, Math.round(AG.l_yk))
  if (yk % 2) yk++                       //แบบตัดแล้ววางซ้อน ต้องมีแผ่นพับเป็นจำนวนคู่
  const poYk = yk ? yk * 4 : pp.length  //จำนวนหน้า A6 ต่อยก
  let folioj = 0, ykoj = 0, plejDika = 0
  for (let s = 0; s < pp.length; s += poYk) {
    const M = imposiYkon(pp.slice(s, s + poYk), ++ykoj, folioj + 1)
    folioj += M
    plejDika = Math.max(plejDika, 2 * M)
  }
  document.getElementById('pagxa-stilo').textContent = '@page { size: 210mm 297mm; margin: 0 }'
  return { folioj, ykoj, plejDika }
}

let laboranta = false
async function krei(libreto = false) {
  if (laboranta) return
  laboranta = true
  const butonoj = [document.getElementById('krei'), document.getElementById('krei-libreton')]
  const presiBut = document.getElementById('presi')
  for (const b of butonoj) b.disabled = true
  presiBut.disabled = true
  try {
    AG = legiFormon()
    konservi(AG)
    //เล่มเย็บกลาง: หน้า A6 และใช้ค่าในกลุ่ม "เล่มเย็บกลาง" แทน
    if (libreto) Object.assign(AG, {
      pagxo: 'A6', kolumnoj: Math.max(1, Math.min(3, Math.round(AG.l_kolumnoj))),
      korpo_pt: AG.l_korpo_pt, kapvorto_pt: AG.l_kapvorto_pt, subvorto_pt: AG.l_subvorto_pt, linio: AG.l_linio,
      supra: AG.l_supra, malsupra: AG.l_malsupra, interna: AG.l_interna, ekstera: AG.l_ekstera,
      interspaco: AG.l_interspaco
    })
    stato('กำลังโหลดฟอนต์…')
    await sxargiTiparojn([AG.kapvorto, AG.subvorto, AG.latina, AG.taja])
    aplikiVariablojn(libro, AG)
    libro.style.zoom = 1   //วัดขนาดที่ 100% เสมอ แล้วค่อยคืนค่าซูมตอนจบ
    libro.innerHTML = ''
    pagxoj = []

    //เลือกช่วงอักษร
    const de = Math.max(0, ALFABETO.indexOf(AG.de))
    const gxis = ALFABETO.indexOf(AG.gxis) < 0 ? ALFABETO.length - 1 : ALFABETO.indexOf(AG.gxis)
    const cxio = de === 0 && gxis === ALFABETO.length - 1
    const elektitaj = ARTIKOLOJ.filter(a => {
      const i = ALFABETO.indexOf(a.sxlosilo[0].toUpperCase())
      return i < 0 ? cxio : i >= de && i <= gxis
    })

    if (AG.antauxparto) {
      titolaPagxo(elektitaj.length)
      legendo()
      //ให้เนื้อหาเริ่มที่หน้าขวา (เลขคี่) เหมือนหนังสือจริง
      if (pagxoj.length % 2 === 1) novaPagxo('blanka')
    }

    novaPagxo('vortaro')
    const sondilo = document.createElement('p')
    sondilo.className = 'art'
    sondilo.textContent = 'Ag'
    kol().appendChild(sondilo)
    linioPx = sondilo.offsetHeight || linioPx
    sondilo.remove()

    let lasta = null
    for (let i = 0; i < elektitaj.length; i++) {
      const a = elektitaj[i]
      const litero = a.sxlosilo[0].toUpperCase()
      if (litero !== lasta) { metiLiteron(litero); lasta = litero }
      await metiArtikolon(a.kap, tokenigi(a.linio, AG))
      if (i % 150 === 0) {
        stato('กำลังจัดหน้า… ' + i.toLocaleString('en-US') + ' / ' + elektitaj.length.toLocaleString('en-US') + ' คำ, ' + pagxoj.length + ' หน้า')
        await pauzo()
      }
    }

    //หัวกระดาษ: คำแรก–คำสุดท้ายของหน้า และเลขหน้า
    pagxoj.forEach((pg, i) => {
      if (pg.speco !== 'vortaro' || !AG.gvidvortoj) return
      pg.el.querySelector('.gv-unua').textContent = pg.unua
      pg.el.querySelector('.gv-lasta').textContent = pg.lasta
      pg.el.querySelector('.piedo').textContent = i + 1
    })
    if (libreto) {
      const r = imposi()
      stato('✓ เล่มเย็บกลาง: ' + pagxoj.length + ' หน้า A6 → ' + r.ykoj + ' ยก, กระดาษ A4 ' + r.folioj + ' แผ่น (พิมพ์ ' +
        r.folioj * 2 + ' หน้า) — กด ② แล้วเลือกพิมพ์สองหน้า พลิกด้านยาว' +
        (r.plejDika > 12 ? ' ⚠ ยกละ ' + r.plejDika + ' แผ่นพับ หนาเกินไปสำหรับเย็บกลาง ลองตั้ง "แผ่นพับต่อยก" ให้น้อยลง' : ''))
    } else {
      stato('✓ เสร็จแล้ว: ' + pagxoj.length + ' หน้า (' + elektitaj.length.toLocaleString('en-US') + ' คำหลัก) — กด ② เพื่อบันทึก PDF')
    }
    presiBut.disabled = false
  } catch (e) {
    console.error(e)
    stato('⚠ เกิดข้อผิดพลาด: ' + e.message)
  } finally {
    libro.style.zoom = zomo
    for (const b of butonoj) b.disabled = false
    laboranta = false
  }
}

// ===== ตัวอย่างฟอนต์ =====
const SPECIMENO = ARTIKOLOJ.filter(a => /^(abelo|aboni)$/.test(a.kap)).map(a => a.linio)
let specimenaTempo = null
function montriSpecimenon() {
  clearTimeout(specimenaTempo)
  specimenaTempo = setTimeout(async () => {
    const ag = legiFormon()
    await sxargiTiparojn([ag.kapvorto, ag.subvorto, ag.latina, ag.taja])
    const el = document.getElementById('specimeno')
    aplikiVariablojn(el, ag)
    el.innerHTML = SPECIMENO.map(l => '<p class="art">' + kunigi(tokenigi(l, Object.assign({}, ag, { bildoj: false }))) + '</p>').join('')
  }, 300)
}

// ===== ซูม (เฉพาะบนจอ ไม่มีผลกับ PDF) =====
const ZOMA_SXLOSILO = 'vortaro-presi-zomo'
const zomoNivelo = document.getElementById('zomo-nivelo')
let zomo = +localStorage.getItem(ZOMA_SXLOSILO) || 1
function metiZomon(z) {
  zomo = Math.min(4, Math.max(0.2, Math.round(z * 100) / 100))
  libro.style.zoom = zomo
  zomoNivelo.textContent = Math.round(zomo * 100) + '%'
  try { localStorage.setItem(ZOMA_SXLOSILO, zomo) } catch (e) {}
}
//ขนาดหน้ากระดาษจริงบนจอ (px ที่ zoom 1)
function pagxaGrando() {
  const p = libro.querySelector('.folio, .pagxo')
  if (!p) return null
  const z = zomo
  libro.style.zoom = 1
  const g = { l: p.offsetWidth, h: p.offsetHeight }
  libro.style.zoom = z
  return g
}
function zomi(ago) {
  const PASxOJ = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4]
  const g = pagxaGrando()
  const lar = window.innerWidth - libro.getBoundingClientRect().left - 40
  if (ago === '+') metiZomon(PASxOJ.find(p => p > zomo + 0.001) || 4)
  else if (ago === '-') metiZomon([...PASxOJ].reverse().find(p => p < zomo - 0.001) || 0.2)
  else if (ago === 'lar' && g) metiZomon(lar / g.l)
  else if (ago === 'pag' && g) metiZomon(Math.min(lar / g.l, (window.innerHeight - 40) / g.h))
  else metiZomon(1)
}
document.getElementById('zomilo').addEventListener('click', e => {
  const b = e.target.closest('button[data-zomo]')
  if (b) zomi(b.dataset.zomo)
})
libro.addEventListener('wheel', e => {
  if (!e.ctrlKey) return
  e.preventDefault()
  metiZomon(zomo * (e.deltaY < 0 ? 1.1 : 1 / 1.1))
}, { passive: false })
metiZomon(zomo)

// ===== เริ่มต้น =====
plenigiTiparojn()
for (const s of document.querySelectorAll('select.literoj'))
  s.innerHTML = ALFABETO.map(l => '<option>' + l + '</option>').join('')
skribiFormon(legiKonservitajn())
for (const k of kampoj) k.addEventListener('input', montriSpecimenon)
montriSpecimenon()

document.getElementById('krei').addEventListener('click', () => krei())
document.getElementById('krei-libreton').addEventListener('click', () => krei(true))
document.getElementById('presi').addEventListener('click', () => window.print())
document.getElementById('restarigi').addEventListener('click', () => { skribiFormon(DEFAULTAJ_P); montriSpecimenon() })
//presi.html#krei → สร้างหน้าทันทีเมื่อเปิด
if (location.hash === '#krei') krei()
if (location.hash === '#libreto') krei(true)
})()
