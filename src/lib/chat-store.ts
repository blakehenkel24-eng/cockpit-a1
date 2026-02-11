import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Message {
  id: string
  role: 'user' | 'agent'
  content: string
  timestamp: string
  sessionKey: string
}

interface ChatState {
  messages: Message[]
  activeSession: string | null
  addMessage: (message: Omit<Message, 'id'>) => void
  setActiveSession: (sessionKey: string | null) => void
  clearMessages: (sessionKey?: string) => void
  getMessagesForSession: (sessionKey: string) => Message[]
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      activeSession: null,

      addMessage: (message) => {
        const newMessage: Message = {
          ...message,
          id: crypto.randomUUID(),
        }
        set((state) => ({
          messages: [...state.messages, newMessage],
        }))
      },

      setActiveSession: (sessionKey) => {
        set({ activeSession: sessionKey })
      },

      clearMessages: (sessionKey) => {
        if (sessionKey) {
          set((state) => ({
            messages: state.messages.filter((m) => m.sessionKey !== sessionKey),
          }))
        } else {
          set({ messages: [] })
        }
      },

      getMessagesForSession: (sessionKey) => {
        return get().messages.filter((m) => m.sessionKey === sessionKey)
      },
    }),
    {
      name: 'cockpit-chat-storage',
    }
  )
)
