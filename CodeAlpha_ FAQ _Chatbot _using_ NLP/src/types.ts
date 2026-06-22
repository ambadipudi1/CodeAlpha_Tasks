export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface FAQDataset {
  id: string;
  name: string;
  emoji: string;
  description: string;
  items: FAQItem[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  nlpInfo?: NLPMatchResult;
}

export interface NLPProcessingStep {
  originalQuery: string;
  tokens: string[];
  normalized: string[];
  stopwordRemoved: string[];
  stemmed: string[];
  vector: Record<string, number>;
}

export interface NLPSimilarityRank {
  faqId: string;
  question: string;
  category: string;
  tokens: string[];
  vector: Record<string, number>;
  score: number;
}

export interface NLPMatchResult {
  steps: NLPProcessingStep;
  matchedFaqId?: string;
  score?: number;
  threshold: number;
  rankings: NLPSimilarityRank[];
}
