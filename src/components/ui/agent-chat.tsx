'use client';

// components/ui/agent-chat.tsx
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAgent } from '@/lib/hooks/useAgent';
import { AgentJobCard } from './agent-job-card';
import { MessageBubble } from './message-bubble';
import { LinkedInIntegration } from './linkedin-integration';
import { Send, Linkedin, X, AlertCircle, Sparkles, MessageCircle } from 'lucide-react';
import type { JobAction } from '@/types/agent';

interface AgentChatProps {
  userId: string;
  className?: string;
}

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    className="flex items-start gap-3 mb-4"
  >
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center">
      <MessageCircle size={16} />
    </div>
    <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
      <div className="flex space-x-1">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0 }}
          className="w-2 h-2 bg-gray-400 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
          className="w-2 h-2 bg-gray-400 rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
          className="w-2 h-2 bg-gray-400 rounded-full"
        />
      </div>
    </div>
  </motion.div>
);

export function AgentChat({ userId, className }: AgentChatProps) {
  const [input, setInput] = useState('');
  const [linkedinCookie, setLinkedinCookie] = useState<string>();
  const [showLinkedInSetup, setShowLinkedInSetup] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const {
    messages,
    jobs,
    isLoading,
    error,
    sendMessage,
    saveJob,
    applyToJob,
    clearError,
  } = useAgent({ userId, linkedinCookie });

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      // Small delay to allow animations to start
      setTimeout(() => {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [messages, isLoading]);

  // Load LinkedIn cookie from localStorage on mount
  useEffect(() => {
    const savedCookie = localStorage.getItem(`linkedin_cookie_${userId}`);
    if (savedCookie) {
      setLinkedinCookie(savedCookie);
    }
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const messageText = input;
    setInput('');
    
    await sendMessage(messageText);
    
    // Focus back to input
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleLinkedInCookie = (cookie: string) => {
    setLinkedinCookie(cookie);
    setShowLinkedInSetup(false);
    localStorage.setItem(`linkedin_cookie_${userId}`, cookie);
  };

  const handleActionClick = (action: JobAction) => {
    // Handle different action types
    switch (action.type) {
      case 'refine_search':
        setInput(action.label);
        inputRef.current?.focus();
        break;
      case 'get_details':
        // Could open a modal or send a message to get more details
        sendMessage(`Tell me more about job ${action.job_id}`);
        break;
      default:
        console.log('Action clicked:', action);
    }
  };

  const suggestedQueries = [
    "Find remote software engineer positions",
    "Help me tailor my resume for data science roles",
    "What are the best companies for frontend developers?",
    "Show me high-paying tech jobs in San Francisco"
  ];

  return (
    <div className={`agent-chat-container bg-gradient-to-br from-slate-50 to-blue-50 flex flex-col ${className}`}>
      {/* Header */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="chat-header p-6 bg-white/80 backdrop-blur-sm border-b border-gray-200/50"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                TailorAI Assistant
              </h2>
              <p className="text-sm text-gray-500">Your intelligent job search companion</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {linkedinCookie ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium"
              >
                <Linkedin size={16} />
                LinkedIn Connected
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowLinkedInSetup(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                <Linkedin size={16} />
                Connect LinkedIn
              </motion.button>
            )}
          </div>
        </div>
      </motion.div>

      {/* LinkedIn Setup Modal */}
      <AnimatePresence>
        {showLinkedInSetup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl"
            >
              <LinkedInIntegration
                onCookieUpdate={handleLinkedInCookie}
                onCancel={() => setShowLinkedInSetup(false)}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="error-banner p-4 bg-red-50 border-l-4 border-red-400 text-red-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} />
                <span className="font-medium">{error}</span>
              </div>
              <button 
                onClick={clearError} 
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div 
        ref={messagesContainerRef}
        className="chat-messages flex-1 overflow-y-auto p-6 space-y-1 max-h-full"
      >
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="w-16 h-16 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Welcome to your AI job search assistant!
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              I can help you find jobs, improve your applications, and provide career guidance. 
              What would you like to explore today?
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto">
              {suggestedQueries.map((query, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setInput(query);
                    inputRef.current?.focus();
                  }}
                  className="p-4 text-left bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200"
                >
                  <span className="text-sm font-medium text-gray-700">{query}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {messages.map(message => (
          <div key={message.id}>
            <MessageBubble message={message} onActionClick={handleActionClick} />
            {message.jobs && message.jobs.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="jobs-grid mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              >
                {message.jobs.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <AgentJobCard
                      job={job}
                      onSave={() => saveJob(job)}
                      onApply={() => applyToJob(job)}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        ))}

        <AnimatePresence>
          {isLoading && <TypingIndicator />}
        </AnimatePresence>
      </div>

      {/* Input Form */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="chat-input p-6 bg-white/80 backdrop-blur-sm border-t border-gray-200/50"
      >
        <form onSubmit={handleSubmit} className="relative">
          <div className="relative flex items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me about jobs, applications, or career advice..."
              className="w-full px-6 py-4 pr-16 bg-white border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm text-gray-900 placeholder-gray-500"
              disabled={isLoading}
            />
            <motion.button
              type="submit"
              disabled={!input.trim() || isLoading}
              whileHover={{ scale: input.trim() ? 1.05 : 1 }}
              whileTap={{ scale: input.trim() ? 0.95 : 1 }}
              className="absolute right-2 p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 shadow-lg"
            >
              <Send size={18} />
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}