// Fix: Added type definitions used throughout the application.
export interface CryptoPrice {
  symbol: string;
  name: string;
  priceUSD: number;
  change24h: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Article {
  id: string;
  title: string;
  subheading: string;
  summary: string;
  summaryPoints: string[];
  body: string;
  category: string;
  sources?: { uri: string; title: string }[];
}

export interface UserProfile {
  xp: number;
  level: string;
  quizScores: number[];
  interests: string[];
  readingHistory: string[]; // article ids
}