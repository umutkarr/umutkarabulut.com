// Opens and closes the "Show more" projects on Home and the jobs on About.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  function set(button, open) {
    button.setAttribute('aria-expanded', open);
    var part = document.getElementById(button.getAttribute('aria-controls'));
    part.classList.toggle('open', open);
    if (part.id === 'more-work') part.inert = !open;   // the preview can't be clicked or reached with the keyboard
  }
  document.querySelectorAll('button[aria-controls]').forEach(function (button) {
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') !== 'true';
      if (button.classList.contains('job')) {
        document.querySelectorAll('button.job').forEach(function (other) { set(other, false); });
      }
      set(button, open);
      if (open && button.getAttribute('aria-controls') === 'more-work') reveal([document.getElementById('more-work')], true);
      if (open && button.classList.contains('job') && window.innerWidth < 900) {
        document.getElementById(button.getAttribute('aria-controls')).scrollIntoView({ block: 'nearest' });
      }
    });
  });
  var more = document.querySelector('[aria-controls="more-work"]');
  if (more) {
    set(more, true);   // all projects show first
    more.addEventListener('click', function () {   // "Show less" brings the visitor back to the button
      if (more.getAttribute('aria-expanded') === 'false') more.scrollIntoView({ block: 'center' });
    });
    document.querySelector('.mw').addEventListener('click', function (event) {   // clicking the preview opens it too
      if (event.target === this && more.getAttribute('aria-expanded') === 'false') more.click();
    });
  }
  reveal(document.querySelectorAll('main > *, footer'), false);
});

// Scroll animations: content below the screen fades in and rises once, as the visitor reaches it.
var reveal = (function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return function () {};
  var waiting = new Set();
  function show(el, wait) {
    if (!waiting.delete(el)) return;
    watcher.unobserve(el);
    el.style.setProperty('--wait', wait + 's');
    el.classList.add('rv-in');
    setTimeout(function () { el.classList.remove('rv', 'rv-big', 'rv-in'); el.style.removeProperty('--wait'); }, wait * 1000 + 900);
  }
  // The large top margin also counts everything a fast jump has passed.
  var watcher = new IntersectionObserver(function (entries) {
    var groups = new Map();
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var group = entry.target.parentNode, place = groups.get(group) || 0;
      if (entry.boundingClientRect.bottom < 0) return show(entry.target, 0);
      groups.set(group, place + 1);
      show(entry.target, Math.min(place, 6) * 0.08);
    });
  }, { rootMargin: '100000px 0px -8% 0px' });
  // Goes into plain wrappers and stops at text, pictures, cards and boxes.
  function blocks(el, found) {
    Array.prototype.forEach.call(el.children, function (child) {
      var style = getComputedStyle(child), kids = Array.prototype.slice.call(child.children);
      if (style.display === 'none' || !child.offsetHeight) return;
      var wrapper = /^(DIV|SECTION|OL|UL|DL)$/.test(child.tagName) && kids.length && style.position === 'static' &&
        style.backgroundColor === 'rgba(0, 0, 0, 0)' && style.borderTopWidth === '0px' && style.borderLeftWidth === '0px' &&
        !Array.prototype.some.call(child.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); }) &&
        !kids.some(function (k) { return getComputedStyle(k).position === 'absolute'; });
      if (wrapper) blocks(child, found); else found.push(child);
    });
    return found;
  }
  document.addEventListener('focusin', function (event) {
    waiting.forEach(function (el) { if (el.contains(event.target)) show(el, 0); });
  });
  addEventListener('scroll', function () {   // the last lines of a page can't rise any higher
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) waiting.forEach(function (el) { show(el, 0); });
  }, { passive: true });
  return function (parts, all) {
    var found = [];
    Array.prototype.forEach.call(parts, function (part) { blocks(part, found); });
    found = found.filter(function (el) { return !waiting.has(el) && (all || el.getBoundingClientRect().top >= innerHeight); });
    found.forEach(function (el) {
      waiting.add(el);
      el.classList.add('rv');
      if (el.tagName === 'IMG' || el.querySelector('img')) el.classList.add('rv-big');
    });
    if (found.length) found[0].offsetHeight;   // start from the hidden state
    found.forEach(function (el) { watcher.observe(el); });
  };
})();
