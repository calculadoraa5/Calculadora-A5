(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = function (n) { return '$' + Math.round(n).toLocaleString('de-DE'); };
  var pct = function (s) { return parseFloat(String(s).replace(',', '.')) || 0; };
  var lbl = function (v) { return String(v).replace('.', ','); };
  var state = { 6: {}, 12: {} };

  // El precio total (celular + seguro) siempre sube al siguiente múltiplo de 5.000
  // (3.592.000 -> 3.595.000; 3.601.000 -> 3.605.000).
  function roundTotal(x) {
    return Math.ceil(x / 5000 - 1e-9) * 5000;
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
      var grand = p ? roundTotal(p + base + tax) : 0;  // celular + seguro, cerrado
      var total = grand - p;                            // lo que paga la tienda
      state[k] = { p: p, total: total, rate: rate, grand: grand };
      $('t' + k).textContent = fmt(total);
      $('e' + k).textContent = 'Seguro exacto: ' + fmt(exact);
      $('s' + k).textContent = fmt(base);
      $('i' + k).textContent = fmt(tax);
      $('c' + k).textContent = fmt(grand);
      $('x_s' + k).textContent = fmt(base);
      $('x_i' + k).textContent = fmt(tax);
      $('x_t' + k).textContent = fmt(base + tax);
      $('x_c' + k).textContent = fmt(p + base + tax);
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
        'Celular + seguro: ' + fmt(s.grand);
      copyText(txt, btn);
    });
  });

  calc();
})();
