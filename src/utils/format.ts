export function parseIndian(value: string): number {
  return parseFloat(value.replace(/,/g, '')) || 0;
}

export function formatIndian(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0';
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const rounded = Math.round(abs);
  const str = rounded.toString();

  if (str.length <= 3) return sign + str;

  const last3 = str.slice(-3);
  const remaining = str.slice(0, -3);
  const groups = [];
  for (let i = remaining.length; i > 0; i -= 2) {
    groups.unshift(remaining.slice(Math.max(0, i - 2), i));
  }
  return sign + groups.join(',') + ',' + last3;
}

export function formatCurrency(value: number): string {
  return '₹' + formatIndian(value);
}

export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const fmt = (n: number) => {
    const s = n.toFixed(2);
    return s.replace(/\.?0+$/, '');
  };
  if (abs >= 1e12) return sign + '₹' + fmt(abs / 1e12) + ' LCr';
  if (abs >= 1e7) return sign + '₹' + fmt(abs / 1e7) + ' Cr';
  if (abs >= 1e5) return sign + '₹' + fmt(abs / 1e5) + ' L';
  return sign + '₹' + formatIndian(abs);
}

export function formatInputNumber(value: string): string {
  const digits = value.replace(/[^0-9]/g, '');
  if (!digits) return '';
  return formatIndian(parseInt(digits, 10));
}
