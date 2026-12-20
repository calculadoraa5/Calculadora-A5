(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('de-DE'); };
  var pct = function (s) { return parseFloat(String(s).replace(',', '.')) || 0; };
  var lbl = function (v) { return String(v).replace('.', ','); };
  var state = { 6: {}, 12: {} };

  function roundTotal(x) {
    var m = $('redondeo').value;
    if (m === '1000up') return Math.ceil(x / 1000 - 1e-9) * 1000;
    var step = parseInt(m, 10) || 1;
    return step === 1 ? Math.round(x) : Math.round(x / step) * step;
  }

  function calc() {
    var digits = $('valor').value.replace(/\D/g, '');
    var p = Number(digits) || 0;
    var iva = pct($('iva').value) / 100;
    [['6', 'r6in'], ['12', 'r12in']].forEach(function (pair) {
      var k = pair[0], rate = pct($(pair[1]).value);
      var base = p * rate / 100;
      var tax = base * iva;
      var exact = Math.round(base + tax);
      var total = roundTotal(base + tax);
      state[k] = { p: p, total: total, rate: rate };
      $('t' + k).textContent = fmt(total);
      $('e' + k).textContent = 'Cálculo exacto: ' + fmt(exact);
      $('s' + k).textContent = fmt(base);
      $('i' + k).textContent = fmt(tax);
      $('c' + k).textContent = fmt(p + total);
    });
  }

  $('valor').addEventListener('input', function (e) {
    var d = e.target.value.replace(/\D/g, '');
    e.target.value = d ? Number(d).toLocaleString('de-DE') : '';
  });
  document.addEventListener('input', calc);

  function copyText(txt, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'Copiado';
      setTimeout(function () { btn.textContent = old; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { fallback(txt); done(); });
    } else { fallback(txt); done(); }
  }
  function fallback(txt) {
    var t = document.createElement('textarea');
    t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t);
  }

  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-k'), s = state[k];
      var vig = k === '6' ? '6 meses' : '1 año';
      var txt = 'Protección Total ' + vig + '\n' +
        'Celular: ' + fmt(s.p) + '\n' +
        'La tienda paga (IVA incluido): ' + fmt(s.total) + '\n' +
        'Celular + seguro: ' + fmt(s.p + s.total);
      copyText(txt, btn);
    });
  });

  calc();
})();
