import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Minimize2, Send, FileText } from 'lucide-react';
import { User, ChatMessage, ChatWidgetState } from '../../types';
import { sendMessage, getQuickLinks } from '../../services/chatService';
import ChatMessageComponent from './ChatMessage';
import QuickActions from './QuickActions';

interface ChatWidgetProps {
  user: User;
  onAdminAccess?: () => void;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ user, onAdminAccess }) => {
  const [widgetState, setWidgetState] = useState<ChatWidgetState>({
    isOpen: false,
    isMinimized: false,
    hasUnreadMessages: false,
    position: 'bottom-right'
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: `Good tidings ${user.name}, how may I be of assistance?`,
      type: 'assistant',
      timestamp: new Date(),
      metadata: {
        category: 'greeting'
      }
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [quickLinks, setQuickLinks] = useState([]);
  const [earningsReports, setEarningsReports] = useState<{[messageId: string]: any}>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Helper function to scroll to bottom
  const scrollToBottom = (immediate = false) => {
    console.log('🔄 scrollToBottom called, immediate:', immediate);
    
    // Use requestAnimationFrame to ensure DOM updates are complete
    requestAnimationFrame(() => {
      if (messagesContainerRef.current) {
        const container = messagesContainerRef.current;
        const scrollHeight = container.scrollHeight;
        const clientHeight = container.clientHeight;
        const currentScrollTop = container.scrollTop;
        
        console.log('📏 Container dimensions:', {
          scrollHeight,
          clientHeight,
          currentScrollTop,
          needsScroll: scrollHeight > clientHeight
        });
        
        // Always try to scroll, regardless of whether we think we need to
        if (immediate) {
          console.log('⚡ Immediate scroll to:', scrollHeight);
          container.scrollTop = scrollHeight;
        } else {
          console.log('🎭 Smooth scroll to:', scrollHeight);
          container.scrollTo({
            top: scrollHeight,
            behavior: 'smooth'
          });
        }
        
        // Verify scroll actually happened
        setTimeout(() => {
          console.log('✅ Scroll verification - new scrollTop:', container.scrollTop);
        }, 100);
      } else {
        console.warn('⚠️ messagesContainerRef.current is null');
      }
    });
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    console.log('📜 Messages updated, triggering scroll. Total messages:', messages.length);
    scrollToBottom(false);
    
    // Backup scroll after a delay to handle any async rendering
    const backupScroll = setTimeout(() => {
      console.log('📜 Backup scroll triggered');
      scrollToBottom(true);
    }, 150);
    
    return () => clearTimeout(backupScroll);
  }, [messages]);

  // Also scroll when typing indicator changes
  useEffect(() => {
    if (isTyping) {
      console.log('⌨️ Typing indicator shown, scrolling to bottom');
      scrollToBottom(false);
    }
  }, [isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (widgetState.isOpen && !widgetState.isMinimized) {
      console.log('💬 Chat opened, focusing input and scrolling to bottom');
      inputRef.current?.focus();
      // Scroll to bottom when chat opens
      setTimeout(() => scrollToBottom(true), 100);
    }
  }, [widgetState.isOpen, widgetState.isMinimized]);

  // Load quick links
  useEffect(() => {
    const loadQuickLinks = async () => {
      try {
        const links = await getQuickLinks(user.department);
        setQuickLinks(links);
      } catch (error) {
        console.error('Failed to load quick links:', error);
      }
    };

    loadQuickLinks();
  }, [user.department]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      type: 'user',
      timestamp: new Date(),
      userId: user.id
    };

    console.log('📤 Sending user message:', inputValue);
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await sendMessage(inputValue, user, messages);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: response.message,
        type: 'assistant',
        timestamp: new Date(),
        metadata: {
          confidence: response.confidence,
          sources: response.sources,
          category: 'response'
        }
      };

      // If this is an earnings report, store it separately
      if (response.earningsReport) {
        setEarningsReports(prev => ({
          ...prev,
          [assistantMessage.id]: response.earningsReport
        }));
      }

      console.log('📥 Received assistant response');
      setMessages(prev => [...prev, assistantMessage]);
      
      // Mark as unread if widget is closed
      if (!widgetState.isOpen) {
        setWidgetState(prev => ({ ...prev, hasUnreadMessages: true }));
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: 'Sorry, I encountered an error. Please try again or contact IT support directly at extension 5555.',
        type: 'system',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleWidget = () => {
    setWidgetState(prev => ({
      ...prev,
      isOpen: !prev.isOpen,
      hasUnreadMessages: prev.isOpen ? prev.hasUnreadMessages : false
    }));
  };

  const minimizeWidget = () => {
    setWidgetState(prev => ({ ...prev, isMinimized: !prev.isMinimized }));
  };

  const getPositionClasses = () => {
    switch (widgetState.position) {
      case 'bottom-left':
        return 'bottom-6 left-6';
      case 'bottom-center':
        return 'bottom-6 left-1/2 transform -translate-x-1/2';
      default:
        return 'bottom-6 right-6';
    }
  };

  return (
    <div className={`chat-widget ${getPositionClasses()}`}>
      {/* Chat Window */}
      {widgetState.isOpen && (
        <div className={`chat-window mb-4 ${widgetState.isMinimized ? 'h-12' : ''}`}>
          {/* Header */}
          <div className="chat-header">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-rmr-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Squire</h3>
                <p className="text-xs opacity-90">Always at your side</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {onAdminAccess && (
                <button
                  onClick={onAdminAccess}
                  className="p-1 hover:bg-blue-600 rounded"
                  title="Admin Panel"
                >
                  <FileText className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={minimizeWidget}
                className="p-1 hover:bg-blue-600 rounded"
                title={widgetState.isMinimized ? 'Maximize' : 'Minimize'}
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                onClick={toggleWidget}
                className="p-1 hover:bg-blue-600 rounded"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          {!widgetState.isMinimized && (
            <>
              <div className="chat-messages" ref={messagesContainerRef}>
                {messages.map((message) => (
                  <ChatMessageComponent
                    key={message.id}
                    message={message}
                    user={user}
                    earningsReport={earningsReports[message.id]}
                  />
                ))}
                
                {isTyping && (
                  <div className="typing-indicator">
                    <span>Assistant is typing</span>
                    <div className="typing-dot" style={{ animationDelay: '0ms' }}></div>
                    <div className="typing-dot" style={{ animationDelay: '150ms' }}></div>
                    <div className="typing-dot" style={{ animationDelay: '300ms' }}></div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions */}
              <QuickActions 
                links={quickLinks}
                onActionClick={(action) => {
                  if (action.type === 'message') {
                    setInputValue(action.content);
                  }
                }}
              />

              {/* Input Area */}
              <div className="chat-input">
                <div className="flex space-x-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your question..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-rmr-primary focus:border-transparent text-sm"
                    disabled={isTyping}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isTyping}
                    className="btn-primary p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                  {/* Debug scroll button - remove in production */}
                  <button
                    onClick={() => {
                      console.log('🧪 Manual scroll test triggered');
                      scrollToBottom(true);
                    }}
                    className="bg-red-500 text-white p-2 rounded text-xs"
                    title="Test Scroll"
                  >
                    📜
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Chat Button */}
      <button
        onClick={toggleWidget}
        className="chat-widget-button relative"
        title="Open Squire"
      >
        <MessageCircle className="w-6 h-6" />
        
        {/* Unread messages indicator */}
        {widgetState.hasUnreadMessages && (
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-rmr-accent rounded-full animate-bounce-subtle"></div>
        )}
        
        {/* Online indicator */}
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-rmr-secondary rounded-full border-2 border-white"></div>
      </button>
    </div>
  );
};

export default ChatWidget;
