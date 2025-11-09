import React from 'react';
import type { CryptoPrice } from '../types';

interface CryptoTickerProps {
  cryptoData: CryptoPrice[];
}

export const CryptoTicker: React.FC<CryptoTickerProps> = ({ cryptoData }) => {
  const extendedData = [...cryptoData, ...cryptoData]; // Duplicate for seamless loop

  return (
    <div className="bg-true-black text-off-white overflow-hidden whitespace-nowrap py-2 shadow-inner">
      <div className="inline-block animate-marquee">
        {extendedData.map((crypto, index) => (
          <div key={index} className="inline-flex items-center mx-4">
            <span className="font-bold">{crypto.symbol}</span>
            <span className="text-muted-gray ml-2">${crypto.priceUSD.toFixed(2)}</span>
            <span className={`ml-2 text-sm font-semibold ${crypto.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {crypto.change24h >= 0 ? '▲' : '▼'} {Math.abs(crypto.change24h).toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
    </div>
  );
};