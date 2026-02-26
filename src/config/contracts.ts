/**
 * Contract addresses per chain. In production, use environment variables.
 */
import { mainnet, sepolia } from 'viem/chains';

export const STAKING_CONTRACT_ADDRESS: Record<number, `0x${string}`> = {
  [mainnet.id]: '0x0000000000000000000000000000000000000000' as `0x${string}`,
  [sepolia.id]: '0x0000000000000000000000000000000000000000' as `0x${string}`,
};

export const STAKING_TOKEN_ADDRESS: Record<number, `0x${string}`> = {
  [mainnet.id]: '0x0000000000000000000000000000000000000000' as `0x${string}`,
  [sepolia.id]: '0x0000000000000000000000000000000000000000' as `0x${string}`,
};

export function getStakingContractAddress(chainId: number): `0x${string}` {
  return STAKING_CONTRACT_ADDRESS[chainId] ?? STAKING_CONTRACT_ADDRESS[1];
}

export function getStakingTokenAddress(chainId: number): `0x${string}` {
  return STAKING_TOKEN_ADDRESS[chainId] ?? STAKING_TOKEN_ADDRESS[1];
}
