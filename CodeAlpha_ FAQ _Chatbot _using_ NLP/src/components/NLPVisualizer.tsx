import React, { useState } from 'react';
import { NLPMatchResult, ChatMessage } from '../types';
import { COMMON_STOPWORDS } from '../lib/nlp';
import { Sparkles, BrainCircuit, ListOrdered, Percent, ArrowRight, Table, Info, BookOpen, AlertCircle } from 'lucide-react';

interface NLPVisualizerProps {
  nlpResult?: NLPMatchResult;
  messageId?: string;
  onAdjustThreshold: (val: number) => void;
  threshold: number;
}

export default function NLPVisualizer({
  nlpResult,
  messageId,
  onAdjustThreshold,
  threshold,
}: NLPVisualizerProps) {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'rankings'>('pipeline');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(null);

  if (!nlpResult) {
    return (
      <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl p-6 h-full flex flex-col justify-center items-center text-center">
        <BrainCircuit className="w-12 h-12 text-slate-700 mb-3 animate-pulse" />
        <h3 className="text-sm font-bold font-display uppercase tracking-wider text-slate-400">NLP Mathematics Lab</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-2">
          Submit a message in the Chatbot or select an analyzed reply to inspect the pipeline, tokens, TF-IDF weights, and vector spaces.
        </p>
      </div>
    );
  }

  const { steps, matchedFaqId, score, rankings } = nlpResult;
  const originalWords = steps.originalQuery.split(/\s+/);

  return (
    <div className="bg-slate-950 text-slate-100 border border-slate-900 rounded-2xl shadow-xl overflow-hidden flex flex-col h-[560px]" id="nlp-visualizer-lab">
      {/* Visualizer header */}
      <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrainCircuit className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">NLP & Similarity Lab</h3>
            <span className="text-[10px] text-slate-400 font-mono">
              Analyzing: "{steps.originalQuery.substring(0, 32)}{steps.originalQuery.length > 32 ? '...' : ''}"
            </span>
          </div>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 shrink-0">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'pipeline' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Pipeline Steps
          </button>
          <button
            onClick={() => setActiveTab('rankings')}
            className={`px-2.5 py-1 text-[10px] font-medium rounded-md transition-colors cursor-pointer ${
              activeTab === 'rankings' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Corpus Rankings
          </button>
        </div>
      </div>

      {/* Threshold Slider and match indicator */}
      <div className="p-3 bg-slate-900/60 border-b border-slate-800/80 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Similarity Threshold:</span>
          <span className="font-mono text-indigo-400 font-bold bg-indigo-500/10 px-1.5 py-0.5 rounded">
            {(threshold * 100).toFixed(0)}%
          </span>
          <input
            type="range"
            min="0.01"
            max="0.80"
            step="0.05"
            value={threshold}
            onChange={(e) => onAdjustThreshold(parseFloat(e.target.value))}
            className="w-24 accent-indigo-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            title="Adjust threshold of minimum cosine similarity required to trigger an FAQ response"
          />
        </div>
        
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Match Status:</span>
          {matchedFaqId ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              Triggered ({matchedFaqId})
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/20">
              Low Confidence Match
            </span>
          )}
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'pipeline' ? (
          /* PIPELINE MODULES WORKSPACE */
          <div className="space-y-4" id="nlp-pipeline-step-container">
            {/* Step 1: Tokenization */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Step 1: Raw Tokenization</span>
                <span className="font-mono text-[9px] text-slate-500">Output Count: {steps.tokens.length}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Split raw string into space-separated alphanumeric units, ignoring capitalization and punctuation marks.
              </p>
              <div className="flex flex-wrap gap-1 pt-1.5">
                {steps.tokens.map((token, idx) => (
                  <span key={idx} className="bg-slate-950 border border-slate-800 text-slate-300 px-2 py-0.5 rounded text-xs font-mono">
                    {token}
                  </span>
                ))}
              </div>
            </div>

            {/* Step 2: Stopwords Cleaning */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Step 2: Stopwords Removal</span>
                <span className="font-mono text-[9px] text-slate-500">
                  Removed: {steps.tokens.length - steps.stopwordRemoved.length} words
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Filter out semantic glue words (such as articles, prepositions, helping verbs) that hold no product topic weight.
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1.5">
                {steps.normalized.map((word, idx) => {
                  const isStop = COMMON_STOPWORDS.has(word);
                  return (
                    <span
                      key={idx}
                      className={`px-2 py-0.5 rounded text-xs font-mono border ${
                        isStop
                          ? 'bg-rose-950/20 border-rose-900/40 text-rose-400Line line-through opacity-40'
                          : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400'
                      }`}
                      title={isStop ? 'Stopword excluded' : 'Topic keyword preserved'}
                    >
                      {word} {isStop && '✕'}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Porter Suffix Stemming */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Step 3: Morphological Stemming</span>
                <span className="font-mono text-[9px] text-slate-400">Reduce words to roots</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Strip plurals, past tenses ('ed'), continuous verbs ('ing'), or adverbs ('ly') to canonical roots to normalize lookup.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {steps.stopwordRemoved.map((item, idx) => {
                  const stem = steps.stemmed[idx] || '';
                  const modified = item !== stem;
                  return (
                    <div key={idx} className="bg-slate-950 border border-slate-800/60 p-2 rounded flex flex-col justify-center gap-0.5">
                      <span className="text-[10px] text-slate-500 font-mono">Original: {item}</span>
                      <div className="flex items-center gap-1">
                        <ArrowRight className="w-2.5 h-2.5 text-indigo-500" />
                        <span className={`text-xs font-mono font-semibold ${modified ? 'text-amber-400' : 'text-indigo-300'}`}>
                          {stem}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Vector Generation & TF-IDF Weighting */}
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Step 4: Vector Coordinates & TF-IDF</span>
                <span className="font-mono text-[9px] text-slate-400">Calculated Multidimensional Query Vector</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Transform cleaned term frequencies into numeric vectors scaled by Inverse Document Frequency (global term uniqueness).
              </p>
              {Object.keys(steps.vector).length === 0 ? (
                <div className="text-xs text-rose-400 bg-rose-500/5 border border-rose-500/10 p-2 rounded">
                  No query vector. All typed words were classified as stopwords!
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800 rounded-lg">
                  <table className="w-full text-left border-collapse text-[11px] font-mono">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                        <th className="p-2">Active Stem Term</th>
                        <th className="p-2">TF (Local)</th>
                        <th className="p-2">IDF (Global)</th>
                        <th className="p-2 text-right">TF-IDF Coordinate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {Object.entries(steps.vector).map(([term, val]) => (
                        <tr key={term} className="hover:bg-slate-900/60 text-slate-300">
                          <td className="p-2 text-indigo-300 font-bold">{term}</td>
                          <td className="p-2">1</td>
                          <td className="p-2">Scaled corpus</td>
                          <td className="p-2 text-right font-extrabold text-indigo-400">
                            {val.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* CORPUS RANKINGS MODULES WORKSPACE */
          <div className="space-y-3 animate-fade-in" id="nlp-similarity-rankings-list">
            <div className="p-2.5 bg-indigo-950/20 border border-indigo-900/30 rounded-xl text-[11px] text-indigo-200 flex gap-2">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong>Cosine Similarity formula:</strong> 
                <span className="font-mono block mt-0.5">
                  cos(θ) = (A · B) / (||A|| × ||B||)
                </span>
                Calculates the angle between query coordinates & FAQ keyword vectors. Higher value points to semantic overlap regardless of sentence length.
              </div>
            </div>

            {/* List of ranks */}
            <div className="space-y-2.5">
              {rankings.map((rk, idx) => {
                const isWinner = matchedFaqId === rk.faqId;
                const passesThreshold = rk.score >= threshold;
                const isExpanded = expandedFaqId === rk.faqId;

                // Overlap stems
                const queryTerms = Object.keys(steps.vector);
                const faqTerms = Object.keys(rk.vector);
                const commonStems = queryTerms.filter(t => faqTerms.includes(t));

                return (
                  <div
                    key={rk.faqId}
                    className={`border rounded-xl transition-all overflow-hidden ${
                      isWinner
                        ? 'bg-indigo-950/20 border-indigo-500/40 shadow-xs'
                        : passesThreshold
                          ? 'bg-slate-900 border-indigo-900/30'
                          : 'bg-slate-900/40 border-slate-800/80 opacity-70'
                    }`}
                  >
                    {/* Header trigger */}
                    <div
                      onClick={() => setExpandedFaqId(isExpanded ? null : rk.faqId)}
                      className="p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-800/40 select-none"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-slate-950 text-slate-400 border border-slate-800">
                            {rk.category}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">#{idx + 1}</span>
                          {isWinner && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-indigo-500 text-white font-sans max-h-min">
                              WINNER MATCH
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs font-semibold text-slate-200 truncate">{rk.question}</h4>
                      </div>

                      {/* Cosine score display badge */}
                      <div className="text-right shrink-0">
                        <span className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded ${
                          passesThreshold
                            ? 'text-emerald-400 bg-emerald-500/10'
                            : 'text-slate-400 bg-slate-800'
                        }`}>
                          {(rk.score * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    {/* Expandable vector details */}
                    {isExpanded && (
                      <div className="p-3 bg-slate-950 border-t border-slate-900 text-[10px] space-y-2 font-mono">
                        <div>
                          <span className="text-slate-400 block mb-1">Common term overlap match:</span>
                          {commonStems.length === 0 ? (
                            <span className="text-rose-400 italic">No keyword overlap Stems!</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {commonStems.map(term => (
                                <span key={term} className="bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                                  {term} (IDF: {rk.vector[term]?.toFixed(2)})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-900">
                          <div>
                            <span className="text-slate-400 block mb-0.5">FAQ Stems (Preprocessed):</span>
                            <div className="text-[9px] text-slate-500 overflow-hidden text-ellipsis flex flex-wrap gap-0.5">
                              {rk.tokens.map((t, i) => (
                                <span key={i} className="bg-slate-900 px-1 rounded">{t}</span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5">Vector Dimensions weights:</span>
                            <div className="text-[9px] text-slate-500 max-h-[40px] overflow-y-auto">
                              {Object.entries(rk.vector).map(([term, tfidf]) => (
                                <div key={term} className="flex justify-between">
                                  <span>{term}:</span>
                                  <span>{tfidf.toFixed(3)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer statistics */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 text-[9px] text-slate-500 font-mono text-center flex justify-around">
        <span>NLP Engine: Porter Algorithm</span>
        <span>Vector Metric: L2 Cosine Normalized</span>
      </div>
    </div>
  );
}
