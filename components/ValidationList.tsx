'use client';

import React, { useState } from 'react';
import { ValidationItem, ValidationCategory } from '@/lib/validation';

interface ValidationListProps {
  items: ValidationItem[];
}

const typeConfig: Record<string, { 
  gradient: string;
  bgColor: string;
  iconBg: string;
  borderColor: string;
}> = {
  'pass': {
    gradient: 'from-emerald-500 to-teal-500',
    bgColor: 'bg-emerald-500/5 hover:bg-emerald-500/10',
    iconBg: 'bg-emerald-500/20',
    borderColor: 'border-l-emerald-500'
  },
  'warning': {
    gradient: 'from-amber-500 to-orange-500',
    bgColor: 'bg-amber-500/5 hover:bg-amber-500/10',
    iconBg: 'bg-amber-500/20',
    borderColor: 'border-l-amber-500'
  },
  'error': {
    gradient: 'from-red-500 to-rose-500',
    bgColor: 'bg-red-500/5 hover:bg-red-500/10',
    iconBg: 'bg-red-500/20',
    borderColor: 'border-l-red-500'
  },
  'info': {
    gradient: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-500/5 hover:bg-blue-500/10',
    iconBg: 'bg-blue-500/20',
    borderColor: 'border-l-blue-500'
  }
};

const categoryConfig: Record<ValidationCategory, { 
  label: string;
  icon: string;
  gradient: string;
}> = {
  structure: { label: 'Structure', icon: '🏗️', gradient: 'from-blue-500 to-indigo-500' },
  time: { label: 'Time', icon: '⏰', gradient: 'from-purple-500 to-pink-500' },
  claims: { label: 'Claims', icon: '📋', gradient: 'from-amber-500 to-orange-500' },
  security: { label: 'Security', icon: '🔒', gradient: 'from-red-500 to-rose-500' }
};

export function ValidationList({ items }: ValidationListProps) {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [activeCategory, setActiveCategory] = useState<ValidationCategory | 'all'>('all');

  // Group items by category
  const groupedItems = items.reduce((acc, item) => {
    const category = item.category || 'claims';
    if (!acc[category]) acc[category] = [];
    acc[category].push(item);
    return acc;
  }, {} as Record<ValidationCategory, ValidationItem[]>);

  // Get summary counts
  const summary = {
    errors: items.filter(i => i.type === 'error').length,
    warnings: items.filter(i => i.type === 'warning').length,
    passed: items.filter(i => i.type === 'pass').length,
  };

  // Filter items based on active category
  const displayItems = activeCategory === 'all' 
    ? items 
    : items.filter(i => (i.category || 'claims') === activeCategory);

  const toggleExpand = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  return (
    <div className="space-y-6">
      {/* Summary Bar */}
      <div className="flex flex-wrap gap-3 p-4 bg-black/20 rounded-xl">
        <SummaryBadge 
          count={summary.passed} 
          label="Passed" 
          color="emerald" 
          icon="✓"
        />
        <SummaryBadge 
          count={summary.warnings} 
          label="Warnings" 
          color="amber" 
          icon="⚠"
        />
        <SummaryBadge 
          count={summary.errors} 
          label="Errors" 
          color="red" 
          icon="✗"
        />
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        <CategoryTab
          active={activeCategory === 'all'}
          onClick={() => setActiveCategory('all')}
          label="All"
          count={items.length}
          icon="📊"
        />
        {(Object.keys(categoryConfig) as ValidationCategory[]).map(cat => (
          <CategoryTab
            key={cat}
            active={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
            label={categoryConfig[cat].label}
            count={groupedItems[cat]?.length || 0}
            icon={categoryConfig[cat].icon}
          />
        ))}
      </div>

      {/* Validation Items */}
      <div className="space-y-3">
        {displayItems.map((item, index) => {
          const config = typeConfig[item.type];
          const isExpanded = expandedItems.has(index);
          const hasRecommendation = !!item.recommendation;
          
          return (
            <div
              key={index}
              className={`relative rounded-xl overflow-hidden transition-all duration-300 ${config.bgColor} ${hasRecommendation ? 'cursor-pointer' : ''}`}
              onClick={() => hasRecommendation && toggleExpand(index)}
            >
              {/* Left gradient border */}
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${config.gradient}`} />
              
              <div className="p-4 pl-5">
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-lg">{item.icon}</span>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[var(--foreground)]">
                          {item.title}
                        </div>
                        <div className="text-sm text-[var(--text-secondary)] mt-0.5">
                          {item.message}
                        </div>
                      </div>
                      
                      {/* Category badge */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {item.category && (
                          <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-[var(--text-secondary)]">
                            {categoryConfig[item.category as ValidationCategory]?.label || item.category}
                          </span>
                        )}
                        {hasRecommendation && (
                          <span className={`text-xs transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                            ▼
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {/* Recommendation (expandable) */}
                    {hasRecommendation && isExpanded && (
                      <div className="mt-3 pt-3 border-t border-white/10">
                        <div className="flex items-start gap-2">
                          <span className="text-sm">💡</span>
                          <div className="text-sm text-[var(--text-secondary)] italic">
                            {item.recommendation}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {displayItems.length === 0 && (
        <div className="text-center py-8 text-[var(--text-secondary)]">
          No items in this category
        </div>
      )}
    </div>
  );
}

// Summary badge component
function SummaryBadge({ count, label, color, icon }: { 
  count: number; 
  label: string; 
  color: 'emerald' | 'amber' | 'red';
  icon: string;
}) {
  const colors = {
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    red: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${colors[color]}`}>
      <span className="font-bold text-lg">{count}</span>
      <span className="text-sm">{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

// Category tab component
function CategoryTab({ active, onClick, label, count, icon }: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
        active 
          ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white border border-white/20' 
          : 'bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 border border-transparent'
      }`}
    >
      <span>{icon}</span>
      <span>{label}</span>
      <span className={`px-1.5 py-0.5 rounded text-xs ${active ? 'bg-white/20' : 'bg-white/10'}`}>
        {count}
      </span>
    </button>
  );
}
