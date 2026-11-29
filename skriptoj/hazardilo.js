let hazardejo = document.getElementById('eligo')
function hazardaVorto() {
        let hazarda_vorto = tuta_vortaro_senspaceto[Math.floor(Math.random() * tuta_vortaro_senspaceto.length)];
        hazardejo.innerHTML = anstatauxigiFakindeksojn(hazarda_vorto)
          .replace(/;/g,";<br>&nbsp;").replace(/<h>/g,"<h style=\"color:#89E682\">")
}
