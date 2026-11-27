/* =========================================================
   Z BAIL BONDS — shared behavior
   Forms are handled by Jotform embeds directly on each page now,
   so the only shared behavior left here is the Policies accordion.
   ========================================================= */

document.querySelectorAll('.acc-trigger').forEach(function (trigger) {
  trigger.addEventListener('click', function () {
    const item = trigger.closest('.acc-item');
    const panel = item.querySelector('.acc-panel');
    const isOpen = item.classList.contains('open');

    document.querySelectorAll('.acc-item.open').forEach(function (openItem) {
      if (openItem !== item) {
        openItem.classList.remove('open');
        openItem.querySelector('.acc-panel').style.maxHeight = null;
      }
    });

    if (isOpen) {
      item.classList.remove('open');
      panel.style.maxHeight = null;
    } else {
      item.classList.add('open');
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }
  });
});

/* ---------- Mobile full-screen signing ----------
   On phones the Jotform Sign pop-up (name/address box) is centered inside a tall iframe,
   so it lands below the visible screen. A full-screen mode makes the iframe exactly the
   size of the phone screen, so the pop-up appears right in view. */
(function () {
  var frames = document.querySelectorAll('.jotform-embed iframe[src*="jotform.com/sign"]');
  if (!frames.length) return;
  frames.forEach(function (frame) {
    var box = frame.closest('.jotform-embed');
    var origHeight = frame.style.height;

    var openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn btn-primary sign-open';
    openBtn.textContent = 'Tap here to open full screen & sign';
    box.parentNode.insertBefore(openBtn, box);

    var bar = document.createElement('div');
    bar.className = 'sign-bar';
    bar.innerHTML = '<span>Sign below</span><button type="button" class="sign-close">Close ✕</button>';
    box.insertBefore(bar, box.firstChild);

    function open() {
      box.classList.add('sign-full');
      document.body.classList.add('sign-lock');
      frame.style.height = (window.innerHeight - 52) + 'px';
      window.scrollTo(0, 0);
    }
    function close() {
      box.classList.remove('sign-full');
      document.body.classList.remove('sign-lock');
      frame.style.height = origHeight;
      openBtn.scrollIntoView({ block: 'center' });
    }
    openBtn.addEventListener('click', open);
    bar.querySelector('.sign-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('sign-full')) close(); });
    window.addEventListener('resize', function () { if (box.classList.contains('sign-full')) frame.style.height = (window.innerHeight - 52) + 'px'; });
  });
})();
