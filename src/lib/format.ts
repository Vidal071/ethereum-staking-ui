/**
 * Safe formatting for BigInt and wei values.
 * Prevents precision loss by using string manipulation for display.
 */

const DEFAULT_DECIMALS = 18;

export function formatWeiToDisplay(
  value: bigint,
  decimals: number = DEFAULT_DECIMALS,
  maxFractionDigits: number = 4
): string {
  if (value === 0n) return '0';
  const str = value.toString().padStart(decimals + 1, '0');
  const intPart = str.slice(0, -decimals).replace(/^0+/, '') || '0';
  const fracPart = str.slice(-decimals).replace(/0+$/, '').slice(0, maxFractionDigits);
  return fracPart ? `${intPart}.${fracPart}` : intPart;
}

export function parseDisplayToWei(
  value: string,
  decimals: number = DEFAULT_DECIMALS
): bigint {
  if (!value || value === '.') return 0n;
  const [intPart = '0', fracPart = ''] = value.split('.');
  const paddedFrac = fracPart.slice(0, decimals).padEnd(decimals, '0');
  return BigInt(intPart + paddedFrac);
}

export function formatAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTxHash(hash: string): string {
  if (!hash || hash.length < 14) return hash;
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}
