import React from 'react';
import { ExternalLink, HelpCircle, Phone, Settings } from 'lucide-react';

interface QuickAction {
  id: string;
  label: string;
  type: 'message' | 'link' | 'phone';
  content: string;
  icon?: string;
}

interface QuickActionsProps {
  links: QuickAction[];
  onActionClick: (action: QuickAction) => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ links, onActionClick }) => {
  // Default quick actions for common IT requests
  const defaultActions: QuickAction[] = [
    {
      id: 'password-reset',
      label: 'Password Reset',
      type: 'message',
      content: 'How do I reset my password?'
    },
    {
      id: 'outlook-setup',
      label: 'Outlook Setup',
      type: 'message',
      content: 'How do I set up out of office in Outlook?'
    },
    {
      id: 'vpn-help',
      label: 'VPN Connection',
      type: 'message',
      content: 'How do I connect to the VPN?'
    },
    {
      id: 'yardi-help',
      label: 'Yardi Approvals',
      type: 'message',
      content: 'How do approvals in Yardi work?'
    }
  ];

  const getIcon = (action: QuickAction) => {
    switch (action.type) {
      case 'link':
        return <ExternalLink className="w-4 h-4" />;
      case 'phone':
        return <Phone className="w-4 h-4" />;
      default:
        return <HelpCircle className="w-4 h-4" />;
    }
  };

  const handleActionClick = (action: QuickAction) => {
    if (action.type === 'link') {
      window.open(action.content, '_blank', 'noopener,noreferrer');
    } else if (action.type === 'phone') {
      window.location.href = `tel:${action.content}`;
    } else {
      onActionClick(action);
    }
  };

  // Combine default actions with custom links
  const allActions = [...defaultActions, ...links];

  if (allActions.length === 0) return null;

  return (
    <div className="border-t border-gray-200 p-3">
      <div className="text-xs text-gray-500 mb-2 font-medium">Quick Actions</div>
      <div className="flex flex-wrap gap-2">
        {allActions.slice(0, 8).map((action) => (
          <button
            key={action.id}
            onClick={() => handleActionClick(action)}
            className="flex items-center space-x-1 px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-md text-xs transition-colors"
            title={action.content}
          >
            {getIcon(action)}
            <span>{action.label}</span>
          </button>
        ))}
      </div>
      
      {/* Emergency contact */}
      <div className="mt-2 pt-2 border-t border-gray-100">
        <button
          onClick={() => handleActionClick({
            id: 'emergency',
            label: 'Call IT Helpdesk',
            type: 'phone',
            content: '5555'
          })}
          className="flex items-center space-x-1 text-xs text-rmr-accent hover:underline"
        >
          <Phone className="w-3 h-3" />
          <span>Emergency: Ext. 5555</span>
        </button>
      </div>
    </div>
  );
};

export default QuickActions;
