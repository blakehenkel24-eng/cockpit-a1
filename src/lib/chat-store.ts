import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'agent';
  agentName?: string;
  agentAvatar?: string;
  timestamp: string;
  status?: 'sending' | 'sent' | 'error';
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  agentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Agent {
  id: string;
  name: string;
  avatar?: string;
  description?: string;
  status: 'online' | 'offline' | 'busy';
}

interface ChatState {
  // Conversations
  conversations: Conversation[];
  activeConversationId: string | null;
  
  // Agents
  availableAgents: Agent[];
  selectedAgentId: string | null;
  
  // UI State
  isTyping: boolean;
  isSidebarOpen: boolean;
  
  // Actions
  createConversation: (agentId?: string) => string;
  setActiveConversation: (id: string | null) => void;
  addMessage: (conversationId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  deleteConversation: (id: string) => void;
  setSelectedAgent: (agentId: string | null) => void;
  setAvailableAgents: (agents: Agent[]) => void;
  setIsTyping: (isTyping: boolean) => void;
  setIsSidebarOpen: (isOpen: boolean) => void;
  clearAllConversations: () => void;
  
  // Getters
  getActiveConversation: () => Conversation | undefined;
  getSelectedAgent: () => Agent | undefined;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // Initial state
      conversations: [],
      activeConversationId: null,
      availableAgents: [
        { id: 'hank', name: 'Hank', description: 'Main assistant', status: 'online' },
        { id: 'coder', name: 'Code Expert', description: 'Programming specialist', status: 'online' },
        { id: 'researcher', name: 'Researcher', description: 'Deep research agent', status: 'offline' },
      ],
      selectedAgentId: 'hank',
      isTyping: false,
      isSidebarOpen: true,

      // Actions
      createConversation: (agentId) => {
        const id = generateId();
        const agent = get().availableAgents.find(a => a.id === agentId);
        
        const newConversation: Conversation = {
          id,
          title: `Chat with ${agent?.name || 'Agent'}`,
          messages: [],
          agentId: agentId || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          activeConversationId: id,
        }));

        return id;
      },

      setActiveConversation: (id) => {
        set({ activeConversationId: id });
      },

      addMessage: (conversationId, message) => {
        const newMessage: Message = {
          ...message,
          id: generateId(),
          timestamp: new Date().toISOString(),
        };

        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: [...conv.messages, newMessage],
                  updatedAt: new Date().toISOString(),
                }
              : conv
          ),
        }));
      },

      updateMessage: (conversationId, messageId, updates) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: conv.messages.map((msg) =>
                    msg.id === messageId ? { ...msg, ...updates } : msg
                  ),
                }
              : conv
          ),
        }));
      },

      deleteMessage: (conversationId, messageId) => {
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: conv.messages.filter((msg) => msg.id !== messageId),
                }
              : conv
          ),
        }));
      },

      deleteConversation: (id) => {
        set((state) => {
          const newConversations = state.conversations.filter((c) => c.id !== id);
          return {
            conversations: newConversations,
            activeConversationId:
              state.activeConversationId === id
                ? newConversations[0]?.id || null
                : state.activeConversationId,
          };
        });
      },

      setSelectedAgent: (agentId) => {
        set({ selectedAgentId: agentId });
      },

      setAvailableAgents: (agents) => {
        set({ availableAgents: agents });
      },

      setIsTyping: (isTyping) => {
        set({ isTyping });
      },

      setIsSidebarOpen: (isOpen) => {
        set({ isSidebarOpen: isOpen });
      },

      clearAllConversations: () => {
        set({ conversations: [], activeConversationId: null });
      },

      // Getters
      getActiveConversation: () => {
        const { conversations, activeConversationId } = get();
        return conversations.find((c) => c.id === activeConversationId);
      },

      getSelectedAgent: () => {
        const { availableAgents, selectedAgentId } = get();
        return availableAgents.find((a) => a.id === selectedAgentId);
      },
    }),
    {
      name: 'cockpit-a1-chat',
      partialize: (state) => ({
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        selectedAgentId: state.selectedAgentId,
        isSidebarOpen: state.isSidebarOpen,
      }),
    }
  )
);

export default useChatStore;
