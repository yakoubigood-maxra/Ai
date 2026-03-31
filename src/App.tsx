/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { searchWeb } from './services/geminiService';
import { Search, Loader2, ExternalLink, Copy, Check, X, ThumbsUp, ThumbsDown, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

const SOURCES_PER_PAGE = 5;

export default function App() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{ text: string; sources: any[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState<{ query: string; rating: 'up' | 'down' }[]>([]);
  const [currentRating, setCurrentRating] = useState<'up' | 'down' | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    setCurrentRating(null);
    setCurrentPage(1);
    try {
      const data = await searchWeb(query, feedbackHistory);
      setResult(data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = (rating: 'up' | 'down') => {
    setFeedbackHistory(prev => [...prev, { query, rating }]);
    setCurrentRating(rating);
  };

  const copyToClipboard = () => {
    if (result?.text) {
      navigator.clipboard.writeText(result.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const totalPages = result ? Math.ceil(result.sources.length / SOURCES_PER_PAGE) : 0;
  const paginatedSources = result 
    ? result.sources.slice((currentPage - 1) * SOURCES_PER_PAGE, currentPage * SOURCES_PER_PAGE)
    : [];

  const getDomain = (uri: string) => {
    try {
      return new URL(uri).hostname;
    } catch (e) {
      return uri;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-blue-600" />
            <h1 className="text-xl font-bold">AI Search</h1>
          </div>
        </div>
      </header>
      
      <main className="max-w-3xl mx-auto p-4 md:p-8">
        <div className="relative flex gap-2 mb-12">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اسأل أي شيء..."
            className="flex-1 p-4 pl-12 rounded-2xl border border-gray-200 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Search className="absolute left-4 top-4 text-gray-400" size={20} />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-24 top-4 text-gray-400 hover:text-gray-600">
              <X size={20} />
            </button>
          )}
          <button
            onClick={handleSearch}
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-4 rounded-2xl font-semibold hover:bg-blue-700 transition flex items-center gap-2 shadow-md hover:shadow-lg"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'بحث'}
          </button>
        </div>

        {!result && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 text-gray-500"
          >
            <Sparkles size={48} className="mx-auto mb-4 text-blue-300" />
            <p className="text-lg">ابدأ البحث للحصول على إجابات مدعومة بالذكاء الاصطناعي.</p>
          </motion.div>
        )}

        {loading && (
          <div className="text-center py-20 text-gray-500">
            <Loader2 size={48} className="mx-auto mb-4 animate-spin text-blue-500" />
            <p>جاري البحث وتحليل النتائج...</p>
          </div>
        )}

        {result && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">النتيجة</h2>
                <div className="flex gap-2">
                  <button 
                    onClick={copyToClipboard}
                    className="text-gray-400 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition"
                    title="نسخ النص"
                  >
                    {copied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
                  </button>
                  <button 
                    onClick={() => handleFeedback('up')}
                    className={`p-2 rounded-lg transition ${currentRating === 'up' ? 'text-green-600 bg-green-50' : 'text-gray-400 hover:text-green-600 hover:bg-green-50'}`}
                    title="إعجاب"
                  >
                    <ThumbsUp size={20} />
                  </button>
                  <button 
                    onClick={() => handleFeedback('down')}
                    className={`p-2 rounded-lg transition ${currentRating === 'down' ? 'text-red-600 bg-red-50' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'}`}
                    title="عدم إعجاب"
                  >
                    <ThumbsDown size={20} />
                  </button>
                </div>
              </div>
              <div className="prose prose-blue max-w-none text-gray-700 leading-relaxed">
                <ReactMarkdown>{result.text}</ReactMarkdown>
              </div>
            </div>

            {result.sources.length > 0 && (
              <div className="bg-gray-100 p-8 rounded-3xl shadow-inner border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">المصادر</h2>
                <div className="grid gap-4">
                  {paginatedSources.map((source, index) => {
                    const domain = getDomain(source.uri);
                    return (
                      <a
                        key={index}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-5 bg-white rounded-2xl hover:bg-blue-50 transition border border-gray-200 hover:border-blue-300 shadow-sm"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img 
                            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} 
                            alt="" 
                            className="w-5 h-5 flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-medium text-gray-900 truncate">{source.title}</span>
                            <span className="text-xs text-gray-500 truncate">{domain}</span>
                          </div>
                        </div>
                        <ExternalLink size={18} className="text-blue-400 flex-shrink-0" />
                      </a>
                    );
                  })}
                </div>
                
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-full bg-white border border-gray-300 disabled:opacity-50 hover:bg-gray-50"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <span className="text-sm font-medium text-gray-600">
                      صفحة {currentPage} من {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-full bg-white border border-gray-300 disabled:opacity-50 hover:bg-gray-50"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
