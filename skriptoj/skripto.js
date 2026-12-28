//E alfabeto
let E_alfabeto = `
A
B
C
Ĉ
D
E
F
G
Ĝ
H
Ĥ
I
J
Ĵ
K
L
M
N
O
P
R
S
Ŝ
T
U
Ŭ
V
Z`
//[1] preni vortaron de la dosiero th-vortaro.js kile STRING
vortaro = vortaro.concat(E_alfabeto)
let cxiuj_vortoj_HTML = vortaro;
//ŝanĝi  /// al tag <i> kaj aliaj
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\/\/\((.*?)\)\/\//g, '<i>($1)</i>')
//forigi la etikedon HTML kommento
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/<!--.*?-->/g, '---')
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/---/g, '')
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\>\./g, '')
//Oficialaj Aldonoj: {OA1}-{OA10} → insigno (la teksto restas "OA1" por serĉi)
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\{OA(\d+)\}/g, '<oa title="Oficiala Aldono $1">OA$1</oa>')
//spaceto antaŭ la stelo: "monarĥo */monarko" → "monarĥo*/monarko"
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/([A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ]) +\*(?=[\s\/])/g, '$1*')
//steloj de Fundamento ĉe subvortoj: "; ĥemiisto* /kemiisto" aŭ "; a/b*" → stelo antaŭ la koncerna vorto
const STEL_VORTO = "[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'\\-]+(?: [A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'\\-]+)*\\*?"
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(new RegExp('(; *)(' + STEL_VORTO + '(?: ?/ ?' + STEL_VORTO + ')*)', 'g'),
  (m, komenco, grupo) => !grupo.includes('*') ? m : komenco + grupo.split(/ ?\/ ?/).map(v => v.endsWith('*')
    ? '<fu title="Fundamento"></fu><span class="subvorto">' + v.slice(0, -1) + '</span>'
    : '<span class="subvorto">' + v + '</span>').join('/'))
//kapvorto "a*/b" → "a* /b", por ke la stelo de "a" estu rekonata sube
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/^([^\s*\/]+\*)\//gm, '$1 /')
//kapvorto "a/b*" → a/★b (<fu> sen atributoj, ĉar la kapvorto finiĝas ĉe la unua spaceto)
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/^[^\s;]+(?: (?:\[[0-9xw]\])?\/[^\s;]+)?/gm, kapo =>
  kapo.replace(/\/([^\s*\/]+)\*/g, '/<fu></fu>$1'))
//forigi la markon por vortoj de la unua libro
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\{\U\L\}/g, '')
//ŝanĝi >> al la signo →
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\>\>/g, '→')
// cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/(^[a-z-].*)(\[)/g, '<h1>$</h1>$2')
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/(^[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ-].+?)(\s)/gm, '<h>$1</h> ')
//vortoj el la Fundamento: * post la kapvorto → stelo (<fu>) antaŭ <h>, ekster la kapvorto por ne ĝeni la serĉon
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/^<h>(.+?)\*<\/h>/gm, '<fu title="Fundamento"></fu><h>$1</h>')
// cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/(^[A-ZĈĜĤĴŜŬ])$/gm, '<h>$1</h> ')
//por sencoj
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/(1)\. /gm, '① ')
.replace(/(2)\. /gm, '② ')
.replace(/(3)\. /gm, '③ ')
.replace(/(4)\. /gm, '④ ')
.replace(/(5)\. /gm, '⑤ ')
.replace(/(6)\. /gm, '⑥ ')
.replace(/(7)\. /gm, '⑦ ')
.replace(/(8)\. /gm, '⑧ ')
.replace(/(9)\. /gm, '⑨ ')
.replace(/(10)\. /gm, '⑩ ')
//por rimarkaj notoj
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\@rimarko:(.+?)\@/g, '<o><abbr title="$1">📝</abbr></o>')
//por redakt-dato
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\@(.+?)\@/g, '<o><abbr title="$1">⏰</abbr></o>')
//la etikedo por bildoj
//loading="lazy": la retumilo elŝutas bildon nur kiam ĝi estas videbla
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/IMG:\[(.*?)\]/gm, (m, url) => {
  const img = '<img src="' + url + '" loading="lazy">'
  //ligilo por bildo el Vikipedio (antaŭe farita per DOM post ĉiu serĉo)
  const dosiero = url.match(/100px-(.+)$/)
  return dosiero ? '<a href="https://eo.wikipedia.org/wiki/Dosiero:' + dosiero[1] + '" target="_blank">' + img + '</a>' : img
})
//la atikedoj por vikipedia paĝo
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/WIKI:\[(.*?)\]/g, ' <a href="$1" target="_blank"><img src="https://en.wikipedia.org/favicon.ico" alt="wikipdia" style="width:20px;height:auto;"></a>')
//solvi cimon ĉe IMG
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/https:<i>upload/gm, 'https://upload')
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/https:<\/i>upload/gm, 'https://upload')

//niveloj [0]-[9], [x], [w] → insigno (la teksto restas "8"/"x"/"w", sen krampoj)
const NIVELAJ_TITOLOJ = {
  x: 'คำศัพท์ที่พบบ่อยเพิ่มเติม (iOREL)',
  w: 'คำที่เพิ่มโดยผู้เรียบเรียง'
}
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/\[([0-9xw])\]/g, (m, n) =>
  '<nv class="nv-' + (/\d/.test(n) ? 'n' : n) + '" title="' + (NIVELAJ_TITOLOJ[n] || 'คำศัพท์ที่พบบ่อย กลุ่ม ' + n + ' (Bazaj radikoj Esperanto-Esperanto)') + '">' + n + '</nv>')

//konverti la fakideksojn kun speciala etikedo
cxiuj_vortoj_HTML = cxiuj_vortoj_HTML.replace(/(\{.{3,4}\})/g, '<fak>$1</fak>')


//konverti al ARRAY
let disigitaj_vortoj = cxiuj_vortoj_HTML.split(/\n/g);

//por tuta vortaro (uzata ankaŭ de hazardilo.js)
const tuta_vortaro_senspaceto = disigitaj_vortoj.filter(vorto => vorto !== "")

//Esperanta ordo: krei la Collator UNUFOJE (localeCompare(..., 'eo') kreas ĝin ĉe ĉiu komparo)
const eoKolacio = new Intl.Collator('eo')
const forigiEtikedojn = s => s.replace(/<[^>]*>/g, '')
//por ignori la signon -
const ordigaSxlosilo = s => forigiEtikedojn(s).replace(/-/g, '').toLowerCase()
const lauxafabelta_arangxo = (a, b) => eoKolacio.compare(ordigaSxlosilo(a), ordigaSxlosilo(b))

//ĉiuj formoj de la kapvorto: "motociklo/motorciklo", "monarĥo* /monarko" → ['motociklo', 'motorciklo']
const RE_KAPVORTOJ = /^[^\s\/;]+(?:\s*\/\s*[^\s\/;]+)*/
const kapvortaFormoj = linio => {
  const m = forigiEtikedojn(linio.replace(/<nv.*?<\/nv>/g, '')).trim().match(RE_KAPVORTOJ)
  return m ? m[0].toLowerCase().split('/').map(v => v.replace(/\*/g, '').trim()) : []
}

//Prepari ĉiujn artikolojn UNUFOJE kaj ordigi ilin laŭ Esperanta ordo.
//Tiel la serĉo nur filtras jam ordigitan liston — neniu ordigo dum tajpado.
const ARTIKOLOJ = tuta_vortaro_senspaceto.map(linio => {
  const kap = linio.match(/^(?:<fu[^>]*><\/fu>)?<h>(.*?)<\/h>/)
  return {
    linio,
    teksto: forigiEtikedojn(linio),                       //por serĉi (sen HTML-etikedoj)
    kap: kap ? forigiEtikedojn(kap[1]).toLowerCase() : '', //kapvorto
    kapoj: kapvortaFormoj(linio),                         //ĉiuj formoj de "a/b"
    sxlosilo: ordigaSxlosilo(linio),                       //por ordigi
    html: null                                             //HTML por montri, kreita nur kiam bezonata
  }
}).sort((a, b) => eoKolacio.compare(a.sxlosilo, b.sxlosilo))

//La tuta vortaro (etc/tuto.html). En index.html #tuto estas kaŝita, do ne plenigu ĝin:
//tio kreis grandegan DOM kaj elŝutis ĉiujn bildojn ĉe malfermo de la paĝo.
const tutoEl = document.getElementById('tuto')
if (tutoEl && tutoEl.style.display !== 'none') {
  tutoEl.innerHTML = ARTIKOLOJ.map(a => a.linio).join('<br>')
}

let disigitaj_vortoj_al_kunmetitaj_vortoj = cxiuj_vortoj_HTML.split(/\n|;/g);
disigitaj_vortoj_al_kunmetitaj_vortoj = disigitaj_vortoj_al_kunmetitaj_vortoj.filter(vorto => vorto !== "")

//serĉi kvanton da vortoj
const statistikoEl = document.getElementById("statistiko")
if (statistikoEl) {
  statistikoEl.innerHTML = tuta_vortaro_senspaceto.length.toLocaleString("en-US") + " คำหลัก " + (disigitaj_vortoj_al_kunmetitaj_vortoj.length - tuta_vortaro_senspaceto.length).toLocaleString("en-US") + " คำรอง " + (typeof rearangxita_dato !== 'undefined' ? rearangxita_dato : '') + " 🏠";
}

//sekurigi specialajn signojn ( ) [ ] . * ktp. por RegExp
const eskapiRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const eskapiHTML = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

//klarigoj de la mallongigoj kaj signoj (samaj kiel la listo en pri.html)
const MALLONGIGOJ = {
  fin: 'ตัวลงท้าย (finaĵo)',
  pre: 'อุปสรรค (prefikso)',
  pref: 'อุปสรรค (prefikso)',
  suf: 'ปัจจัย (sufikso)',
  adj: 'คำคุณศัพท์ (adjektivo)',
  adv: 'กริยาวิเศษณ์ (adverbo)',
  pro: 'สรรพนาม (pronomo)',
  pron: 'สรรพนาม (pronomo)',
  prep: 'บุพบท (prepozicio)',
  kon: 'สันธาน (konjunkcio)',
  ekkrio: 'อุทาน (ekkrio)',
  tr: 'สกรรมกริยา (transitiva verbo)',
  ntr: 'อกรรมกริยา (netransitiva verbo)',
  x: 'สกรรมกริยาและอกรรมกริยา (transitiva kaj netransitiva verbo)',
  ril: 'คำเชื่อมความ (rilata vorto)',
  f: 'อุปมา, เชิงเปรียบเทียบ (figurasence)',
  //pliaj mallongigoj (la ĉefaj estas ankaŭ en pri.html)
  figure: 'อุปมา, เชิงเปรียบเทียบ (figurasence)',
  evitinde: 'ควรหลีกเลี่ยง (evitinde)',
  malofte: 'ไม่ค่อยใช้, พบน้อย (malofte)',
  komune: 'ภาษาทั่วไป, ความหมายทั่วไป (komune)',
  arkaismo: 'คำโบราณ, เลิกใช้แล้ว (arkaismo)',
  neologismo: 'คำใหม่, คำสร้างใหม่ (neologismo)',
  neologisme: 'คำใหม่, คำสร้างใหม่ (neologismo)',
  'frazaĵo': 'วลี, สำนวน (frazaĵo)',
  'prepoziciaĵo': 'วลีที่ทำหน้าที่บุพบท (prepoziciaĵo)',
  prefikso: 'อุปสรรค (prefikso)',
  pronomo: 'สรรพนาม (pronomo)',
  adverbo: 'กริยาวิเศษณ์ (adverbo)',
  konj: 'สันธาน (konjunkcio)',
  konjunkcio: 'สันธาน (konjunkcio)',
  'dependiga konjunkcio': 'สันธานเชื่อมอนุประโยค (dependiga konjunkcio)',
  interjekcio: 'อุทาน (interjekcio)',
  interjekcie: 'ใช้เป็นคำอุทาน (interjekcie)',
  sonimito: 'คำเลียนเสียง (sonimito)',
  plurale: 'ใช้ในรูปพหูพจน์ (plurale)',
  metonimie: 'นามนัย, เรียกสิ่งหนึ่งแทนอีกสิ่งที่เกี่ยวข้อง (metonimie)',
  poezie: 'ใช้ในบทกวี (poezie)',
  vulgare: 'คำหยาบ (vulgare)',
  familiare: 'ภาษากันเอง (familiare)',
  'malŝate': 'เชิงดูถูก (malŝate)',
  ironie: 'เชิงประชดประชัน (ironie)',
  'ofte ironie': 'มักใช้เชิงประชดประชัน (ofte ironie)',
  respekte: 'เชิงแสดงความเคารพ (respekte)',
  emfaze: 'ใช้เน้นความ (emfaze)',
  PIV: 'คำจากพจนานุกรม PIV (Plena Ilustrita Vortaro)',
  ReVo: 'คำจากพจนานุกรม ReVo (Reta Vortaro)',
  Viki: 'คำจากวิกิพีเดีย (Vikipedio)',
  //lingvoj: laŭ kiu lingvo estas transskribita la taja formo de persona nomo
  angl: 'อ่านแบบภาษาอังกฤษ (laŭ la angla lingvo)',
  franc: 'อ่านแบบภาษาฝรั่งเศส (laŭ la franca lingvo)',
  germ: 'อ่านแบบภาษาเยอรมัน (laŭ la germana lingvo)',
  hisp: 'อ่านแบบภาษาสเปน (laŭ la hispana lingvo)',
  ital: 'อ่านแบบภาษาอิตาลี (laŭ la itala lingvo)',
  lat: 'อ่านแบบภาษาละติน (laŭ la latina lingvo)',
  grek: 'อ่านแบบภาษากรีก (laŭ la greka lingvo)',
  rus: 'อ่านแบบภาษารัสเซีย (laŭ la rusa lingvo)',
  pol: 'อ่านแบบภาษาโปแลนด์ (laŭ la pola lingvo)',
  'ĉeĥ': 'อ่านแบบภาษาเช็ก (laŭ la ĉeĥa lingvo)',
  hungar: 'อ่านแบบภาษาฮังการี (laŭ la hungara lingvo)',
  kroat: 'อ่านแบบภาษาโครเอเชีย (laŭ la kroata lingvo)',
  sved: 'อ่านแบบภาษาสวีเดน (laŭ la sveda lingvo)',
  norveg: 'อ่านแบบภาษานอร์เวย์ (laŭ la norvega lingvo)',
  arab: 'อ่านแบบภาษาอาหรับ (laŭ la araba lingvo)',
  pers: 'อ่านแบบภาษาเปอร์เซีย (laŭ la persa lingvo)',
  turk: 'อ่านแบบภาษาตุรกีและกลุ่มเตอร์กิก (laŭ la turka aŭ tjurkaj lingvoj)',
  mongol: 'อ่านแบบภาษามองโกเลีย (laŭ la mongola lingvo)',
  bibl: 'ตามพระคัมภีร์ไบเบิลฉบับภาษาไทย (laŭ la tajlingva Biblio)'
}
const klarigiMallongigojn = html => html.replace(/<i>\(([A-Za-zĉĝĥĵŝŭ ]+)\)<\/i>/g, (m, k) =>
  Object.hasOwn(MALLONGIGOJ, k) ? '<i><abbr title="' + MALLONGIGOJ[k] + '">(' + k + ')</abbr></i>' : m)
const klarigiSignon = signo => signo
  .replace('=', '<abbr class="signo" title="มีความหมายเหมือนกับ (estas egala al)">=</abbr>')
  .replace('→', '<abbr class="signo" title="โปรดดู (bonvolu vidi)">→</abbr>')

//ligiloj al aliaj vortoj post → (>>) aŭ =
//ekz. "→ ĉapelo, hoketo, supersigno" → 3 ligiloj; "= armilo [w] อาวุธ" → ligilo nur al armilo
//vorto aŭ esprimo el Esperantaj literoj; pluraj apartigitaj per , aŭ /
const EO_VORTO = "[A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ][A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'-]*"
const EO_ESPRIMO = EO_VORTO + "(?: " + EO_VORTO + ")*"
const RE_REFERENCO = new RegExp("(→|(?:^|[\\s(])=)(\\s*)(" + EO_ESPRIMO + "(?:\\s*[,/]\\s*" + EO_ESPRIMO + ")*)", "g")
const RE_ESPRIMO = new RegExp(EO_ESPRIMO, "g")
function ligiReferencojn(html) {
  //nur en teksto, ne ene de HTML-etikedoj (ekz. title="..." aŭ href="...")
  return html.split(/(<[^>]*>)/).map((parto, n) => n % 2 ? parto :
    parto.replace(RE_REFERENCO, (m, signo, spaco, listo) => klarigiSignon(signo) + spaco +
      listo.replace(RE_ESPRIMO, v => '<a class="referenco" href="#' + encodeURIComponent(v) + '">' + v + '</a>'))
  ).join('')
}

//HTML por montri unu artikolon (kreita unufoje, poste reuzata)
function preparuHTML(artikolo) {
  if (artikolo.html === null) {
    let h = artikolo.linio.replace(/; /g, ";<br>&nbsp;")
    //คำรอง (subvorto): la Esperanta vorto komence de ĉiu parto post "; "
    h = h.replace(/(;<br>&nbsp;)([A-Za-zĈĉĜĝĤĥĴĵŜŝŬŭ'-]+)/g, '$1<span class="subvorto">$2</span>')
    //vinjetoj
    if (typeof anstatauxigiFakindeksojn === 'function') h = anstatauxigiFakindeksojn(h)
    //pliaj informoj ĉe revo: 1. purigi la string, 2. ŝanĝi al ligilo
    h = h.replace(/(\[revo:)<[^>]+>(.*?)<\/[^>]+>(\])/g, "$1$2$3")
    h = h.replace(/\[revo:([^\]]+)\]/g, "<a href=\"https://www.reta-vortaro.de/revo/dlg/index-2l.html?q=$1\" target=\"_blank\">⇒ReVo</a>")
    //ลิงก์ไปยังคำหลังเครื่องหมาย → (>>) หรือ =
    h = ligiReferencojn(h)
    //คำอธิบายของ (tr), (ntr), (f) ฯลฯ
    h = klarigiMallongigojn(h)
    artikolo.html = h
  }
  return artikolo.html
}

//hilight คำที่ค้นหา — nur en teksto, ne ene de HTML-etikedoj (alie ekz. "img" rompus la bildojn)
function emfazi(html, regex) {
  return html.split(/(<[^>]*>|&[a-z]+;)/i)
    .map((parto, n) => n % 2 ? parto : parto.replace(regex, '<b>$&</b>'))
    .join('')
}

//montri nur PAGXO rezultojn samtempe; la ceteraj per butono "แสดงเพิ่ม"
const PAGXO = 100
let lastaRezulto = []
let lastaEmfazo = null
let montritaj = 0

function montriPliajn() {
  const eligo = document.getElementById("eligo")
  const butono = document.getElementById("montri-pliajn")
  if (butono) butono.remove()
  const peco = lastaRezulto.slice(montritaj, montritaj + PAGXO)
  const html = peco.map(a => emfazi(preparuHTML(a), lastaEmfazo)).join("<br><hr>")
  eligo.insertAdjacentHTML('beforeend', (montritaj === 0 ? "<hr>" : "") + html)
  montritaj += peco.length
  const restas = lastaRezulto.length - montritaj
  if (restas > 0) {
    eligo.insertAdjacentHTML('beforeend', "<br><hr><button id=\"montri-pliajn\" onclick=\"montriPliajn()\">montri pliajn · แสดงเพิ่ม (เหลืออีก " + restas.toLocaleString("en-US") + ")</button>")
  }
}

//ใส่ hash ที่ url — replaceState ne kreas novan historian eron ĉe ĉiu klavpremo
function aktualigiHash(vorto) {
  const nova = vorto ? '#' + encodeURIComponent(vorto) : location.pathname + location.search
  try { history.replaceState(null, '', nova) } catch (e) { location.hash = vorto }
}

function sercxi() {
  const eligo = document.getElementById("eligo")
  //เรียกข้อความที่จะค้นหา
  const str_sxablono = document.getElementById("enigo").value
  aktualigiHash(str_sxablono)
  const markobutono = document.getElementById('checkbox')
  const preciza = !!(markobutono && markobutono.checked)
  const unua = str_sxablono.charCodeAt(0)
  const lingvoEl = document.getElementById('sercxoLingvo')
  const titoloEl = document.getElementById('titolo')
  let filtrilo = null

  if (unua > 500) {
    //การค้นหาด้วยภาษาไทย — ตรงตัว: คำที่ขึ้นต้นหลังช่องว่าง
    if (lingvoEl) lingvoEl.innerHTML = "ค้นหาตรงตัว"
    if (titoloEl) titoloEl.innerHTML = " พจนานุกรมเอสเปรันโต-ไทย (beta)"
    if (preciza) {
      const re = new RegExp(" " + eskapiRegex(str_sxablono), "i")
      filtrilo = a => re.test(a.teksto)
    }
  } else if (unua < 500) {
    //การค้นหาด้วยอักษรละติน — ตรงตัว: คำหลักที่ขึ้นต้นด้วยคำค้นหา
    if (lingvoEl) lingvoEl.innerHTML = "kapvorto"
    if (titoloEl) titoloEl.innerHTML = "  Reta Esperanto-Taja Vortaro (beta)"
    if (preciza) {
      const re = new RegExp("^" + eskapiRegex(str_sxablono), "i")
      filtrilo = a => re.test(a.kap) || a.kapoj.some(k => re.test(k))
    }
  }

  //ค้นหาเมื่อมีอย่างน้อย 2 ตัวอักษร (หรือ 1 ตัวอักษรในโหมดตรงตัว)
  if (str_sxablono.length < (preciza ? 1 : 2)) {
    lastaRezulto = []
    eligo.innerHTML = ""
    return
  }
  if (!filtrilo) {
    const re = new RegExp(eskapiRegex(str_sxablono), "i")
    filtrilo = a => re.test(a.teksto)
  }

  //ARTIKOLOJ jam estas ordigitaj; la ĝusta kapvorto venas unue
  const sercxata = str_sxablono.toLowerCase()
  const gxustaj = [], aliaj = []
  for (const a of ARTIKOLOJ) {
    if (filtrilo(a)) (a.kap === sercxata || a.kapoj.includes(sercxata) ? gxustaj : aliaj).push(a)
  }
  lastaRezulto = gxustaj.concat(aliaj)
  lastaEmfazo = new RegExp(eskapiRegex(str_sxablono), "gi")
  montritaj = 0

  if (lastaRezulto.length === 0) {
    const q = eskapiHTML(str_sxablono)
    const u = encodeURIComponent(str_sxablono)
    eligo.innerHTML = "<hr>" + "ไม่พบคำค้นหา" + "<br> โปรดค้นหา :<i>“" + q + "”</i> ที่ <a href=\"https://www.reta-vortaro.de/revo/dlg/index-2l.html?q=" + u + "\" target=\"_blank\">ReVo</a>, <a href=\"https://vortaro.net/#" + u + "\" target=\"_blank\">PIV</a>, " + "<a href=\"https://eo.wikipedia.org/wiki/" + u + "\" target=\"_blank\">Vikipedio</a>" + ", <a class=\"blanko\" href=\"https://dict.longdo.com/mobile.php?search=" + u + "\" target=\"_blank\">LongdoDict</a>" + ", <a class=\"blanko\" href=\"https://th.wikipedia.org/wiki/" + u + "\" target=\"_blank\">สารานุกรมเสรี</a>"
    return
  }
  // GRAVA ELIGIO!!
  eligo.innerHTML = ""
  montriPliajn()
}

//atendi 150 ms post la lasta klavpremo antaŭ ol serĉi (ne serĉi ĉe ĉiu litero)
let sercxTempilo = null
function sercxiPoste() {
  clearTimeout(sercxTempilo)
  sercxTempilo = setTimeout(() => {
    sercxi()
    if (typeof PIVtujsercxi === 'function') PIVtujsercxi()
  }, 150)
}

//premi la butonon 'Escape' por aktivigi la serĉujon.
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    document.getElementById("enigo").focus();
  }
})

//โหลดคำจาก hash และดำเนินการรัน sercxi()
if (location.hash && document.getElementById('enigo')) {
  const vorto_hash = location.hash.slice(1)
  let malkodita
  try { malkodita = decodeURIComponent(vorto_hash) } catch (e) { malkodita = vorto_hash }
  document.getElementById('enigo').value = malkodita
  sercxi()
}

//คลิกลิงก์ #คำ (เช่น หลัง → หรือ =) แล้วค้นหาคำนั้น; ปุ่มย้อนกลับของเบราว์เซอร์ก็ใช้ได้
//aktualigiHash() uzas replaceState, kiu ne lanĉas 'hashchange', do ne estas ciklo
window.addEventListener('hashchange', () => {
  const enigo = document.getElementById('enigo')
  if (!enigo) return
  let vorto = location.hash.slice(1)
  try { vorto = decodeURIComponent(vorto) } catch (e) { }
  if (!vorto || vorto === enigo.value) return
  enigo.value = vorto
  sercxi()
  if (typeof PIVtujsercxi === 'function') PIVtujsercxi()
  window.scrollTo(0, 0)
})
