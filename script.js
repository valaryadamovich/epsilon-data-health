const labelMap = {
  healthy: { label: 'Healthy', icon: '✓' },
  'needs-attention': { label: 'Needs Attention', icon: '!' },
  critical: { label: 'Critical', icon: '×' },
  unknown: { label: 'Unknown', icon: '?' },
  unavailable: { label: 'Unavailable', icon: '—' },
};

function renderStatus(element, health, style) {
  const item = labelMap[health];
  element.dataset.health = health;
  element.dataset.style = style;
  element.setAttribute('aria-label', `Data health status: ${item.label}`);
  element.innerHTML = `<span class="status-badge__icon" aria-hidden="true">${item.icon}</span><span>${item.label}</span>`;
}

const statusPreview = document.querySelector('#status-preview');
const indicator = document.querySelector('#indicator-preview');
const indicatorBadge = indicator.querySelector('.status-badge');
const indicatorTrigger = indicator.querySelector('.indicator__trigger');
const indicatorRegion = indicator.querySelector('.indicator__region');

const defaults = {
  status: { health: 'needs-attention', style: 'secondary' },
  indicator: { state: 'collapsed', size: 'small', layout: 'horizontal', health: 'needs-attention', style: 'secondary' },
};

function getRadio(name) { return document.querySelector(`input[name="${name}"]:checked`).value; }

function renderStatusSet() {
  renderStatus(statusPreview, document.querySelector('[data-control="status-health"]').value, getRadio('status-style'));
}

function renderIndicator() {
  const state = document.querySelector('[data-control="indicator-state"]').value;
  indicator.dataset.state = state;
  indicator.dataset.size = document.querySelector('[data-control="indicator-size"]').value;
  indicator.dataset.layout = document.querySelector('[data-control="indicator-layout"]').value;
  indicatorTrigger.setAttribute('aria-expanded', String(state === 'expanded'));
  indicatorRegion.inert = state !== 'expanded';
  renderStatus(indicatorBadge, document.querySelector('[data-control="indicator-health"]').value, getRadio('indicator-style'));
}

document.querySelector('#theme').addEventListener('change', (event) => {
  document.body.dataset.theme = event.target.value;
});

document.querySelectorAll('[data-control="status-health"], input[name="status-style"]').forEach((control) => control.addEventListener('change', renderStatusSet));
document.querySelectorAll('[data-control^="indicator-"], input[name="indicator-style"]').forEach((control) => control.addEventListener('change', renderIndicator));

indicatorTrigger.addEventListener('click', () => {
  const select = document.querySelector('[data-control="indicator-state"]');
  select.value = select.value === 'collapsed' ? 'expanded' : 'collapsed';
  renderIndicator();
});

document.querySelectorAll('[data-reset]').forEach((button) => button.addEventListener('click', () => {
  const group = button.dataset.reset;
  Object.entries(defaults[group]).forEach(([key, value]) => {
    const selector = group === 'status' ? `[data-control="status-${key}"]` : `[data-control="indicator-${key}"]`;
    const select = document.querySelector(selector);
    if (select) select.value = value;
    const radio = document.querySelector(`input[name="${group}-style"][value="${value}"]`);
    if (radio) radio.checked = true;
  });
  group === 'status' ? renderStatusSet() : renderIndicator();
}));

renderStatusSet();
renderIndicator();
