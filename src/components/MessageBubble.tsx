import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import { Bot, User, Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface MessageBubbleProps {
  content: string
  role: 'user' | 'agent'
  timestamp: string
  onDelete?: () => void
}

export function MessageBubble({ content, role, timestamp, onDelete }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const isUser = role === 'user'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center shrink-0',
          isUser
            ? 'bg-cockpit-accent text-cockpit-bg'
            : 'bg-gradient-to-br from-blue-500 to-purple-600'
        )}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Message */}
      <div className={cn('flex flex-col max-w-[70%]', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'relative group px-4 py-2.5 rounded-2xl',
            isUser
              ? 'bg-cockpit-accent text-cockpit-bg rounded-br-md'
              : 'bg-cockpit-card border border-cockpit-border rounded-bl-md'
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>

          {/* Actions */}
          <button
            onClick={handleCopy}
            className={cn(
              'absolute -top-2 opacity-0 group-hover:opacity-100 transition-opacity',
              isUser ? '-left-8' : '-right-8',
              'p-1.5 rounded-lg bg-cockpit-card border border-cockpit-border text-cockpit-text-muted hover:text-cockpit-text'
            )}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Timestamp */}
        <span className="text-xs text-cockpit-text-muted mt-1 px-1">
          {formatDistanceToNow(new Date(timestamp), { addSuffix: true })}
        </span>
      </div>
    </div>
  )
}
