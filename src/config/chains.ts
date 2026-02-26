import { mainnet, sepolia } from 'viem/chains';

export const supportedChains = [mainnet, sepolia] as const;
export type SupportedChainId = (typeof supportedChains)[number]['id'];

export const chainIdToName: Record<number, string> = {
  [mainnet.id]: 'Ethereum Mainnet',
  [sepolia.id]: 'Sepolia Testnet',
};

export const defaultChainId = sepolia.id;

const chainExplorers: Record<number, string> = {
  [mainnet.id]: 'https://etherscan.io',
  [sepolia.id]: 'https://sepolia.etherscan.io',
};

export function getExplorerTxUrl(chainId: number, txHash: string): string {
  const base = chainExplorers[chainId] ?? chainExplorers[sepolia.id];
  return `${base}/tx/${txHash}`;
}
