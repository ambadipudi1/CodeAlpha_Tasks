import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, FAQItem } from '../types';
import { Send, Bot, User, Sparkles, AlertCircle, HelpCircle, ArrowRight } from 'lucide-react';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  selectedDatasetName: string;
  suggestedQuestions: string[];
  isLoading: boolean;
  onSelectMessageForTrace: (message: ChatMessage) => void;
  selectedTraceId?: string;
}

export default function ChatInterface({
  messages,
  onSendMessage,
  selectedDatasetName,
  suggestedQuestions,
  isLoading,
  onSelectMessageForTrace,
  selectedTraceId,
}: ChatInterfaceProps) {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex flex-col h-[580px] bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="chat-interface-panel">
      {/* Bot Chat Header */}
      <div className="p-5 bg-white border-b border-slate-150/65 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 flex items-center justify-center relative">
            <Bot className="w-5 h-5" />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" title="Active on-device NLP listening" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight text-slate-800">K2 Assistant</h3>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Knowledge Base Agent</p>
          </div>
        </div>
        <div className="px-2.5 py-1 bg-indigo-50 rounded-lg text-[10.5px] font-semibold text-indigo-700 border border-indigo-100">
          {selectedDatasetName}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-5 overflow-y-auto bg-[#F8FAFC] space-y-5" id="chat-messages-scrollarea">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-center p-6 text-slate-400">
            <HelpCircle className="w-10 h-10 text-indigo-400/30 mb-3 animate-pulse" />
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 font-mono">NLP Engine Initialized</span>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
              Welcome! Send a question or click a suggestion below regarding <strong className="text-slate-700">{selectedDatasetName}</strong> to view cosine coordinate distance vector mapping.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            const hasMatch = msg.nlpInfo && msg.nlpInfo.matchedFaqId;
            const simScore = msg.nlpInfo ? msg.nlpInfo.score * 100 : 0;
            const isSelectedInTrace = selectedTraceId === msg.id;

            if (isBot) {
              return (
                <div key={msg.id} className="flex flex-col gap-1.5 items-start max-w-[90%] mr-auto" id={`chat-msg-${msg.id}`}>
                  <div className={`rounded-2xl rounded-tl-none p-5 text-xs text-slate-800 shadow-sm border border-slate-100/60 transition-all ${
                    hasMatch 
                      ? 'bg-white border-l-4 border-l-indigo-500' 
                      : 'bg-amber-50/10 border-l-4 border-l-amber-500'
                  }`}>
                    {/* Meta Match details inside message bubble like design HTML */}
                    <div className="mb-3 flex items-center gap-2 flex-wrap">
                      {hasMatch ? (
                        <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 uppercase tracking-tight font-mono">
                          Top Match: Found
                        </span>
                      ) : (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 uppercase tracking-tight font-mono">
                          Low Confidence Match
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 italic font-mono font-medium">
                        Similarity Score: {simScore.toFixed(3)}
                      </span>
                    </div>

                    <p className="leading-relaxed text-slate-700 font-medium whitespace-pre-wrap text-xs">{msg.text}</p>

                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => onSelectMessageForTrace(msg)}
                        className={`rounded-md px-3 py-1.5 text-[11px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                          isSelectedInTrace
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Sparkles className="w-3 h-3" />
                        Inspect Similarity Formula
                      </button>
                    </div>
                  </div>
                  <span className="ml-1 text-[10px] text-slate-400 uppercase font-black tracking-wider">
                    K2 Assistant &bull; {msg.timestamp || 'Just now'}
                  </span>
                </div>
              );
            } else {
              // User speech bubble
              return (
                <div key={msg.id} className="flex flex-col gap-1.5 items-end max-w-[80%] ml-auto" id={`chat-msg-${msg.id}`}>
                  <div className="rounded-2xl rounded-tr-none bg-indigo-600 p-4 text-xs text-white shadow-md leading-relaxed font-semibold">
                    {msg.text}
                  </div>
                  <span className="mr-1 text-[10px] text-slate-400 uppercase font-black tracking-wider">
                    User &bull; {msg.timestamp || 'Just now'}
                  </span>
                </div>
              );
            }
          })
        )}

        {/* Live typing loading indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto" id="bot-loading-indicator">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-indigo-500 animate-pulse" />
            </div>
            <div className="bg-white border border-slate-100 p-3 rounded-2xl rounded-tl-none shadow-xs">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions Slider */}
      {suggestedQuestions.length > 0 && (
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/70 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-2">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Try Asking:</span>
          <div className="flex gap-1.5">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => onSendMessage(q)}
                disabled={isLoading}
                className="px-2.5 py-1 text-[11px] bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 rounded-full transition-colors cursor-pointer shrink-0 max-w-xs truncate"
                title={q}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message input panel */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-100 bg-white flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Type a question (e.g. bluetooth pairing, pricing, training)...`}
          className="flex-1 px-3.5 py-2.5 text-xs bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800"
          id="chat-input-field"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isLoading}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 shadow-xs"
          id="chat-send-btn"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
