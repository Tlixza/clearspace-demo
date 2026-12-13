import { itemize } from './estimate.mjs';

const form = document.querySelector('#quote');
const total = document.querySelector('#total');
const lineItems = document.querySelector('#line-items');
const copyButton = document.querySelector('#copy');
const copyStatus = document.querySelector('#copy-status');
const rooms = [...form.querySelectorAll('.stepper input')];
const stepButtons = [...form.querySelectorAll('.stepper button')];
const format = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function roomCount(input) {
  const min = Number(input.min);
  const max = Number(input.max);
  const value = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function currentEstimate() {
  const values = new FormData(form);
  return itemize({
    service: values.get('service'),
    bedrooms: roomCount(form.elements.bedrooms),
    bathrooms: roomCount(form.elements.bathrooms),
    extras: values.getAll('extras'),
  });
}

function updateEstimate() {
  const quote = currentEstimate();
  const rows = quote.lines.map(({ label, price }) => {
    const row = document.createElement('div');
    const name = document.createElement('dt');
    const amount = document.createElement('dd');
    name.textContent = label;
    amount.textContent = format.format(price);
    row.append(name, amount);
    return row;
  });

  lineItems.replaceChildren(...rows);
  const formattedTotal = format.format(quote.total);
  if (total.value !== formattedTotal) total.value = formattedTotal;
  copyStatus.textContent = '';

  for (const button of stepButtons) {
    const input = form.elements[button.dataset.room];
    const count = roomCount(input);
    button.disabled = Number(button.dataset.step) < 0
      ? count <= Number(input.min)
      : count >= Number(input.max);
  }
}

for (const button of stepButtons) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const input = form.elements[button.dataset.room];
    input.value = roomCount(input) + Number(button.dataset.step);
    updateEstimate();
    if (button.disabled) input.focus();
  });
}

for (const input of rooms) {
  input.addEventListener('change', () => {
    input.value = roomCount(input);
    updateEstimate();
  });
}

for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    form.elements.service.value = link.dataset.service;
    updateEstimate();
  });
}

form.addEventListener('input', updateEstimate);
form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('reset', () => requestAnimationFrame(updateEstimate));
form.querySelector('[type="reset"]').hidden = false;

copyButton.hidden = !navigator.clipboard?.writeText;
copyButton.addEventListener('click', async () => {
  const quote = currentEstimate();
  const lines = quote.lines.map(({ label, price }) => `${label}: ${format.format(price)}`);
  try {
    await navigator.clipboard.writeText([
      'Clearspace cleaning estimate',
      ...lines,
      `Estimated total: ${format.format(quote.total)} USD`,
      'Sample pricing for a portfolio demo.',
    ].join('\n'));
    copyStatus.textContent = 'Estimate copied.';
  } catch {
    copyStatus.textContent = 'Clipboard access was blocked. Select the estimate text to copy it manually.';
  }
});

updateEstimate();
