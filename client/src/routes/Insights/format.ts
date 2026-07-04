const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const usdCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** Full currency, e.g. "$120,000". */
export const currency = (value: number) => usd.format(value);

/** Compact currency for axis ticks, e.g. "$120K". */
export const compactCurrency = (value: number) => usdCompact.format(value);
