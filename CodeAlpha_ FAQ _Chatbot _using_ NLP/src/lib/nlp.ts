import { FAQItem, NLPProcessingStep, NLPSimilarityRank, NLPMatchResult } from '../types';

export const COMMON_STOPWORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'arent', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by', 'cant', 'cannot', 'could', 'couldnt',
  'did', 'didnt', 'do', 'does', 'doesnt', 'doing', 'dont', 'down', 'during', 'each', 'few', 'for', 'from', 'further',
  'had', 'hadnt', 'has', 'hasnt', 'have', 'havent', 'having', 'he', 'hed', 'hell', 'hes', 'her', 'here', 'heres', 'hers',
  'herself', 'him', 'himself', 'his', 'how', 'hows', 'i', 'id', 'ill', 'im', 'ive', 'if', 'in', 'into', 'is', 'isnt', 'it', 'its', 'itself',
  'lets', 'me', 'more', 'most', 'mustnt', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other',
  'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shant', 'she', 'shed', 'shell', 'shes', 'should', 'shouldnt',
  'so', 'some', 'such', 'than', 'that', 'thats', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'theres', 'these',
  'they', 'theyd', 'theyll', 'theyre', 'theyve', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very',
  'was', 'wasnt', 'we', 'wed', 'well', 'were', 'werent', 'what', 'whats', 'when', 'whens', 'where', 'wheres', 'which', 'while',
  'who', 'whos', 'whom', 'why', 'whys', 'with', 'wont', 'would', 'wouldnt', 'you', 'youd', 'youll', 'youre', 'youve',
  'your', 'yours', 'yourself', 'yourselves'
]);

/**
 * Basic Tokenizer: Removes punctuation and extracts alphabetical/numeric strings.
 */
export function tokenize(text: string): string[] {
  // Normalize punctuation to space or remove it
  const cleanText = text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, ' ');
  return cleanText.split(/\s+/).filter(token => token.trim() !== '');
}

/**
 * Normalizer: Performs cleanups such as lowering and stripping special symbols
 */
export function normalizeToken(token: string): string {
  return token.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
}

/**
 * Simple Stemmer: Rules-based algorithm to reduce words to their stems
 */
export function stemTerm(word: string): string {
  let w = word.toLowerCase().trim().replace(/[^a-z]/g, '');
  if (w.length <= 2) return w;

  // Plurals (ies -> i, s -> deletion)
  if (w.endsWith('ies')) {
    return w.slice(0, -3) + 'i';
  }
  if (w.endsWith('sses')) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) {
    w = w.slice(0, -1);
  }

  // Continuous verbs (ing -> delete, double letter -> single)
  if (w.endsWith('ing')) {
    let stem = w.slice(0, -3);
    if (stem.length > 2) {
      // Check for double consonants e.g. running -> runn -> run
      const last = stem[stem.length - 1];
      const prev = stem[stem.length - 2];
      if (last === prev && !['e', 'o', 'l', 's'].includes(last)) {
        stem = stem.slice(0, -1);
      }
      return stem;
    }
    return stem;
  }

  // Past tense (ed -> delete, ied -> y)
  if (w.endsWith('ed')) {
    let stem = w.slice(0, -2);
    if (stem.endsWith('i')) return stem.slice(0, -1) + 'y';
    if (stem.length > 2 && stem.endsWith('e')) return stem; // e.g. baked -> bake
    return stem;
  }

  // Adverbs (ly -> delete)
  if (w.endsWith('ly') && w.length > 4) {
    return w.slice(0, -2);
  }

  return w;
}

/**
 * Clean & preprocess a query string into a sequence of stemmed non-stopword tokens.
 */
export function preprocessPipeline(text: string): NLPProcessingStep {
  const tokens = tokenize(text);
  const normalized = tokens.map(normalizeToken).filter(t => t.length > 0);
  const stopwordRemoved = normalized.filter(t => !COMMON_STOPWORDS.has(t));
  const stemmed = stopwordRemoved.map(stemTerm);

  // Compute local raw term frequency (TF) vector
  const vector: Record<string, number> = {};
  for (const term of stemmed) {
    vector[term] = (vector[term] || 0) + 1;
  }

  return {
    originalQuery: text,
    tokens,
    normalized,
    stopwordRemoved,
    stemmed,
    vector
  };
}

/**
 * Computes direct TF-IDF weights across a corpus of FAQs.
 * Returns both IDF mappings and vectorized FAQs for quick similarity lookups.
 */
export function buildTFIDFCorpus(faqs: FAQItem[]): {
  idf: Record<string, number>;
  faqVectors: Array<{
    faqId: string;
    question: string;
    category: string;
    tokens: string[];
    vector: Record<string, number>;
  }>;
} {
  const numDocs = faqs.length;
  const processedFaqs = faqs.map(faq => {
    // Combine question & answer for richer semantic matching, putting extra weight on question
    const qStep = preprocessPipeline(faq.question);
    const aStep = preprocessPipeline(faq.answer);
    
    // Weighted combination of stems: question terms are weighted 3x higher than answer terms
    const combinedStems: string[] = [...qStep.stemmed, ...qStep.stemmed, ...qStep.stemmed, ...aStep.stemmed];
    
    const termCounts: Record<string, number> = {};
    for (const term of combinedStems) {
      termCounts[term] = (termCounts[term] || 0) + 1;
    }

    return {
      faqId: faq.id,
      question: faq.question,
      category: faq.category,
      tokens: qStep.stemmed,
      termCounts
    };
  });

  // Calculate Document Frequency (DF) for each unique term
  const df: Record<string, number> = {};
  for (const doc of processedFaqs) {
    const uniqueTerms = new Set(Object.keys(doc.termCounts));
    for (const term of uniqueTerms) {
      df[term] = (df[term] || 0) + 1;
    }
  }

  // Calculate Inverse Document Frequency (IDF)
  // formula: ln(1 + totalDocs / (1 + df_item))
  const idf: Record<string, number> = {};
  for (const term of Object.keys(df)) {
    idf[term] = Math.log(1 + numDocs / (1 + df[term]));
  }

  // Compute final TF-IDF weighted vector for each FAQ
  const faqVectors = processedFaqs.map(doc => {
    const vector: Record<string, number> = {};
    let magnitudeSq = 0;

    for (const [term, tf] of Object.entries(doc.termCounts)) {
      const termIdf = idf[term] || 0.1;
      const tfidf = tf * termIdf;
      vector[term] = tfidf;
      magnitudeSq += tfidf * tfidf;
    }

    // Normalize direct FAQ vector
    const magnitude = Math.sqrt(magnitudeSq);
    if (magnitude > 0) {
      for (const term of Object.keys(vector)) {
        vector[term] /= magnitude;
      }
    }

    return {
      faqId: doc.faqId,
      question: doc.question,
      category: doc.category,
      tokens: doc.tokens,
      vector
    };
  });

  return { idf, faqVectors };
}

/**
 * Evaluates Cosine Similarity between two sparse vectors
 */
export function dotCosineSimilarity(
  vecA: Record<string, number>,
  vecB: Record<string, number>
): number {
  let dotProduct = 0;
  let magASq = 0;
  let magBSq = 0;

  // Set of all keys
  const keysA = Object.keys(vecA);
  const keysB = Object.keys(vecB);
  
  for (const k of keysA) {
    magASq += vecA[k] * vecA[k];
  }
  for (const k of keysB) {
    magBSq += vecB[k] * vecB[k];
  }

  // Since A is the query vector, we can iterate on its active dimensions to speed up dot product
  for (const term of keysA) {
    if (vecB[term]) {
      dotProduct += vecA[term] * vecB[term];
    }
  }

  const magA = Math.sqrt(magASq);
  const magB = Math.sqrt(magBSq);

  if (magA === 0 || magB === 0) return 0;
  return dotProduct / (magA * magB);
}

/**
 * Core entry point of intent matching: takes a raw string, preprocesses it, 
 * maps TF-IDF according to the IDF of the corpus, computes Cosine Similarity rankings,
 * and matches with the absolute best fitting FAQ above a given threshold.
 */
export function matchFAQ(
  query: string,
  faqs: FAQItem[],
  threshold = 0.15
): NLPMatchResult {
  const steps = preprocessPipeline(query);
  const { idf, faqVectors } = buildTFIDFCorpus(faqs);

  // Vectorize query using the corpus's static IDFs
  const queryVector: Record<string, number> = {};
  for (const term of steps.stemmed) {
    // Term Frequency in Query * IDF
    const tf = steps.vector[term] || 1;
    const termIdf = idf[term] !== undefined ? idf[term] : (Math.log(1 + faqs.length) * 0.5); // Fallback weight for OOV (Out of Vocab) words
    queryVector[term] = tf * termIdf;
  }

  // Calculate rankings
  const rankings: NLPSimilarityRank[] = faqVectors.map(fv => {
    // Calculate Cosine Similarity
    const score = dotCosineSimilarity(queryVector, fv.vector);
    return {
      faqId: fv.faqId,
      question: fv.question,
      category: fv.category,
      tokens: fv.tokens,
      vector: fv.vector,
      score: isNaN(score) ? 0 : parseFloat(score.toFixed(4))
    };
  });

  // Sort by similarity descending
  rankings.sort((a, b) => b.score - a.score);

  // Select top match
  const topMatch = rankings[0];
  const matchedFaqId = topMatch && topMatch.score >= threshold ? topMatch.faqId : undefined;
  const score = topMatch ? topMatch.score : 0;

  return {
    steps: {
      ...steps,
      vector: queryVector // Ensure we output the query IDF vector for visual inspection
    },
    matchedFaqId,
    score,
    threshold,
    rankings
  };
}
