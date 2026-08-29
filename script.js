const labelMap = {
  healthy: { label: 'Healthy', width: 10, height: 8, icon: '<path d="m.75 4.1 2.8 2.85L9.25.8" />' },
  'needs-attention': { label: 'Needs Attention', width: 1.5, height: 12, icon: '<path d="M0 0h1.5v9H0zM0 10.5h1.5V12H0z" fill="currentColor" stroke="none" />' },
  critical: { label: 'Critical', width: 8, height: 8, icon: '<path d="m.75.75 6.5 6.5m0-6.5-6.5 6.5" />' },
  unknown: { label: 'Unknown', width: 7, height: 12, icon: '<path d="M1 3.1a2.5 2.5 0 1 1 4.1 1.95C4.15 5.8 3.5 6.45 3.5 8M3.5 11.25h.01" />' },
  unavailable: { label: 'Unavailable', width: 10, height: 2, icon: '<path d="M0 0h10v2H0z" fill="currentColor" stroke="none" />' },
};

const healthDetails = {
  healthy: { reason: '', details: [] },
  'needs-attention': { reason: 'Conversion data delayed', details: [['Freshness', '18 min delayed'], ['Completeness', '94%']] },
  critical: { reason: 'Conversion data is incomplete', details: [['Freshness', '1 day delayed'], ['Completeness', '72%']] },
  unknown: { reason: 'Data health cannot be determined', details: [['Last check', 'Pending'], ['Required data', 'Unknown']] },
  unavailable: { reason: 'Data health is unavailable', details: [['Service status', 'Unavailable'], ['Last successful check', '11:05 AM']] },
};

function renderStatus(element, health, style) {
  const item = labelMap[health];
  element.dataset.health = health;
  element.dataset.style = style;
  element.setAttribute('aria-label', `Data health status: ${item.label}`);
  element.innerHTML = `<svg class="status-badge__icon" aria-hidden="true" width="${item.width}" height="${item.height}" viewBox="0 0 ${item.width} ${item.height}" fill="none">${item.icon}</svg><span>${item.label}</span>`;
}

const statusPreview = document.querySelector('#status-preview');
const indicator = document.querySelector('#indicator-preview');
const indicatorBadge = indicator.querySelector('.status-badge');
const indicatorTrigger = indicator.querySelector('.indicator__trigger');
const indicatorRegion = indicator.querySelector('.indicator__region');
const indicatorState = document.querySelector('[data-control="indicator-state"]');
const indicatorReason = document.querySelector('#indicator-reason');
const detailOneLabel = document.querySelector('#detail-one-label');
const detailOneValue = document.querySelector('#detail-one-value');
const detailTwoLabel = document.querySelector('#detail-two-label');
const detailTwoValue = document.querySelector('#detail-two-value');

const defaults = {
  status: { health: 'needs-attention', style: 'secondary' },
  indicator: { state: 'collapsed', size: 'default', layout: 'horizontal', health: 'needs-attention', style: 'secondary' },
};

function getRadio(name) { return document.querySelector(`input[name="${name}"]:checked`).value; }

function renderStatusSet() {
  renderStatus(statusPreview, document.querySelector('[data-control="status-health"]').value, getRadio('status-style'));
}

function renderIndicator() {
  const health = document.querySelector('[data-control="indicator-health"]').value;
  const isHealthy = health === 'healthy';
  if (isHealthy) indicatorState.value = 'collapsed';
  const state = indicatorState.value;
  const badgeStyle = !isHealthy && state === 'expanded' ? 'primary' : 'secondary';
  const details = healthDetails[health];
  indicator.dataset.state = state;
  indicator.dataset.health = health;
  indicator.dataset.size = document.querySelector('[data-control="indicator-size"]').value;
  indicator.dataset.layout = document.querySelector('[data-control="indicator-layout"]').value;
  indicator.dataset.collapsible = String(!isHealthy);
  indicatorState.disabled = isHealthy;
  indicatorTrigger.setAttribute('aria-expanded', String(state === 'expanded'));
  indicatorTrigger.hidden = isHealthy;
  indicatorRegion.hidden = isHealthy;
  indicatorRegion.inert = isHealthy || state !== 'expanded';
  document.querySelectorAll('input[name="indicator-style"]').forEach((input) => {
    input.checked = input.value === badgeStyle;
  });
  indicatorReason.textContent = details.reason;
  if (!isHealthy) {
    detailOneLabel.textContent = details.details[0][0];
    detailOneValue.textContent = details.details[0][1];
    detailTwoLabel.textContent = details.details[1][0];
    detailTwoValue.textContent = details.details[1][1];
  }
  renderStatus(indicatorBadge, health, badgeStyle);
}

function setTheme(theme) {
  document.body.dataset.theme = theme;
  document.querySelectorAll('[data-theme-option]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeOption === theme));
  });
}

document.querySelectorAll('[data-theme-option]').forEach((button) => {
  button.addEventListener('click', () => setTheme(button.dataset.themeOption));
});

document.querySelectorAll('[data-control="status-health"], input[name="status-style"]').forEach((control) => control.addEventListener('change', renderStatusSet));
document.querySelectorAll('[data-control^="indicator-"], input[name="indicator-style"]').forEach((control) => control.addEventListener('change', renderIndicator));

indicatorTrigger.addEventListener('click', () => {
  if (indicator.dataset.collapsible === 'false') return;
  indicatorState.value = indicatorState.value === 'collapsed' ? 'expanded' : 'collapsed';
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
