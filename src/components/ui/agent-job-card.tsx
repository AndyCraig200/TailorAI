'use client';

// components/ui/agent-job-card.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Job } from '@/types/agent';
import { MapPin, DollarSign, Building2, Calendar, Bookmark, ExternalLink, Sparkles } from 'lucide-react';

interface AgentJobCardProps {
  job: Job;
  onSave: () => void;
  onApply: () => void;
  className?: string;
}

export function AgentJobCard({ job, onSave, onApply, className }: AgentJobCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'linkedin':
        return { icon: '💼', name: 'LinkedIn', color: 'bg-blue-600' };
      case 'indeed':
        return { icon: '🔍', name: 'Indeed', color: 'bg-blue-500' };
      case 'tailorai':
        return { icon: '🎯', name: 'TailorAI', color: 'bg-purple-600' };
      default:
        return { icon: '📋', name: source, color: 'bg-gray-600' };
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return {
      bg: 'bg-gradient-to-r from-green-500 to-emerald-600',
      text: 'text-white',
      border: 'border-green-200'
    };
    if (score >= 60) return {
      bg: 'bg-gradient-to-r from-yellow-500 to-orange-500',
      text: 'text-white',
      border: 'border-yellow-200'
    };
    return {
      bg: 'bg-gradient-to-r from-red-500 to-pink-600',
      text: 'text-white',
      border: 'border-red-200'
    };
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  };

  const handleApply = async () => {
    setIsApplying(true);
    try {
      await onApply();
    } finally {
      setIsApplying(false);
    }
  };

  const sourceInfo = getSourceIcon(job.source);
  const matchStyle = getMatchColor(job.match_score);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`job-card bg-white rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300 ${
        isHovered ? 'shadow-xl border-blue-300' : 'shadow-md'
      } ${className}`}
    >
      {/* Header with gradient overlay */}
      <div className="relative p-6 pb-4">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 pr-4">
            <motion.h3 
              className="font-bold text-lg text-gray-900 line-clamp-2 mb-2"
              animate={{ scale: isHovered ? 1.02 : 1 }}
              transition={{ duration: 0.2 }}
            >
              {job.title}
            </motion.h3>
            
            <div className="flex items-center gap-2 mb-2">
              <Building2 size={16} className="text-gray-500" />
              <p className="text-gray-700 font-semibold">{job.company}</p>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MapPin size={14} />
              <span>{job.location}</span>
              {job.posted_date && (
                <>
                  <span className="mx-1">•</span>
                  <Calendar size={14} />
                  <span>{new Date(job.posted_date).toLocaleDateString()}</span>
                </>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            {/* Match Score */}
            <motion.div
              className={`px-3 py-1.5 rounded-full text-xs font-bold ${matchStyle.bg} ${matchStyle.text} shadow-lg`}
              whileHover={{ scale: 1.05 }}
            >
              <div className="flex items-center gap-1">
                <Sparkles size={12} />
                {job.match_score}% match
              </div>
            </motion.div>
            
            {/* Source Badge */}
            <div className={`px-2 py-1 rounded-lg text-xs text-white ${sourceInfo.color} flex items-center gap-1`}>
              <span>{sourceInfo.icon}</span>
              <span>{sourceInfo.name}</span>
            </div>
          </div>
        </div>

        {/* Job Type & Salary */}
        <div className="flex items-center gap-4 mb-4">
          {job.job_type && (
            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
              {job.job_type}
            </span>
          )}
          {job.salary_range && (
            <div className="flex items-center gap-1 text-green-600 font-semibold text-sm">
              <DollarSign size={16} />
              <span>{job.salary_range}</span>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="px-6 pb-4">
        <p className="text-sm text-gray-700 line-clamp-3 leading-relaxed">
          {job.description}
        </p>
      </div>

      {/* Match Reasons */}
      {job.reasons && job.reasons.length > 0 && (
        <motion.div 
          className="px-6 pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <p className="text-xs font-semibold text-gray-600 mb-2">Why this matches you:</p>
          <div className="flex flex-wrap gap-2">
            {job.reasons.slice(0, 3).map((reason, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="text-xs bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200"
              >
                {reason}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <div className="px-6 pb-6">
        <div className="flex gap-3">
          <motion.button
            onClick={handleSave}
            disabled={isSaving}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium disabled:opacity-50"
          >
            <Bookmark size={16} />
            {isSaving ? 'Saving...' : 'Save'}
          </motion.button>
          
          <motion.button
            onClick={handleApply}
            disabled={isApplying}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 font-medium shadow-lg disabled:opacity-50"
          >
            <Sparkles size={16} />
            {isApplying ? 'Applying...' : 'Apply Now'}
          </motion.button>
        </div>

        {/* View Details Link */}
        {job.url && (
          <motion.a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.02 }}
            className="flex items-center justify-center gap-1 mt-3 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <ExternalLink size={14} />
            View on {sourceInfo.name}
          </motion.a>
        )}
      </div>

      {/* Hover overlay effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}