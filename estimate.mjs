const prices = { standard: 60, deep: 105 };
const extrasPrices = { oven: 25, fridge: 20 };

export function estimate({ service, bedrooms, bathrooms, extras = [] }) {
  const roomPrice = bedrooms * 18 + bathrooms * 12;
  const extrasTotal = extras.reduce((sum, extra) => sum + extrasPrices[extra], 0);
  return prices[service] + roomPrice + extrasTotal;
}
