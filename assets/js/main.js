// Phone menu. Without JavaScript the menu is always open (see .js rules in main.css).
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

if (toggle && nav) {
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
}

// Lightbox: any [data-lightbox] list of figures whose links point at the large image.
// Without JavaScript the links simply open the image.
document.querySelectorAll('[data-lightbox]').forEach((group) => {
  const links = [...group.querySelectorAll('figure > a')];
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Photograph viewer');
  box.innerHTML = `<img alt=""><p class="lb-caption" aria-live="polite"></p>
    <div class="lb-buttons"><button type="button" data-prev>Previous</button><button type="button" data-next>Next</button><button type="button" data-close>Close</button></div>`;
  document.body.append(box);
  const img = box.querySelector('img');
  const caption = box.querySelector('.lb-caption');
  let at = 0;

  const show = (i) => {
    at = (i + links.length) % links.length;
    img.src = links[at].href;
    img.alt = links[at].querySelector('img').alt;
    caption.textContent = links[at].closest('figure').querySelector('figcaption').textContent;
  };
  links.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(i);
    box.showModal();
  }));
  box.querySelector('[data-prev]').addEventListener('click', () => show(at - 1));
  box.querySelector('[data-next]').addEventListener('click', () => show(at + 1));
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.addEventListener('close', () => links[at].focus());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  let startX = null;
  box.addEventListener('touchstart', (e) => { startX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1));
  });
});

// Contact form: sends in the background and shows the answer on the page.
const form = document.querySelector('[data-contact]');
if (form && !form.querySelector('fieldset').disabled) {
  const error = form.querySelector('[data-cf-error]');
  const button = form.querySelector('button[type="submit"]');
  const holder = form.querySelector('[data-turnstile]');
  const fail = (text) => { error.textContent = text; error.hidden = false; };
  let widget = null;

  form.elements.t.value = Date.now();
  window.addEventListener('load', () => {
    if (window.turnstile) widget = window.turnstile.render(holder, { sitekey: holder.dataset.sitekey });
    else fail('The "not a robot" check could not load, so the form cannot be sent. Please allow challenges.cloudflare.com and reload the page.');
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.hidden = true;
    button.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      form.hidden = true;
      const sent = document.querySelector('[data-cf-sent]');
      sent.hidden = false;
      sent.focus();
    } catch (err) {
      const known = err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError) && err.message;
      fail(known || 'The message could not be sent. Please try again later.');
      if (widget !== null) window.turnstile.reset(widget);
    } finally {
      button.disabled = false;
    }
  });
}
