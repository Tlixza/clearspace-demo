import { estimate } from './estimate.mjs';

const form = document.querySelector('#quote');
const total = document.querySelector('#total');
const format = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0
});

function updateEstimate() {
  const values = new FormData(form);
  const price = estimate({
    service: values.get('service'),
    bedrooms: Number(values.get('bedrooms')),
    bathrooms: Number(values.get('bathrooms')),
    extras: values.getAll('extras')
  });
  total.value = format.format(price);
}

form.addEventListener('change', updateEstimate);
updateEstimate();
