(function () {
  'use strict';

  var TWO_PI = 2 * Math.PI;

  var els = {
    l: document.getElementById('input-l'),
    y: document.getElementById('input-y'),
    errL: document.getElementById('err-l'),
    errY: document.getElementById('err-y'),
    banner: document.getElementById('banner'),
    resA: document.getElementById('res-a'),
    resR: document.getElementById('res-r'),
    resX: document.getElementById('res-x'),
    lblA: document.getElementById('lbl-a'),
    lblA2: document.getElementById('lbl-a2'),
    lblR: document.getElementById('lbl-r'),
    lblX: document.getElementById('lbl-x')
  };

  // Возвращает { state: 'empty' | 'invalid' | 'ok', value?: number }.
  // Принимает и запятую, и точку; пробелы внутри числа игнорируются.
  function readField(input) {
    var raw = String(input.value).trim().replace(/\s+/g, '').replace(',', '.');
    if (raw === '') {
      return { state: 'empty' };
    }
    var n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) {
      return { state: 'invalid' };
    }
    return { state: 'ok', value: n };
  }

  // Минимально допустимое y, при котором отверстие ещё помещается (x >= 0).
  function minY(L) {
    return (Math.SQRT2 - 1) * L / TWO_PI;
  }

  // Неокруглённые значения: округление только в format().
  function compute(L, y) {
    var r = L / TWO_PI;
    var A = Math.SQRT2 * (y + r);
    var x = A / 2 - r;
    return { r: r, A: A, x: x };
  }

  // 105.1099 -> "105,1"; 105 -> "105,0".
  function format(n) {
    return (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  }

  function showError(errorEl, message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
    var input = errorEl.parentElement.querySelector('input');
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.classList.add('border-red-400', 'focus:border-red-500', 'focus:ring-red-200');
    }
  }

  function clearErrors() {
    [els.errL, els.errY].forEach(function (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      var input = errorEl.parentElement.querySelector('input');
      if (input) {
        input.removeAttribute('aria-invalid');
        input.classList.remove('border-red-400', 'focus:border-red-500', 'focus:ring-red-200');
      }
    });
  }

  function hideBanner() {
    els.banner.textContent = '';
    els.banner.classList.add('hidden');
  }

  function showBanner(message) {
    els.banner.textContent = message;
    els.banner.classList.remove('hidden');
  }

  // Нейтральное состояние: прочерки и буквы на чертеже.
  function resetOutput() {
    els.resA.textContent = '—';
    els.resR.textContent = '—';
    els.resX.textContent = '—';
    els.lblA.textContent = 'A';
    els.lblA2.textContent = 'A';
    els.lblR.textContent = 'r';
    els.lblX.textContent = 'x';
  }

  function render() {
    var lf = readField(els.l);
    var yf = readField(els.y);

    clearErrors();
    hideBanner();

    if (lf.state === 'invalid') {
      showError(els.errL, 'Введите положительное число');
    }
    if (yf.state === 'invalid') {
      showError(els.errY, 'Введите положительное число');
    }

    if (lf.state !== 'ok' || yf.state !== 'ok') {
      resetOutput();
      return;
    }

    var values = compute(lf.value, yf.value);

    if (values.x < 0) {
      resetOutput();
      showBanner(
        'Отверстие не помещается в квадрат: минимально допустимое y — ' +
        format(minY(lf.value)) + '.'
      );
      return;
    }

    var aText = format(values.A);
    var rText = format(values.r);
    var xText = format(values.x);

    els.resA.textContent = aText;
    els.resR.textContent = rText;
    els.resX.textContent = xText;

    els.lblA.textContent = aText;
    els.lblA2.textContent = aText;
    els.lblR.textContent = rText;
    els.lblX.textContent = xText;
  }

  els.l.addEventListener('input', render);
  els.y.addEventListener('input', render);

  render();
})();
