const services = {
  standard: { label: 'Standard clean', price: 60 },
  deep: { label: 'Deep clean', price: 105 },
  move: { label: 'Move-out clean', price: 145 },
};

const addOns = {
  oven: { label: 'Inside the oven', price: 25 },
  fridge: { label: 'Inside the fridge', price: 20 },
  windows: { label: 'Interior window glass', price: 35 },
};

export function itemize({ service, bedrooms, bathrooms, extras = [] }) {
  const lines = [
    services[service],
    { label: `${bedrooms} bedroom${bedrooms === 1 ? '' : 's'}`, price: bedrooms * 18 },
    { label: `${bathrooms} bathroom${bathrooms === 1 ? '' : 's'}`, price: bathrooms * 12 },
    ...[...new Set(extras)].map((extra) => addOns[extra]),
  ];

  return {
    lines,
    total: lines.reduce((sum, { price }) => sum + price, 0),
  };
}

export function estimate(options) {
  return itemize(options).total;
}
