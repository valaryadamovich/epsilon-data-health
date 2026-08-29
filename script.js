document.querySelectorAll('[data-data-health]').forEach((component) => {
  const trigger = component.querySelector('.data-health__trigger');
  const region = component.querySelector('.data-health__region');

  trigger.addEventListener('click', () => {
    const willOpen = trigger.getAttribute('aria-expanded') !== 'true';
    trigger.setAttribute('aria-expanded', String(willOpen));
    component.classList.toggle('is-expanded', willOpen);
    region.inert = !willOpen;
  });
});

const themeToggle = document.querySelector('.theme-toggle');

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.textContent = isDark ? 'Light theme' : 'Dark theme';
});
