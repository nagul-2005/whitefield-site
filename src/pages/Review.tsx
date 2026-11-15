import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Clock, Search, ShieldCheck } from 'lucide-react';
import { AIProductContent } from '../types';

export const Review: React.FC = () => {
  const [contentList, setContentList] = useState<AIProductContent[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    document.title = 'AI Content Review Dashboard | Whitefield Trading';
    fetch('/ai_content.json')
      .then(r => r.json())
      .then((data: Record<string, AIProductContent>) => {
        setContentList(Object.values(data));
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load ai_content.json', err);
        setLoading(false);
      });
  }, []);

  const toggleApproval = (sku: string) => {
    setContentList(prev =>
      prev.map(item => {
        if (item.sku === sku) {
          const newStatus = item.status === 'approved' ? 'pending' : 'approved';
          return { ...item, status: newStatus };
        }
        return item;
      })
    );
  };

  const filtered = contentList.filter(item => {
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.sku.toLowerCase().includes(q) ||
        item.product_name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.search_tags.some(t => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const approvedCount = contentList.filter(c => c.status === 'approved').length;
  const pendingCount = contentList.filter(c => c.status === 'pending').length;

  if (loading) {
    return (
      <div className="max-w-site mx-auto px-4 py-20 text-center text-[#5C7065]">
        Loading AI review dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-site mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5EBE7]">
        <div>
          <span className="text-[12px] uppercase font-bold tracking-[0.2em] text-[#9C6B1B] block mb-2">
            AI Engineering Intern Component · Human-in-the-Loop
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#0B1D14] mb-2">
            AI Content Review Dashboard
          </h1>
          <p className="text-sm text-[#5C7065] max-w-2xl leading-relaxed">
            Verify, inspect, and approve AI-generated SEO titles, commercial descriptions, key features, and tags before publishing.
          </p>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 shrink-0">
          <span className="px-4 py-2 rounded-full bg-[#E8F4EC] text-[#033D21] font-bold text-xs flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {approvedCount} Approved
          </span>
          <span className="px-4 py-2 rounded-full bg-[#F5EDE0] text-[#5E3D0A] font-bold text-xs flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {pendingCount} Pending
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E5EBE7] p-4 sm:p-5 rounded-[20px] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search SKU, name, or tags..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-[#F9FBF9] border border-[#D8E1DA] rounded-xl text-[#0B1D14] focus:bg-white"
          />
          <Search className="w-4 h-4 text-[#718078] absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {['all', 'approved', 'pending'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filterStatus === st
                  ? 'bg-[#033D21] text-white shadow-xs'
                  : 'bg-[#F9FBF9] text-[#5C7065] border border-[#E5EBE7] hover:border-[#033D21]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Items List */}
      <div className="flex flex-col gap-5">
        {filtered.map(item => (
          <div
            key={item.sku}
            className="bg-white border border-[#E5EBE7] rounded-[20px] p-5 sm:p-6 shadow-xs flex flex-col gap-4"
          >
            {/* Top row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E5EBE7]">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#F0F4F1] text-[#033D21]">
                  {item.sku}
                </span>
                <span className="text-sm font-semibold text-[#0B1D14]">
                  {item.product_name}
                </span>
                <span className="text-xs uppercase text-[#718078] font-medium hidden md:inline">
                  {item.brand} · {item.category}
                </span>
              </div>

              {/* Status & Action */}
              <div className="flex items-center gap-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${
                    item.status === 'approved'
                      ? 'bg-[#E8F4EC] text-[#033D21]'
                      : 'bg-[#F5EDE0] text-[#5E3D0A]'
                  }`}
                >
                  {item.status === 'approved' ? (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  {item.status.toUpperCase()}
                </span>

                <button
                  onClick={() => toggleApproval(item.sku)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    item.status === 'approved'
                      ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                      : 'bg-[#033D21] text-white hover:bg-[#07532D]'
                  }`}
                >
                  {item.status === 'approved' ? 'Mark Pending' : 'Approve'}
                </button>
              </div>
            </div>

            {/* Generated Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs sm:text-sm">
              <div className="lg:col-span-6 flex flex-col gap-2">
                <div>
                  <span className="font-bold text-[#718078] block text-[11px] uppercase tracking-wider mb-0.5">
                    SEO Title ({item.seo_title.length}/60):
                  </span>
                  <span className="font-medium text-[#0B1D14] bg-[#F9FBF9] p-2 rounded-lg block border border-[#E5EBE7]">
                    {item.seo_title}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-[#718078] block text-[11px] uppercase tracking-wider mb-0.5">
                    Meta Description ({item.meta_description.length}/155):
                  </span>
                  <p className="text-[#5C7065] bg-[#F9FBF9] p-2.5 rounded-lg border border-[#E5EBE7] leading-relaxed">
                    {item.meta_description}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-2">
                <div>
                  <span className="font-bold text-[#718078] block text-[11px] uppercase tracking-wider mb-0.5">
                    Extracted &amp; Verified Features:
                  </span>
                  <ul className="list-disc list-inside bg-[#F9FBF9] p-2.5 rounded-lg border border-[#E5EBE7] text-[#0B1D14] space-y-1">
                    {item.features.map((feat, fidx) => (
                      <li key={fidx} className="truncate">{feat}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-bold text-[#718078] block text-[11px] uppercase tracking-wider mb-0.5">
                    Search Tags:
                  </span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.search_tags.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-[#E8F4EC] text-[#033D21] rounded-full text-xs">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
