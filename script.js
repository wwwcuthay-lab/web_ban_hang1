(function () {
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  /* Sao chép số điện thoại */
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.getAttribute('data-copy'));
      var text = el.textContent.trim();
      function done() { btn.textContent = 'Đã sao chép'; setTimeout(function () { btn.textContent = 'Sao chép'; }, 1800); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(el);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      }
      try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
    });
  });

  /* Banner trượt (chỉ trang chủ) */
  var track = document.getElementById('track');
  if (track) {
    var slides = track.children, dotsBox = document.getElementById('dots'), slider = track.parentNode;
    var i = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var show = function (k) {
      i = (k + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * i) + '%)';
      for (var n = 0; n < slides.length; n++) {
        slides[n].setAttribute('aria-hidden', n === i ? 'false' : 'true');
        dotsBox.children[n].setAttribute('aria-current', n === i ? 'true' : 'false');
      }
    };
    var stop = function () { clearInterval(timer); };
    var start = function () { if (!reduce) timer = setInterval(function () { show(i + 1); }, 6000); };
    var restart = function () { stop(); start(); };
    for (var n = 0; n < slides.length; n++) {
      (function (k) {
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'dot'; d.setAttribute('aria-label', 'Banner ' + (k + 1));
        d.addEventListener('click', function () { show(k); restart(); });
        dotsBox.appendChild(d);
      })(n);
    }
    $('.prev', slider).addEventListener('click', function () { show(i - 1); restart(); });
    $('.next', slider).addEventListener('click', function () { show(i + 1); restart(); });
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', start);
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { show(dx < 0 ? i + 1 : i - 1); restart(); }
    });
    show(0); start();
  }

  /* Danh mục và tìm kiếm */
  var grid = document.getElementById('products');
  var input = document.getElementById('q');
  var form = document.getElementById('search-form');
  var buttons = $$('[data-filter]');
  function norm(s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase().trim(); }

  if (grid) {
    var cards = $$('.product', grid), empty = document.getElementById('empty'), cat = 'all';
    var apply = function () {
      var q = input ? norm(input.value) : '', shown = 0;
      cards.forEach(function (c) {
        var text = norm(c.textContent + ' ' + c.getAttribute('data-kw'));
        var ok = (cat === 'all' || c.getAttribute('data-cat') === cat) && (!q || text.indexOf(q) !== -1);
        c.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.classList.toggle('show', shown === 0);
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false'); });
    };
    var toGrid = function () { grid.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    var savedCat = store.get('ls_cat'), savedQ = store.get('ls_q');
    if (savedCat) cat = savedCat;
    if (savedQ && input) input.value = savedQ;
    store.del('ls_cat'); store.del('ls_q');
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { cat = b.getAttribute('data-filter'); if (input) input.value = ''; apply(); toGrid(); });
    });
    $$('[data-reset]').forEach(function (r) {
      r.addEventListener('click', function () { cat = 'all'; if (input) input.value = ''; apply(); });
    });
    if (input) input.addEventListener('input', function () { cat = 'all'; apply(); });
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); apply(); toGrid(); });
    apply();
  } else {
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { store.set('ls_cat', b.getAttribute('data-filter')); location.href = 'san-pham.html'; });
    });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault(); store.set('ls_q', input ? input.value : ''); location.href = 'san-pham.html';
    });
  }
})();
