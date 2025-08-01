import React from 'react';
import { ExternalLink, ThumbsUp, ThumbsDown } from 'lucide-react';
import { ChatMessage as IChatMessage, User } from '../../types';
import EarningsDisplay from './EarningsDisplay';

interface ChatMessageProps {
  message: IChatMessage;
  user: User;
  onFeedback?: (messageId: string, helpful: boolean) => void;
  earningsReport?: any; // Pass earnings report separately for now
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, user, onFeedback, earningsReport }) => {
  const isUser = message.type === 'user';
  const isSystem = message.type === 'system';

  const getMessageClasses = () => {
    if (isSystem) return 'message message-system';
    if (isUser) return 'message message-user';
    return 'message message-assistant';
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderSources = () => {
    if (!message.metadata?.sources?.length) return null;

    return (
      <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
        <div className="font-medium text-gray-700 mb-1">Sources:</div>
        <div className="space-y-1">
          {message.metadata.sources.map((source, index) => (
            <div key={index} className="flex items-center space-x-1">
              <ExternalLink className="w-3 h-3 text-gray-500" />
              <a
                href={source}
                target="_blank"
                rel="noopener noreferrer"
                className="text-rmr-primary hover:underline"
              >
                {source.length > 50 ? `${source.substring(0, 50)}...` : source}
              </a>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFeedbackButtons = () => {
    if (isUser || isSystem) return null;

    return (
      <div className="flex items-center space-x-2 mt-2">
        <span className="text-xs text-gray-500">Was this helpful?</span>
        <button
          onClick={() => onFeedback?.(message.id, true)}
          className="p-1 hover:bg-green-100 rounded transition-colors"
          title="Yes, this was helpful"
        >
          <ThumbsUp className="w-3 h-3 text-green-600" />
        </button>
        <button
          onClick={() => onFeedback?.(message.id, false)}
          className="p-1 hover:bg-red-100 rounded transition-colors"
          title="No, this was not helpful"
        >
          <ThumbsDown className="w-3 h-3 text-red-600" />
        </button>
      </div>
    );
  };

  const renderConfidence = () => {
    if (!message.metadata?.confidence || isUser || isSystem) return null;

    const confidence = message.metadata.confidence;
    const getConfidenceColor = () => {
      if (confidence >= 0.8) return 'text-green-600';
      if (confidence >= 0.6) return 'text-yellow-600';
      return 'text-red-600';
    };

    return (
      <div className="text-xs text-gray-500 mt-1">
        Confidence: <span className={getConfidenceColor()}>{Math.round(confidence * 100)}%</span>
      </div>
    );
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={getMessageClasses()}>
        <div className="whitespace-pre-wrap">{message.content}</div>
        
        {/* Special rendering for earnings reports */}
        {earningsReport && !isUser && (
          <div className="mt-4">
            <EarningsDisplay report={earningsReport} />
          </div>
        )}
        
        {/* Message timestamp */}
        <div className="text-xs opacity-70 mt-1">
          {formatTime(message.timestamp)}
        </div>

        {/* Confidence indicator */}
        {renderConfidence()}

        {/* Sources */}
        {renderSources()}

        {/* Feedback buttons */}
        {renderFeedbackButtons()}
      </div>
    </div>
  );
};

export default ChatMessage;
