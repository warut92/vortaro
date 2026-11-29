let pivMalfermita = false
let enigo = document.getElementById('enigo')
let pivDiv = document.getElementById('piv_vortoj')

// Dividi la PIV-liston nur unufoje (ne ĉe ĉiu klavpremo)
let PIV_VORTOJ = null
const PIV_LIMO = 200

function tujsercxi() {
    pivMalfermita = !pivMalfermita
    pivDiv.style.display = pivMalfermita ? "block" : "none"
    if (pivMalfermita) PIVtujsercxi()
}

function PIVtujsercxi() {
    if (!pivMalfermita) return
    const str_sxablono = enigo.value
    if (str_sxablono.length < 1) {
        pivDiv.innerHTML = ""
        return
    }
    //piv_vortoj venas de la dosiero piv_vortoj.js
    if (!PIV_VORTOJ) PIV_VORTOJ = piv_vortoj.replace(/   /g, "+").split(/\r?\n/)

    const sxablono_regex = new RegExp(str_sxablono.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "i")
    const REZULTO = []
    let kvanto = 0
    for (const vorto of PIV_VORTOJ) {
        if (vorto && sxablono_regex.test(vorto)) {
            if (REZULTO.length < PIV_LIMO) REZULTO.push(vorto)
            kvanto++
        }
    }
    let html = REZULTO
        .map(v => "<span onclick=\"preniPIVvortojn(this)\">" + v.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>")
        .join("<br>")
    if (kvanto > PIV_LIMO) html += "<br>… (+" + (kvanto - PIV_LIMO).toLocaleString("en-US") + ")"
    pivDiv.innerHTML = html
}

function preniPIVvortojn(elektita_piv_vorto) {
    let polurita_piv_vorto = elektita_piv_vorto.innerText.replace(/\n/g,"").replace(/\+/g,"")
    enigo.value = polurita_piv_vorto
    sercxi()
}
