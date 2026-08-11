import React, { useState } from 'react';
import { ViewMode, NavigationOptions, Article } from '../types';
import { ARTICLES } from '../data/mockData';
import { 
  BookOpen, Clock, ArrowRight, ArrowLeft, Search, CheckCircle2, 
  Share2, ArrowUpRight, Copy, Check 
} from 'lucide-react';

interface JournalPageProps {
  onNavigate: (view: ViewMode, options?: NavigationOptions) => void;
  selectedArticleId?: string | null;
}

export const JournalPage: React.FC<JournalPageProps> = ({ onNavigate, selectedArticleId }) => {
  const [activeArticle, setActiveArticle] = useState<Article | null>(
    selectedArticleId ? ARTICLES.find(a => a.id === selectedArticleId) || null : null
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const categories = ['All', 'Operations', 'Growth Mechanics', 'Commercial Models', 'Unit Economics'];

  const filteredArticles = ARTICLES.filter((art) => {
    const matchCategory = selectedCategory === 'All' || art.category === selectedCategory;
    const matchSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        art.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const handleCopyFramework = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (activeArticle) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 font-sans text-[#1A1A1A]">
        {/* Back button */}
        <button
          onClick={() => setActiveArticle(null)}
          className="px-4 py-2 bg-white hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] text-xs font-mono uppercase tracking-wider font-bold border border-[#1A1A1A]/20 transition-colors inline-flex items-center gap-2"
        >
          <ArrowLeft size={14} />
          Back to Playbooks
        </button>

        {/* Article Header */}
        <div className="space-y-4 border-b border-[#1A1A1A]/10 pb-8">
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="px-2.5 py-1 bg-[#1A1A1A] text-white font-bold uppercase tracking-wider text-[10px]">
              {activeArticle.category}
            </span>
            <span className="text-[#1A1A1A]/60 font-bold">{activeArticle.readTime}</span>
            <span className="text-[#1A1A1A]/20">|</span>
            <span className="text-[#1A1A1A]/60 font-bold">{activeArticle.publishedDate}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight leading-tight">
            {activeArticle.title}
          </h1>

          <p className="text-base text-[#1A1A1A]/80 leading-relaxed font-medium">
            {activeArticle.excerpt}
          </p>
        </div>

        {/* Key Takeaways Box */}
        <div className="bg-[#F7F6F2] border-l-4 border-[#A67C52] p-6 border-t border-b border-r border-[#1A1A1A]/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-[#A67C52] uppercase font-bold tracking-widest">
              OPERATIONAL TAKEAWAYS
            </span>
            <button
              onClick={() => handleCopyFramework(activeArticle.keyTakeaways.join('\n'))}
              className="text-[11px] font-mono text-[#1A1A1A]/60 hover:text-[#1A1A1A] font-bold inline-flex items-center gap-1"
            >
              {copied ? <Check size={12} className="text-emerald-700" /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy Takeaways'}</span>
            </button>
          </div>
          <ul className="space-y-2 text-xs text-[#1A1A1A]/80 font-medium">
            {activeArticle.keyTakeaways.map((t, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 size={14} className="text-[#A67C52] shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Article Body */}
        <div className="space-y-6 text-sm text-[#1A1A1A]/80 leading-relaxed pt-4 font-normal">
          {activeArticle.content.map((p, idx) => (
            <p key={idx} className="text-base leading-relaxed">
              {p}
            </p>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-8 space-y-4 pt-6 mt-12">
          <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight">
            Need this framework executed in your business?
          </h3>
          <p className="text-xs text-[#1A1A1A]/70">
            Growth Hive installs operational systems, marketing infrastructure, and sales pipelines directly into your business.
          </p>
          <button
            onClick={() => onNavigate('apply', {
              serviceName: `${activeArticle.title} Playbook Execution`
            })}
            className="px-8 py-4 bg-[#1A1A1A] hover:bg-[#A67C52] text-white text-xs font-mono font-bold uppercase tracking-[0.2em] inline-flex items-center gap-2 shadow-md"
          >
            <span>Submit Partner Application</span>
            <ArrowUpRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-24 font-sans text-[#1A1A1A]">
      {/* Header */}
      <section className="bg-[#F7F6F2] border-b border-[#1A1A1A]/10 pt-12 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-white border border-[#1A1A1A]/10 text-[10px] font-mono tracking-[0.25em] font-bold text-[#A67C52] uppercase">
            <span>THE JOURNAL</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-heading font-black text-[#1A1A1A] uppercase tracking-tighter leading-none">
            Operational Playbooks. <br />
            <span className="text-[#A67C52]">Unvarnished Business Mechanics.</span>
          </h1>

          <p className="text-base sm:text-xl text-[#1A1A1A]/80 max-w-3xl leading-relaxed font-medium">
            No fluff. No generic marketing trends. Practical teardowns on unit economics, sales SLAs, and sweat equity structuring for South African SMEs.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#F7F6F2] border border-[#1A1A1A]/10 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Category Filter */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#1A1A1A] text-white'
                    : 'bg-white text-[#1A1A1A]/70 hover:text-[#1A1A1A] border border-[#1A1A1A]/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <input
              type="text"
              placeholder="Search playbooks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#1A1A1A]/20 focus:border-[#1A1A1A] px-3.5 py-2 text-xs text-[#1A1A1A] pl-9 focus:outline-none font-medium"
            />
            <Search size={14} className="absolute left-3 top-2.5 text-[#1A1A1A]/40" />
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="bg-[#F7F6F2] border border-[#1A1A1A]/10 hover:border-[#1A1A1A]/40 p-6 space-y-4 cursor-pointer transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-[#A67C52] font-bold uppercase tracking-wider">{article.category}</span>
                  <span className="text-[#1A1A1A]/50 font-bold">{article.readTime}</span>
                </div>

                <h3 className="text-xl font-heading font-black text-[#1A1A1A] uppercase tracking-tight hover:text-[#A67C52] transition-colors leading-snug">
                  {article.title}
                </h3>

                <p className="text-xs text-[#1A1A1A]/70 leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1A1A1A]/10 flex items-center justify-between text-xs font-mono font-bold text-[#1A1A1A] uppercase tracking-wider">
                <span>Read Playbook</span>
                <ArrowRight size={14} className="text-[#A67C52]" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
