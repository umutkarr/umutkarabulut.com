// Opens and closes the "Show more" projects on Home and the jobs on About.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  function set(button, open) {
    button.setAttribute('aria-expanded', open);
    document.getElementById(button.getAttribute('aria-controls')).classList.toggle('open', open);
  }
  document.querySelectorAll('button[aria-controls]').forEach(function (button) {
    button.addEventListener('click', function () {
      var open = button.getAttribute('aria-expanded') !== 'true';
      if (button.classList.contains('job')) {
        document.querySelectorAll('button.job').forEach(function (other) { set(other, false); });
      }
      set(button, open);
      if (open && button.classList.contains('job') && window.innerWidth < 900) {
        document.getElementById(button.getAttribute('aria-controls')).scrollIntoView({ block: 'nearest' });
      }
    });
  });
});
