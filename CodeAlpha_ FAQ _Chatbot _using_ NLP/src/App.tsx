import React, { useState, useEffect } from 'react';
import { STATIC_FAQ_DATASETS } from './data/faqs';
import { FAQItem, ChatMessage, NLPMatchResult } from './types';
import { matchFAQ, preprocessPipeline } from './lib/nlp';
import ChatInterface from './components/ChatInterface';
import FAQManager from './components/FAQManager';
import NLPVisualizer from './components/NLPVisualizer';
import { 
  Bot, 
  Sparkles, 
  BookOpen, 
  Settings, 
  Database, 
  Cpu, 
  Sliders, 
  Trash2, 
  Layers, 
  Info,
  GitBranch,
  HelpCircle,
  Clock
} from 'lucide-react';

const STORAGE_PREFIX = 'faq_chatbot_v1_';

export default function App() {
  // Available datasets
  const datasets = STATIC_FAQ_DATASETS;
  
  // State for active dataset ID
  const [activeDatasetId, setActiveDatasetId] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}active_dataset_id`);
    return saved && datasets.some(d => d.id === saved) ? saved : datasets[0].id;
  });

  // State for FAQs map (loaded dynamically from localStorage or STATIC_FAQ_DATASETS)
  const [faqsMap, setFaqsMap] = useState<Record<string, FAQItem[]>>({});

  // Active chat session histories grouped by dataset ID
  const [chatsMap, setChatsMap] = useState<Record<string, ChatMessage[]>>({});

  // Global Minimum similarity match threshold
  const [threshold, setThreshold] = useState<number>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}similarity_threshold`);
    return saved ? parseFloat(saved) : 0.15;
  });

  // Controls whether we are looking at diagnostics ("nlp") or database managing ("db")
  const [rightPanelTab, setRightPanelTab] = useState<'nlp' | 'db'>('nlp');

  // Active message whose NLP calculations are in focus in the diagnostic side panel
  const [selectedTraceMsg, setSelectedTraceMsg] = useState<ChatMessage | null>(null);

  // Bot loading typing simulator state
  const [isBotLoading, setIsBotLoading] = useState(false);

  // Local Time string tracker
  const [currentTime, setCurrentTime] = useState('');

  // 1. Initial State Sync
  useEffect(() => {
    const initialFaqsMap: Record<string, FAQItem[]> = {};
    const initialChatsMap: Record<string, ChatMessage[]> = {};

    datasets.forEach(dataset => {
      // Load custom FAQs from storage
      const savedFaqs = localStorage.getItem(`${STORAGE_PREFIX}faqs_${dataset.id}`);
      let faqs = savedFaqs ? JSON.parse(savedFaqs) : [...dataset.items];
      
      // Self-migration check to force correct preloaded Mobiles list if missing or outdated
      if (!savedFaqs || faqs.length === 0 || !faqs[0].id.startsWith('mb-')) {
        faqs = [...dataset.items];
        localStorage.setItem(`${STORAGE_PREFIX}faqs_${dataset.id}`, JSON.stringify(faqs));
      }

      initialFaqsMap[dataset.id] = faqs;

      // Load conversational logs
      const savedChats = localStorage.getItem(`${STORAGE_PREFIX}chat_history_${dataset.id}`);
      initialChatsMap[dataset.id] = savedChats ? JSON.parse(savedChats) : [];
    });

    setFaqsMap(initialFaqsMap);
    setChatsMap(initialChatsMap);

    // Save active dataset
    localStorage.setItem(`${STORAGE_PREFIX}active_dataset_id`, activeDatasetId);
  }, [activeDatasetId]);

  // Update real-time clock counter
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleString('en-US', { hour12: false }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync threshold to local storage
  const handleAdjustThreshold = (newVal: number) => {
    setThreshold(newVal);
    localStorage.setItem(`${STORAGE_PREFIX}similarity_threshold`, newVal.toString());
  };

  // Get active dataset schema details
  const activeDataset = datasets.find(d => d.id === activeDatasetId) || datasets[0];
  const activeFaqs = faqsMap[activeDatasetId] || [];
  const activeChat = chatsMap[activeDatasetId] || [];

  // Generate automated preloaded suggestions for active dataset (first 3 questions)
  const sugQuestions = activeFaqs.slice(0, 3).map(f => f.question);

  // 2. Add New FAQ
  const handleAddFAQ = (newFaqItem: Omit<FAQItem, 'id'>) => {
    const newId = `custom-${Date.now()}`;
    const updated = [...activeFaqs, { id: newId, ...newFaqItem }];
    
    // Save state & local storage
    const newFaqsMap = { ...faqsMap, [activeDatasetId]: updated };
    setFaqsMap(newFaqsMap);
    localStorage.setItem(`${STORAGE_PREFIX}faqs_${activeDatasetId}`, JSON.stringify(updated));
  };

  // 3. Update existing FAQ item
  const handleUpdateFAQ = (updatedItem: FAQItem) => {
    const updated = activeFaqs.map(item => item.id === updatedItem.id ? updatedItem : item);
    
    // Save state & local storage
    const newFaqsMap = { ...faqsMap, [activeDatasetId]: updated };
    setFaqsMap(newFaqsMap);
    localStorage.setItem(`${STORAGE_PREFIX}faqs_${activeDatasetId}`, JSON.stringify(updated));
  };

  // 4. Delete an FAQ
  const handleDeleteFAQ = (id: string) => {
    const updated = activeFaqs.filter(item => item.id !== id);
    
    // Save state & local storage
    const newFaqsMap = { ...faqsMap, [activeDatasetId]: updated };
    setFaqsMap(newFaqsMap);
    localStorage.setItem(`${STORAGE_PREFIX}faqs_${activeDatasetId}`, JSON.stringify(updated));
  };

  // 5. Restore default template questions
  const handleResetFaqsToDefaults = () => {
    const defaultItem = datasets.find(d => d.id === activeDatasetId) || datasets[0];
    const updated = [...defaultItem.items];
    
    // Save state & local storage
    const newFaqsMap = { ...faqsMap, [activeDatasetId]: updated };
    setFaqsMap(newFaqsMap);
    localStorage.setItem(`${STORAGE_PREFIX}faqs_${activeDatasetId}`, JSON.stringify(updated));
  };

  // 6. Push user question, evaluate similarity and trigger bot answer
  const handleSendMessage = (text: string) => {
    if (!text.trim() || isBotLoading) return;

    const userMsgId = `user-${Date.now()}`;
    const timestampStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    // Append user message
    const updatedUserMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: text.trim(),
      timestamp: timestampStr
    };

    const newChatHistory = [...activeChat, updatedUserMsg];
    const newChatsMap = { ...chatsMap, [activeDatasetId]: newChatHistory };
    setChatsMap(newChatsMap);
    localStorage.setItem(`${STORAGE_PREFIX}chat_history_${activeDatasetId}`, JSON.stringify(newChatHistory));

    // Trigger Bot typing delay
    setIsBotLoading(true);

    setTimeout(() => {
      // Run NLP matcher over the query
      const nlpResult: NLPMatchResult = matchFAQ(text, activeFaqs, threshold);
      const botMsgId = `bot-${Date.now()}`;
      
      let replyText = '';
      if (nlpResult.matchedFaqId) {
        // Find answer
        const matchedItem = activeFaqs.find(f => f.id === nlpResult.matchedFaqId);
        replyText = matchedItem 
          ? matchedItem.answer 
          : "I found a match, but the corresponding answer appeared to be unreadable inside my repository.";
      } else {
        replyText = `I couldn't find a confident FAQ match in my database (Highest similarity: ${(nlpResult.score * 100).toFixed(0)}%, which falls short of your ${(threshold * 100).toFixed(0)}% matching requirement).\n\nFeel free to write a different question, or add this custom match directly using the "Create Entry" button on the FAQ Database Manager panel!`;
      }

      // Append bot message with embedded NLP calculations
      const updatedBotMsg: ChatMessage = {
        id: botMsgId,
        sender: 'bot',
        text: replyText,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        nlpInfo: nlpResult
      };

      const finalChatHistory = [...newChatHistory, updatedBotMsg];
      setChatsMap({ ...chatsMap, [activeDatasetId]: finalChatHistory });
      localStorage.setItem(`${STORAGE_PREFIX}chat_history_${activeDatasetId}`, JSON.stringify(finalChatHistory));
      
      // Auto-focus this message inside the NLP visualizer
      setSelectedTraceMsg(updatedBotMsg);
      setIsBotLoading(false);
    }, 450);
  };

  const handleClearChatHistory = () => {
    const updated: ChatMessage[] = [];
    setChatsMap({ ...chatsMap, [activeDatasetId]: updated });
    localStorage.setItem(`${STORAGE_PREFIX}chat_history_${activeDatasetId}`, JSON.stringify(updated));
    setSelectedTraceMsg(null);
  };

  // active trace results to render
  const currentNlpResult = selectedTraceMsg?.nlpInfo;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F1F5F9] font-sans text-slate-900" id="main-application-stage">
      {/* SIDEBAR COMPONENT: Knowledge Domains & NLP Engine Stats */}
      <aside className="hidden lg:flex w-72 flex-col border-r border-slate-200 bg-white shrink-0">
        {/* Sidebar Brand Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-800 font-display">K2 Intelligence</h1>
            <p className="text-[10px] uppercase tracking-widest font-bold text-slate-400 font-mono">FAQ Chatbot System</p>
          </div>
        </div>

        {/* Sidebar content workspace */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Knowledge Domains Selector links */}
          <section>
            <h3 className="px-2 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">Knowledge Domains</h3>
            <nav className="space-y-1">
              {datasets.map(cat => {
                const isActive = cat.id === activeDatasetId;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setActiveDatasetId(cat.id);
                      setSelectedTraceMsg(null);
                    }}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold tracking-tight transition text-left cursor-pointer ${
                      isActive 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                    id={`domain-link-${cat.id}`}
                  >
                    <div className={`h-2 w-2 rounded-full transition-all ${isActive ? 'bg-indigo-500' : 'bg-slate-300'}`}></div>
                    <span>{cat.emoji} {cat.name}</span>
                  </button>
                );
              })}
            </nav>
          </section>

          {/* Quick Stats visual meters */}
          <section>
            <h3 className="px-2 mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono font-bold">NLP Live Stats</h3>
            <div className="space-y-4 px-2">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Tokenized FAQ Set</span>
                  <span className="font-mono font-bold text-slate-800">{activeFaqs.length} Entries</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full transition-all duration-300" 
                    style={{ width: `${Math.min(100, activeFaqs.length * 15)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Match Threshold</span>
                  <span className="font-mono font-bold text-slate-800">{(threshold * 100).toFixed(0)}%</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-500 h-full transition-all duration-300" 
                    style={{ width: `${threshold * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Matching Method</span>
                  <span className="font-mono text-[10px] text-slate-500">Cosine Space</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Processing Engine Static block at outer footer */}
        <div className="p-5 border-t border-slate-100">
          <div className="rounded-xl bg-slate-900 p-4 text-white shadow-md">
            <p className="text-[10px] uppercase font-bold tracking-wider opacity-60 font-mono">Processing Engine</p>
            <p className="text-xs font-mono font-bold text-indigo-300 mt-1 leading-none">v2.4-stable (Porter-lite)</p>
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT: Header, Conversational chatbot stream, diagnostic workspaces */}
      <main className="flex flex-1 flex-col overflow-hidden bg-[#F1F5F9]">
        {/* Modern Session Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-6 md:px-8 shrink-0 shadow-sm">
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-slate-800 font-display">
              Current Session: <span className="font-mono text-indigo-650">#KB-{(activeDatasetId || 'system').toUpperCase()}</span>
            </h2>
            <p className="text-xs text-slate-400">Active matching: Cosine Similarity with custom Porter stemmer</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick selector on small views where sidebar is hidden */}
            <div className="lg:hidden flex items-center pr-1">
              <select
                value={activeDatasetId}
                onChange={(e) => {
                  setActiveDatasetId(e.target.value);
                  setSelectedTraceMsg(null);
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold py-1 px-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-700"
              >
                {datasets.map(d => (
                  <option key={d.id} value={d.id}>{d.emoji} {d.name}</option>
                ))}
              </select>
            </div>

            <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
              </span>
              NLP Service: Online
            </div>

            <button
              onClick={handleResetFaqsToDefaults}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 cursor-pointer"
              title="Reset knowledge dataset to static compiled facts"
            >
              Reset Defaults
            </button>
          </div>
        </header>

        {/* Outer Split workspace container */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* Column Spans */}
            <div className="xl:col-span-5 flex flex-col gap-4">
              <div className="bg-white border border-slate-250/20 px-4 py-3 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-xs">
                <div>
                  <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono">Dynamic Area</h4>
                  <p className="text-xs text-slate-600 font-semibold mt-0.5 font-display flex items-center gap-1">
                    <span>{activeDataset.emoji}</span>
                    <span>{activeDataset.name} FAQ Feed</span>
                  </p>
                </div>
                
                <button
                  onClick={handleClearChatHistory}
                  disabled={activeChat.length === 0}
                  className="px-2 py-0.5 text-[9.5px] font-bold text-slate-400 border border-slate-200 hover:border-rose-200 rounded-md bg-slate-50 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-40"
                  title="Wipe screen conversations and trace metrics"
                >
                  Clear Session Logs
                </button>
              </div>

              <ChatInterface 
                messages={activeChat}
                onSendMessage={handleSendMessage}
                selectedDatasetName={activeDataset.name}
                suggestedQuestions={sugQuestions}
                isLoading={isBotLoading}
                onSelectMessageForTrace={(msg) => setSelectedTraceMsg(msg)}
                selectedTraceId={selectedTraceMsg?.id}
              />
            </div>

            {/* Diagnostic panel & DB managing */}
            <div className="xl:col-span-7 flex flex-col gap-4 min-w-0">
              <div className="bg-white border border-slate-200/80 p-1.5 rounded-xl flex items-center justify-between shrink-0 shadow-xs">
                <div className="flex gap-1">
                  <button
                    onClick={() => setRightPanelTab('nlp')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
                      rightPanelTab === 'nlp' 
                        ? 'bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                    id="btn-tab-nlp"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    NLP Mathematics Lab
                  </button>

                  <button
                    onClick={() => setRightPanelTab('db')}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
                      rightPanelTab === 'db' 
                        ? 'bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                    id="btn-tab-db"
                  >
                    <Database className="w-3.5 h-3.5" />
                    FAQ Database Manager ({activeFaqs.length})
                  </button>
                </div>

                <div className="hidden md:flex items-center gap-1.5 pr-2.5 text-[10px] font-mono text-slate-400">
                  <GitBranch className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Stem Engine: Porter</span>
                </div>
              </div>

              <div className="min-h-0">
                {rightPanelTab === 'nlp' ? (
                  <NLPVisualizer
                    nlpResult={currentNlpResult}
                    messageId={selectedTraceMsg?.id}
                    onAdjustThreshold={handleAdjustThreshold}
                    threshold={threshold}
                  />
                ) : (
                  <FAQManager
                    faqs={activeFaqs}
                    onAddFAQ={handleAddFAQ}
                    onUpdateFAQ={handleUpdateFAQ}
                    onDeleteFAQ={handleDeleteFAQ}
                    onResetToDefaults={handleResetFaqsToDefaults}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
