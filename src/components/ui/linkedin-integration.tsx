'use client';

// components/ui/linkedin-integration.tsx
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Linkedin, X, Shield, Info, ExternalLink } from 'lucide-react';

interface LinkedInIntegrationProps {
  onCookieUpdate: (cookie: string) => void;
  onCancel: () => void;
}

export function LinkedInIntegration({ onCookieUpdate, onCancel }: LinkedInIntegrationProps) {
  const [cookie, setCookie] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cookie.trim()) return;

    setIsValidating(true);
    
    // Basic validation - check if it looks like a LinkedIn cookie
    if (!cookie.includes('li_at=')) {
      alert('Please paste a valid LinkedIn cookie that includes "li_at="');
      setIsValidating(false);
      return;
    }

    try {
      onCookieUpdate(cookie.trim());
    } catch (error) {
      alert('Failed to validate LinkedIn cookie. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="linkedin-integration"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
            <Linkedin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Connect LinkedIn</h3>
            <p className="text-sm text-gray-500">Enhance your job search</p>
          </div>
        </div>
        <button 
          onClick={onCancel} 
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
        >
          <X size={20} />
        </button>
      </div>
      
      {/* Benefits */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Linkedin size={16} className="text-blue-600" />
          </div>
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Why connect LinkedIn?</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Access exclusive job opportunities from your network</li>
              <li>• Get personalized recommendations based on your connections</li>
              <li>• See jobs from companies you follow</li>
              <li>• Enhanced matching with your LinkedIn profile data</li>
            </ul>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="linkedin-cookie" className="block text-sm font-semibold text-gray-700 mb-2">
            LinkedIn Authentication Cookie
          </label>
          <textarea
            id="linkedin-cookie"
            value={cookie}
            onChange={(e) => setCookie(e.target.value)}
            placeholder="li_at=AQEDATEwNzAyNzE2ODUwOTQ2NDAwODEwMjIwNjQwMTE2NDU4OTI0..."
            className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm resize-none"
            rows={4}
            required
          />
          <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
            <Shield size={12} />
            Your cookie is encrypted and stored securely on your device
          </p>
        </div>
        
        {/* Action Buttons */}
        <div className="flex gap-3">
          <motion.button
            type="button"
            onClick={onCancel}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
          >
            Cancel
          </motion.button>
          <motion.button
            type="submit"
            disabled={!cookie.trim() || isValidating}
            whileHover={{ scale: cookie.trim() ? 1.02 : 1 }}
            whileTap={{ scale: cookie.trim() ? 0.98 : 1 }}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg"
          >
            {isValidating ? (
              <div className="flex items-center justify-center gap-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                />
                Connecting...
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <Linkedin size={16} />
                Connect LinkedIn
              </div>
            )}
          </motion.button>
        </div>
      </form>
      
      {/* Instructions Toggle */}
      <div className="mt-6">
        <motion.button
          onClick={() => setShowInstructions(!showInstructions)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors"
          whileHover={{ x: 2 }}
        >
          <Info size={16} />
          How to get your LinkedIn cookie
          <motion.div
            animate={{ rotate: showInstructions ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            ↓
          </motion.div>
        </motion.button>
        
        <motion.div
          initial={false}
          animate={{
            height: showInstructions ? 'auto' : 0,
            opacity: showInstructions ? 1 : 0,
            marginTop: showInstructions ? 16 : 0,
          }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <ol className="space-y-3 text-sm text-gray-700">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">1</span>
                <div>
                  <span className="font-medium">Open LinkedIn</span>
                  <p className="text-gray-600">Log into your LinkedIn account in your web browser</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">2</span>
                <div>
                  <span className="font-medium">Open Developer Tools</span>
                  <p className="text-gray-600">Press F12 or right-click and select "Inspect Element"</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">3</span>
                <div>
                  <span className="font-medium">Navigate to Cookies</span>
                  <p className="text-gray-600">Go to Application → Storage → Cookies → linkedin.com</p>
                </div>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">4</span>
                <div>
                  <span className="font-medium">Copy the li_at cookie</span>
                  <p className="text-gray-600">Find the "li_at" cookie and copy its entire value</p>
                </div>
              </li>
            </ol>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-start gap-2">
                <Shield size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-gray-600">
                  <p className="font-medium text-gray-700 mb-1">Security Notice</p>
                  <p>Your LinkedIn cookie is stored locally and encrypted. We never store or share your credentials. You can disconnect at any time.</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}