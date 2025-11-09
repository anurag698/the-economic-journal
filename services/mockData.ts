import type { CryptoPrice } from '../types';

export const mockCryptoData: CryptoPrice[] = [
  { symbol: 'BTC', name: 'Bitcoin', priceUSD: 68123.45, change24h: 2.15 },
  { symbol: 'ETH', name: 'Ethereum', priceUSD: 3567.89, change24h: -1.02 },
  { symbol: 'SOL', name: 'Solana', priceUSD: 165.78, change24h: 5.67 },
  { symbol: 'NOMOX', name: 'Nomox Token', priceUSD: 0.00032, change24h: -1.95 },
  { symbol: 'BNB', name: 'Binance Coin', priceUSD: 601.50, change24h: 0.55 },
  { symbol: 'XRP', name: 'Ripple', priceUSD: 0.52, change24h: -0.89 },
  { symbol: 'DOGE', name: 'Dogecoin', priceUSD: 0.16, change24h: 12.34 },
  { symbol: 'TON', name: 'Toncoin', priceUSD: 7.55, change24h: 3.21 },
];