'use client';

import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  Copy, 
  Trash2, 
  Check, 
  Bot, 
  User,
  MoreHorizontal
} from 'lucide-react';

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'agent';
  agentName?: string;
  agentAvatar?: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
}

interface MessageBubbleProps {
  message: Message;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export default function MessageBubble({ message, onDelete, showActions = true }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const isUser = message.role === 'user';

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
    setShowMenu(false);
  };

  const handleDelete = () => {
    onDelete?.(message.id);
    setShowMenu(false);
  };

  return (
    <div
      className={`flex gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <User size={18} className="text-white" />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center border border-slate-600">
            {message.agentAvatar ? (
              <img 
                src={message.agentAvatar} 
                alt={message.agentName || 'Agent'} 
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <Bot size={18} className="text-cyan-400" />
            )}
          </div>
        )}
      </div>

      {/* Message Content */}
      <div className={`flex-1 max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {/* Sender Name & Time */}
        <div className={`flex items-center gap-2 mb-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-sm font-medium text-slate-300">
            {isUser ? 'You' : message.agentName || 'Agent'}
          </span>
          <span className="text-xs text-slate-500">
            {format(message.timestamp, 'h:mm a')}
          </span>
          {message.status === 'sending' && (
            <span className="text-xs text-cyan-400 animate-pulse">Sending...</span>
          )}
          {message.status === 'error' && (
            <span className="text-xs text-red-400">Failed</span>
          )}
        </div>

        {/* Message Bubble */}
        <div
          className={`relative px-4 py-3 rounded-2xl max-w-full ${
            isUser
              ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/30 rounded-br-md'
              : 'bg-slate-800/80 border border-slate-700/50 rounded-bl-md'
          }`}
        >
          <p className="text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
            {message.content}
          </p>

          {/* Actions Menu */}
          {showActions && (
            <div
              ref={menuRef}
              className={`absolute ${isUser ? 'left-0 -translate-x-full' : 'right-0 translate-x-full'} top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity`}
            >
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-700/50 transition-colors"
              >
                <MoreHorizontal size={16} />
              </button>

              {showMenu && (
                <div className="absolute top-full mt-1 right-0 bg-slate-800 border border-slate-700 rounded-lg shadow-xl py-1 min-w-[120px] z-10">
                  <button
                    onClick={handleCopy}
                    className="w-full px-3 py-2 flex items-center gap-2 text-sm text-slate-300 hover:bg-slate-700/50 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-green-400" />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  {onDelete && (
                    <button
                      onClick={handleDelete}
                      className="w-full px-3 py-2 flex items-center gap-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
