import React, { useState } from 'react';
import { FAQItem } from '../types';
import { Plus, Edit2, Trash2, Search, RotateCcw, Check, X, BookOpen, Tag } from 'lucide-react';

interface FAQManagerProps {
  faqs: FAQItem[];
  onAddFAQ: (newFaq: Omit<FAQItem, 'id'>) => void;
  onUpdateFAQ: (updatedFaq: FAQItem) => void;
  onDeleteFAQ: (id: string) => void;
  onResetToDefaults: () => void;
}

export default function FAQManager({
  faqs,
  onAddFAQ,
  onUpdateFAQ,
  onDeleteFAQ,
  onResetToDefaults,
}: FAQManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states for new FAQ
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newCategory, setNewCategory] = useState('General');

  // Form states for editing FAQ
  const [editQuestion, setEditQuestion] = useState('');
  const [editAnswer, setEditAnswer] = useState('');
  const [editCategory, setEditCategory] = useState('');

  // Extract unique categories for filter options
  const existingCategories = Array.from(new Set(faqs.map(item => item.category)));

  // Filtered FAQs
  const filteredFaqs = faqs.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.question.toLowerCase().includes(query) ||
      item.answer.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  const handleStartAdd = () => {
    setIsAdding(true);
    setNewQuestion('');
    setNewAnswer('');
    setNewCategory('General');
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    onAddFAQ({
      question: newQuestion.trim(),
      answer: newAnswer.trim(),
      category: newCategory.trim() || 'General'
    });
    setIsAdding(false);
  };

  const handleStartEdit = (faq: FAQItem) => {
    setEditingId(faq.id);
    setEditQuestion(faq.question);
    setEditAnswer(faq.answer);
    setEditCategory(faq.category);
  };

  const handleSaveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editQuestion.trim() || !editAnswer.trim()) return;
    onUpdateFAQ({
      id,
      question: editQuestion.trim(),
      answer: editAnswer.trim(),
      category: editCategory.trim() || 'General'
    });
    setEditingId(null);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden" id="faq-manager-card">
      {/* Header section */}
      <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            FAQ Database Manager
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Create, update, and search the custom FAQ knowledge base stored in your chatbot corpus.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleStartAdd}
            disabled={isAdding}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-add-faq"
          >
            <Plus className="w-4 h-4" />
            Create Entry
          </button>
          
          <button
            onClick={onResetToDefaults}
            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-200"
            id="btn-reset-faqs"
            title="Reset to workspace original defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        </div>
      </div>

      {/* Inside search section */}
      <div className="p-4 bg-slate-50/50 border-b border-slate-100">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search questions, answers, or categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-800"
            id="faq-search-input"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 text-xs"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Adding Form Overlay */}
      {isAdding && (
        <form onSubmit={handleSaveNew} className="p-4 border-b border-indigo-100 bg-indigo-50/20 animate-fade-in">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-700">New FAQ Entry</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Question</label>
              <input
                type="text"
                required
                placeholder="e.g., How do I renew my license key?"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Answer Content</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Provide the direct answer with clean punctuation..."
                  value={newAnswer}
                  onChange={(e) => setNewAnswer(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800 resize-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Security, Billing"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 text-slate-800"
                  list="category-suggestions"
                />
                <datalist id="category-suggestions">
                  {existingCategories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1 hover:bg-slate-100 text-slate-600 rounded-md text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium cursor-pointer flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Add to Corpus
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Table & List representation of the database */}
      <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto" id="faq-list-container">
        {filteredFaqs.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-xs">No FAQ entries match your active filter.</p>
          </div>
        ) : (
          filteredFaqs.map((faq) => (
            <div key={faq.id} className="p-4 hover:bg-slate-50/50 transition-colors" id={`faq-row-${faq.id}`}>
              {editingId === faq.id ? (
                /* Edit State Form inline */
                <form onSubmit={(e) => handleSaveEdit(e, faq.id)} className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase">Editing Record: {faq.id}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        className="p-1 text-green-600 hover:bg-green-50 rounded cursor-pointer"
                        title="Save updates"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1 text-slate-400 hover:bg-slate-100 rounded cursor-pointer"
                        title="Discard updates"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <input
                      type="text"
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 font-semibold text-slate-800"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="md:col-span-2">
                      <textarea
                        rows={2}
                        value={editAnswer}
                        onChange={(e) => setEditAnswer(e.target.value)}
                        className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 text-slate-700 resize-none"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={editCategory}
                        placeholder="Category"
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 text-slate-700"
                        list="edit-category-suggestions"
                      />
                      <datalist id="edit-category-suggestions">
                        {existingCategories.map(cat => (
                          <option key={cat} value={cat} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </form>
              ) : (
                /* Regular View State */
                <div className="flex gap-3 justify-between items-start">
                  <div className="space-y-1.5 flex-1 pr-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                        <Tag className="w-2.5 h-2.5" />
                        {faq.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {faq.id}</span>
                    </div>
                    
                    <h4 className="text-xs font-semibold text-slate-800">{faq.question}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{faq.answer}</p>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-60 hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleStartEdit(faq)}
                      className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-indigo-600 rounded-md cursor-pointer transition-colors"
                      title="Edit this question"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteFAQ(faq.id)}
                      className="p-1.5 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-md cursor-pointer transition-colors"
                      title="Remove from database"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Database footer metrics */}
      <div className="p-3 bg-slate-50 border-t border-slate-100 px-5 flex justify-between items-center text-[10px] text-slate-400 font-mono">
        <span>Total Records inside Local Corpus: {faqs.length}</span>
        <span>Storage Engine: LocalStorage Active</span>
      </div>
    </div>
  );
}
