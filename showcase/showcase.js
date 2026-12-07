/* Витрина: высота окон показа — по сообщению страницы компонента. */
(function () {
  var frames = document.querySelectorAll('iframe');
  addEventListener('message', function (e) {
    var d = e.data;
    if (!d || !d.ds || !d.h) return;
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === e.source) {
        frames[i].style.height = d.h + 'px';
        frames[i].setAttribute('data-ready', '1');
      }
    }
  });

  /* On a phone the catalog, not a specimen iframe, owns vertical panning.
     Listen in the same-origin document so even its gray background works.
     Do not cancel taps, horizontal drags or multi-touch gestures. */
  var mobile = matchMedia('(max-width: 860px)');
  var bound = new WeakSet();
  function bindPan(frame) {
    var doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.body || bound.has(doc)) return;
    bound.add(doc);
    var gesture = null;
    var style = doc.createElement('style');
    style.textContent = 'html, body { touch-action: pan-x pinch-zoom !important; }';
    function sync() {
      if (mobile.matches) { if (!style.isConnected) doc.head.appendChild(style); }
      else { style.remove(); gesture = null; }
    }
    sync();
    mobile.addEventListener('change', sync);
    frame.addEventListener('load', function cleanup() {
      mobile.removeEventListener('change', sync);
      frame.removeEventListener('load', cleanup);
    });
    doc.addEventListener('touchstart', function (e) {
      if (!mobile.matches || e.touches.length !== 1) { gesture = null; return; }
      var t = e.touches[0];
      gesture = { x: t.screenX, y: t.screenY, last: t.screenY, axis: '' };
    }, { capture: true, passive: true });
    doc.addEventListener('touchmove', function (e) {
      if (!gesture || e.touches.length !== 1) { gesture = null; return; }
      var t = e.touches[0];
      var dx = Math.abs(t.screenX - gesture.x), dy = Math.abs(t.screenY - gesture.y);
      if (!gesture.axis) {
        if (Math.max(dx, dy) < 6) return;
        gesture.axis = dy > dx ? 'y' : 'x';
      }
      if (gesture.axis !== 'y') return;
      if (e.cancelable) e.preventDefault();
      e.stopImmediatePropagation();
      window.scrollBy({ top: gesture.last - t.screenY, behavior: 'instant' });
      gesture.last = t.screenY;
    }, { capture: true, passive: false });
    function reset() { gesture = null; }
    doc.addEventListener('touchend', reset, { capture: true, passive: true });
    doc.addEventListener('touchcancel', reset, { capture: true, passive: true });
  }
  frames.forEach(function (frame) {
    frame.addEventListener('load', function () { bindPan(frame); });
    bindPan(frame);
  });
})();
