import React, { useState, useEffect, useRef } from 'react';
import './index.css';
import { faqData, searchFAQs } from './data/faqData';
import { resourceData, searchResources } from './data/resourceData';
import { getCurrentUser as getRealUser } from './services/authService';
import { createServiceNowTicket } from './services/chatService';
import { User as ServiceUser } from './types';
import { EnhancedTicketCreator } from './components/chat/EnhancedTicketCreator';
import { UserIdentification } from './components/auth/UserIdentification';
import { TicketConfirmation, AdditionalTicketInfo } from './components/chat/TicketConfirmation';
import { renderMessageText } from './utils/markdownUtils';
import { analyzeResponse, ticketService } from './services/chatService';
import { serviceNowAPI } from './services/serviceNowAPI';
import { TicketData, ApplicationOption, CatalogItem } from './types';
import { APPLICATION_OPTIONS, ACCESS_REQUEST_OPTIONS, ONBOARDING_REQUEST_OPTIONS } from './constants/applicationOptions';

// Simple types for the App component
interface User {
  id: string;
  name: string;
  email: string;
  department: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  showFeedback?: boolean;
  feedbackGiven?: 'up' | 'down' | null;
}

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<ServiceUser | null>(null);
  const [showUserIdentification, setShowUserIdentification] = useState(false);
  const [showTicketConfirmation, setShowTicketConfirmation] = useState(false);
  const [pendingTicketType, setPendingTicketType] = useState<'incident' | 'access' | 'onboarding'>('incident');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Good tidings, how may I be of assistance?',
      sender: 'assistant',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [lastUnansweredQuestion, setLastUnansweredQuestion] = useState<string>('');
  const [pendingFeedbackMessageId, setPendingFeedbackMessageId] = useState<string>('');
  const [showApplicationSelector, setShowApplicationSelector] = useState(false);
  const [requestType, setRequestType] = useState<'incident' | 'access' | 'onboarding'>('incident');
  const [showEnhancedTicketCreator, setShowEnhancedTicketCreator] = useState(false);
  const [showTicketTypeSelector, setShowTicketTypeSelector] = useState(false);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [isLoadingCatalogItems, setIsLoadingCatalogItems] = useState(false);

  // Ref for auto-scrolling messages
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll function
  const scrollToBottom = (immediate = false) => {
    requestAnimationFrame(() => {
      if (messagesContainerRef.current) {
        const container = messagesContainerRef.current;
        if (immediate) {
          container.scrollTop = container.scrollHeight;
        } else {
          container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth'
          });
        }
      }
    });
  };

  // Auto-scroll when messages change
  useEffect(() => {
    console.log('📜 APP: Messages updated, scrolling to bottom. Total messages:', messages.length);
    scrollToBottom(false);
  }, [messages]);

  // Use imported constants and dynamic catalog items
  const applicationOptions = APPLICATION_OPTIONS;
  const onboardingRequestOptions = ONBOARDING_REQUEST_OPTIONS;
  
  // Use dynamic catalog items for access requests, fallback to static options
  const accessRequestOptions = catalogItems.length > 0 
    ? catalogItems.map(item => ({
        id: item.sys_id,
        name: item.name,
        description: item.short_description,
        icon: '🔐', // Default icon for catalog items
        category: 'Access Request'
      }))
    : ACCESS_REQUEST_OPTIONS;

  // Load catalog items from ServiceNow
  const loadCatalogItems = async () => {
    if (isLoadingCatalogItems) return;
    
    setIsLoadingCatalogItems(true);
    try {
      console.log('🔄 Loading catalog items from ServiceNow...');
      const items = await serviceNowAPI.getCatalogItems();
      console.log('✅ Loaded catalog items:', items.length);
      setCatalogItems(items);
    } catch (error) {
      console.error('❌ Error loading catalog items:', error);
      // Keep using static options if API fails
    } finally {
      setIsLoadingCatalogItems(false);
    }
  };

  // Load current user on component mount
  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const user = await getRealUser();
        setCurrentUser(user);
        console.log('✅ User loaded successfully:', user.email);
        
        // Only show user identification if we couldn't detect any user info at all
        if (!user.email || user.email === '') {
          console.log('⚠️ No email detected, showing user identification form');
          setShowUserIdentification(true);
        }
      } catch (error) {
        console.error('Failed to load current user:', error);
        // Even on error, try to set a fallback user rather than showing form
        setCurrentUser({
          id: 'unknown',
          name: 'RMR Employee',
          email: 'unknown@rmrgroup.com',
          department: 'Unknown',
          role: 'employee',
          isActive: true,
          lastLogin: new Date()
        });
      }
    };

    loadCurrentUser();
  }, []);

  const handleUserIdentified = (user: ServiceUser) => {
    setCurrentUser(user);
    setShowUserIdentification(false);
    console.log('✅ User identified manually:', user.email);
  };

  const handleSkipIdentification = () => {
    // Use a generic fallback user
    const fallbackUser: ServiceUser = {
      id: 'anonymous_user',
      name: 'RMR Employee',
      email: 'employee@rmr.com',
      department: 'Unknown',
      role: 'employee',
      isActive: true,
      lastLogin: new Date()
    };
    setCurrentUser(fallbackUser);
    setShowUserIdentification(false);
    console.log('⚠️ Using anonymous user (user skipped identification)');
  };

  // Show user identification form if needed
  if (showUserIdentification) {
    return (
      <UserIdentification 
        onUserIdentified={handleUserIdentified}
        onSkip={handleSkipIdentification}
      />
    );
  }

  // Don't render the chat until user is loaded
  if (!currentUser) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="bg-white p-4 rounded-lg shadow-lg">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-sm text-gray-600 mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  const quickActions = [
    { text: 'Reset Password', icon: '🔐' },
    { text: 'Yardi Help', icon: '🏢' },
    { text: 'VPN Issues', icon: '🌐' },
    { text: 'Time Off Request', icon: '📅' }
  ];

  const handleQuickAction = (action: string) => {
    setInputValue(action);
    setShowQuickActions(false);
    handleSendMessage(action);
  };

  const createDirectTicket = async (requestType: 'incident' | 'access' | 'onboarding') => {
    if (!currentUser || !lastUnansweredQuestion) return;

    // Show confirmation dialog instead of immediately creating ticket
    setPendingTicketType(requestType);
    setShowTicketConfirmation(true);
  };

  const handleTicketConfirmation = async (additionalInfo: AdditionalTicketInfo) => {
    if (!currentUser || !lastUnansweredQuestion) return;

    setShowTicketConfirmation(false);

    // Show creating message
    const creatingMessage: Message = {
      id: Date.now().toString(),
      text: `🎫 Creating ${pendingTicketType} request for ${currentUser.name}...`,
      sender: 'assistant',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, creatingMessage]);

    try {
      // Use the current authenticated user as the caller/requestor
      const serviceUser: ServiceUser = {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        department: currentUser.department,
        role: currentUser.role,
        isActive: currentUser.isActive
      };
      
      // Create enhanced ticket details with additional information
      const ticketDetails = {
        question: lastUnansweredQuestion,
        requestType: pendingTicketType,
        assignmentGroup: additionalInfo.applicationGroup || (
          pendingTicketType === 'access' ? 'general-admin' : 
          pendingTicketType === 'onboarding' ? 'hr-onboarding' : 'general-support'
        ),
        priority: 'medium', // Default to medium priority since urgency field was removed
        application: additionalInfo.application,
        additionalDetails: additionalInfo.additionalDetails,
        hasScreenshots: additionalInfo.hasScreenshots,
        hasAttachments: additionalInfo.hasAttachments,
        contactMethod: additionalInfo.contactMethod,
        notes: additionalInfo.notes
      };
      
      const result = await createServiceNowTicket(serviceUser, JSON.stringify(ticketDetails));
      
      const successIcon = pendingTicketType === 'onboarding' ? '👤' : 
                         pendingTicketType === 'access' ? '🔑' : '✅';

      // Enhanced success message with attachment instructions
      let successText = `${successIcon} ${result.message}`;
      
      if (additionalInfo.hasScreenshots || additionalInfo.hasAttachments) {
        successText += `\n\n📎 **Attachment Instructions:**\nYou'll receive an email with your ticket number. Reply to that email with your screenshots and files attached, or contact IT support at ext. 1234.`;
      }

      if (additionalInfo.contactMethod === 'phone') {
        successText += `\n\n📞 **Contact Preference:** IT will call you if urgent updates are needed.`;
      } else if (additionalInfo.contactMethod === 'teams') {
        successText += `\n\n💬 **Contact Preference:** IT will reach out via Microsoft Teams for updates.`;
      }
      
      const successMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: successText,
        sender: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, successMessage]);
      setLastUnansweredQuestion(''); // Clear the question after creating ticket
    } catch (error) {
      console.error('Error creating ticket:', error);
      const errorMessage: Message = {
        id: (Date.now() + 2).toString(),
        text: `❌ Sorry, I couldn't create the ${pendingTicketType} request right now. Please try again or contact IT support directly at ext. 1234.`,
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleTicketCancel = () => {
    setShowTicketConfirmation(false);
    
    // Add a message that the ticket creation was cancelled
    const cancelMessage: Message = {
      id: Date.now().toString(),
      text: "Ticket creation cancelled. Feel free to ask me anything else or try creating a ticket again when you're ready!",
      sender: 'assistant',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, cancelMessage]);
  };

  const user: User = {
    id: currentUser.id,
    name: currentUser.name,
    email: currentUser.email,
    department: currentUser.department
  };

  const handleSendMessage = (customMessage?: string) => {
    const messageText = customMessage || inputValue;
    if (!messageText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setShowQuickActions(false);

    // Simple response logic
    setTimeout(() => {
      // Check if this is an onboarding request
      const onboardingKeywords = [
        'new employee', 'new hire', 'new staff', 'onboarding', 'onboard',
        'setup for new', 'setting up new', 'employee setup', 'hire setup',
        'new person', 'new team member', 'starting employee', 'employee starting',
        'new worker', 'new joiner', 'joining employee', 'employee joining',
        'first day', 'start date', 'new contractor', 'new intern',
        'computer for new', 'laptop for new', 'account for new', 'access for new',
        'provisioning', 'provision new', 'create account for'
      ];
      
      const isOnboardingRequest = onboardingKeywords.some(keyword => messageText.toLowerCase().includes(keyword));
      
      if (isOnboardingRequest) {
        setRequestType('onboarding');
      } else {
        // Check if this is an access request
        const accessKeywords = [
          'access', 'permission', 'permissions', 'need access to', 'can i get access',
          'request access', 'access to', 'cant access', "can't access", 'unable to access',
          'locked out', 'need to access', 'access request', 'give me access',
          'add me to', 'remove me from', 'security group', 'folder access',
          'drive access', 'yardi access', 'system access', 'application access'
        ];
        
        const isAccessRequest = accessKeywords.some(keyword => messageText.toLowerCase().includes(keyword));
        setRequestType(isAccessRequest ? 'access' : 'incident');
      }
      
      const response = getResponse(messageText);
      const assistantMessageId = (Date.now() + 1).toString();
      const assistantMessage: Message = {
        id: assistantMessageId,
        text: response,
        sender: 'assistant',
        timestamp: new Date(),
        showFeedback: true, // Show feedback for all assistant responses
        feedbackGiven: null
      };
      setMessages(prev => [...prev, assistantMessage]);
      setPendingFeedbackMessageId(assistantMessageId); // Track for potential ticket creation
    }, 1000);
  };

  const getResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    // Check if this is an onboarding request
    const onboardingKeywords = [
      'new employee', 'new hire', 'new staff', 'onboarding', 'onboard',
      'setup for new', 'setting up new', 'employee setup', 'hire setup',
      'new person', 'new team member', 'starting employee', 'employee starting',
      'new worker', 'new joiner', 'joining employee', 'employee joining',
      'first day', 'start date', 'new contractor', 'new intern',
      'computer for new', 'laptop for new', 'account for new', 'access for new',
      'provisioning', 'provision new', 'create account for'
    ];
    
    const isOnboardingRequest = onboardingKeywords.some(keyword => lowerMessage.includes(keyword));
    
    if (isOnboardingRequest) {
      // This is likely an onboarding request - provide specific guidance
      return `I can see you need to set up a new employee! I'll help you create a **Full Onboarding Request** in ServiceNow to ensure they get everything they need.

**New Employee Onboarding Includes:**
🖥️ **Equipment**: Laptop, monitor, peripherals, mobile device
👤 **Accounts**: Active Directory, email, system access
🏢 **Applications**: Yardi, ADP, Concur, SharePoint, and role-specific tools
🔐 **Security**: VPN access, badge access, security training
📋 **Documentation**: Welcome packet, policies, org chart

**Information I'll need:**
📝 **Employee Details**: Name, department, job title, manager
📅 **Start Date**: When they begin work
🏢 **Location**: Office location or remote status
👥 **Role Requirements**: What systems/access they need

Click below to start the onboarding request process - I'll guide you through selecting the right setup type.`;
    }
    
    // Check if this is an access request
    const accessKeywords = [
      'access', 'permission', 'permissions', 'need access to', 'can i get access',
      'request access', 'access to', 'cant access', "can't access", 'unable to access',
      'locked out', 'need to access', 'access request', 'give me access',
      'add me to', 'remove me from', 'security group', 'folder access',
      'drive access', 'yardi access', 'system access', 'application access'
    ];
    
    const isAccessRequest = accessKeywords.some(keyword => lowerMessage.includes(keyword));
    
    if (isAccessRequest) {
      // This is likely an access request - provide specific guidance
      return `I can see you're requesting access to a system or resource. I'll help you create an **Access Request** in ServiceNow to get the proper permissions.

**Common Access Requests:**
• Yardi Voyager access or role changes
• Shared folder or drive permissions  
• Application or system access
• Security group additions/removals
• Email distribution list access

Please provide details about:
📋 **What** you need access to
👤 **Why** you need this access (job role/business need)
⏰ **When** you need it by

Click the button below to create your access request, and I'll help route it to the appropriate approval team.`;
    }
    
    // Search FAQ data for relevant answers
    const relevantFAQs = searchFAQs(message);
    
    if (relevantFAQs.length > 0) {
      const bestMatch = relevantFAQs[0];
      return bestMatch.answer;
    }

    // Search resources for relevant links
    const relevantResources = searchResources(message);
    if (relevantResources.length > 0) {
      const topResources = relevantResources.slice(0, 3);
      let response = "Here are some helpful resources:\n\n";
      topResources.forEach(resource => {
        response += `${resource.icon} **${resource.title}**\n${resource.description}\n${resource.url}\n\n`;
      });
      return response;
    }

    // Default response with popular topics (feedback will handle ticket creation)
    return `I'm not sure about that specific question. Here are some ways I can help:

• Password reset and login issues
• Outlook setup and out of office messages  
• VPN connection troubleshooting
• Yardi approvals and workflows
• Company holidays and time off requests
• Software installation requests
• Printer troubleshooting

Try asking specific questions like:
• "What are the company holidays?"
• "How do I reset my password?"
• "How do I set up out of office?"
• "When is the next holiday?"

For immediate assistance, call IT support at extension 5555.`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  const handleCreateTicket = async (selectedApplication?: { id: string; name: string; group: string; icon: string }) => {
    if (!lastUnansweredQuestion) return;
    
    // If no application selected, show the selector
    if (!selectedApplication) {
      setShowApplicationSelector(true);
      return;
    }

    // Hide the application selector
    setShowApplicationSelector(false);
    
    const ticketTypeText = requestType === 'onboarding' ? 'Onboarding Request' : 
                          requestType === 'access' ? 'Access Request' : 'ServiceNow Ticket';
    const assistantMessage: Message = {
      id: Date.now().toString(),
      text: `🎫 Creating your ${ticketTypeText} for ${selectedApplication.name}...`,
      sender: 'assistant',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      // Convert simple user to ServiceUser type
      const serviceUser: ServiceUser = {
        id: currentUser.id,
        name: currentUser.name, 
        email: currentUser.email,
        department: currentUser.department,
        role: currentUser.role,
        isActive: currentUser.isActive
      };
      
      // Include application info and request type in the ticket creation
      const ticketDetails = {
        question: lastUnansweredQuestion,
        application: selectedApplication.name,
        assignmentGroup: selectedApplication.group,
        requestType: requestType,
        catalogItemId: requestType === 'access' ? selectedApplication.id : undefined, // Pass catalog item ID for access requests
        ticketType: requestType === 'onboarding' ? 'Onboarding Request' :
                   requestType === 'access' ? 'Access Request' : 'Incident'
      };
      
      const result = await createServiceNowTicket(serviceUser, JSON.stringify(ticketDetails));
      
      const successIcon = requestType === 'onboarding' ? '👤' : 
                         requestType === 'access' ? '🔑' : '✅';
      const responseMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `${successIcon} ${result.message}\n\n📋 **Type**: ${ticketDetails.ticketType}\n📱 **Category**: ${selectedApplication.name}\n🎯 **Routed to**: ${selectedApplication.group.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}\n\n${getTicketTypeMessage(requestType)}`,
        sender: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => prev.slice(0, -1).concat([responseMessage]));
      setLastUnansweredQuestion(''); // Clear the question
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error creating your request. Please try calling IT support at extension 5555.',
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => prev.slice(0, -1).concat([errorMessage]));
    }
  };

  const getTicketTypeMessage = (type: 'incident' | 'access' | 'onboarding'): string => {
    switch (type) {
      case 'onboarding':
        return '🚀 Onboarding requests typically take 3-5 business days to complete. HR and IT will coordinate to ensure everything is ready for the employee\'s start date.';
      case 'access':
        return '⚡ Access requests typically require manager approval and may take 1-2 business days.';
      default:
        return 'You should receive an email confirmation shortly.';
    }
  };

  const handleEnhancedTicketCreation = async (ticketData: any) => {
    const assistantMessage: Message = {
      id: Date.now().toString(),
      text: `🎫 Creating ${ticketData.requestType} request for ${currentUser.name}...`,
      sender: 'assistant',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, assistantMessage]);

    try {
      // Use the current authenticated user as the caller/requestor
      const serviceUser: ServiceUser = {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        department: currentUser.department,
        role: currentUser.role,
        isActive: currentUser.isActive
      };
      
      // Create detailed ticket information including additional data from confirmation
      const ticketDetails = {
        question: ticketData.description,
        requestType: ticketData.requestType,
        requestingFor: ticketData.requestingFor, // Who the request is for
        selectedUser: ticketData.selectedUser, // Include the selected user object
        catalogItemId: ticketData.catalogItemId, // Pass catalog item ID
        assignmentGroup: ticketData.assignmentGroup,
        application: ticketData.application,
        category: ticketData.category,
        priority: ticketData.priority,
        dueDate: ticketData.dueDate,
        cmdb_ci: ticketData.cmdb_ci,
        business_service: ticketData.business_service,
        additionalInfo: ticketData.additionalInfo,
        hasScreenshots: ticketData.hasScreenshots,
        hasAttachments: ticketData.hasAttachments,
        userTitle: ticketData.details.userTitle,
        applicationId: ticketData.details.applicationId,
        categoryId: ticketData.details.categoryId,
        groupId: ticketData.details.groupId
      };
      
      const result = await createServiceNowTicket(serviceUser, JSON.stringify(ticketDetails));
      
      const successIcon = ticketData.requestType === 'onboarding' ? '👤' : 
                         ticketData.requestType === 'access' ? '🔑' : '✅';
      
      const responseMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `${successIcon} ${result.message}\n\n📋 **Type**: ${ticketData.requestType.charAt(0).toUpperCase() + ticketData.requestType.slice(1)}\n👤 **For**: ${ticketData.user.name} (${ticketData.user.email})${ticketData.requestingFor === 'someone_else' ? ' - *Requested by you*' : ''}\n${ticketData.application ? `📱 **Application**: ${ticketData.application}\n` : ''}🎯 **Assigned to**: ${ticketData.assignmentGroup}\n⚡ **Priority**: ${ticketData.priority.toUpperCase()}${ticketData.dueDate ? `\n📅 **Due Date**: ${new Date(ticketData.dueDate).toLocaleDateString()}` : ''}\n\n${getTicketTypeMessage(ticketData.requestType)}`,
        sender: 'assistant',
        timestamp: new Date()
      };
      
      setMessages(prev => prev.slice(0, -1).concat([responseMessage]));
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error creating the request. Please try calling IT support at extension 5555.',
        sender: 'assistant',
        timestamp: new Date()
      };
      setMessages(prev => prev.slice(0, -1).concat([errorMessage]));
    }
  };

  const handleFeedback = (messageId: string, feedback: 'up' | 'down') => {
    console.log('👎👍 Feedback received:', feedback, 'for message:', messageId);
    
    // Update the message to show feedback given
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, feedbackGiven: feedback, showFeedback: false }
        : msg
    ));

    if (feedback === 'up') {
      // Positive feedback - show a thank you message
      console.log('👍 Positive feedback - adding thank you message');
      const thankYouMessage: Message = {
        id: Date.now().toString(),
        text: '😊 Great! I\'m glad I could help. Is there anything else you need assistance with?',
        sender: 'assistant',
        timestamp: new Date(),
        showFeedback: false
      };
      setMessages(prev => [...prev, thankYouMessage]);
      setLastUnansweredQuestion(''); // Clear any pending ticket creation
      setPendingFeedbackMessageId('');
      setShowApplicationSelector(false); // Hide application selector
      setRequestType('incident'); // Reset request type
    } else {
      // Negative feedback - go directly to ServiceNow ticket type selector
      console.log('👎 Negative feedback - adding sorry message');
      const sorryMessage: Message = {
        id: Date.now().toString(),
        text: '😔 I\'m sorry that didn\'t fully answer your question. Let me help you create a ServiceNow request for personalized assistance.',
        sender: 'assistant',
        timestamp: new Date(),
        showFeedback: false
      };
      setMessages(prev => [...prev, sorryMessage]);
      
      // Force an additional scroll for negative feedback after DOM update
      setTimeout(() => {
        console.log('👎 Additional scroll for negative feedback');
        scrollToBottom(false);
      }, 200);
      
      // Set up for ticket creation based on the original question
      if (pendingFeedbackMessageId) {
        // Find the user's question that led to this response
        const messageIndex = messages.findIndex(msg => msg.id === messageId);
        if (messageIndex > 0) {
          const userQuestion = messages[messageIndex - 1];
          setLastUnansweredQuestion(userQuestion.text);
        }
      }
      
      // Directly show the ticket type selector
      setTimeout(() => {
        console.log('🎫 Showing ticket type selector');
        setShowTicketTypeSelector(true);
        
        // Load catalog items for access requests
        loadCatalogItems();
        
        // Force scroll after modal appears
        setTimeout(() => {
          console.log('🎫 Forcing scroll after ticket selector appears');
          scrollToBottom(true);
        }, 100);
      }, 500); // Small delay for better UX
    }
  };

  return (
    <div className="App">
      {/* RMR Connect Page Background */}
      <div className="min-h-screen bg-gray-100">
        {/* SharePoint-style content */}
        <div className="sharepoint-content bg-gray-100 min-h-screen p-5">
          {/* Hero Section */}
          <div className="hero-section bg-gradient-to-br from-blue-800 to-blue-600 text-white p-15 text-center mb-8 rounded-lg">
            <h1 className="text-4xl font-bold mb-4">Welcome to RMR Connect</h1>
            <p className="text-xl opacity-90">Your gateway to company resources, news, and collaboration</p>
          </div>
          
          {/* Quick Links Section */}
          <div className="quick-links-section bg-white p-8 rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-bold mb-6">Quick Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { icon: '🎫', title: 'AIR', desc: 'Asset Information Repository' },
                { icon: '💰', title: '2025 Payroll Schedule', desc: 'View payroll dates' },
                { icon: '👥', title: 'ADP', desc: 'Human Resources Portal' },
                { icon: '📊', title: 'Argus', desc: 'Real Estate Analysis' },
                { icon: '💼', title: 'Benefits Hub', desc: 'Employee Benefits' },
                { icon: '📋', title: 'Company Policies', desc: 'Policies and Procedures' },
                { icon: '👤', title: 'HR', desc: 'Human Resources' },
                { icon: '🔧', title: 'IT Service Portal', desc: 'Technical Support' },
                { icon: '🏢', title: 'RMR Central', desc: 'Corporate Information' },
                { icon: '📝', title: 'VTS', desc: 'Leasing Platform' },
                { icon: '🏠', title: 'Yardi', desc: 'Property Management' },
                { icon: '📈', title: 'Marketing Materials', desc: 'Brand Resources' }
              ].map((link, index) => (
                <div key={index} className="bg-gray-50 p-5 rounded-md text-center border-2 border-transparent hover:border-blue-600 hover:-translate-y-1 transition-all cursor-pointer">
                  <div className="text-3xl mb-2">{link.icon}</div>
                  <h3 className="font-semibold mb-1">{link.title}</h3>
                  <p className="text-sm text-gray-600">{link.desc}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* News Section */}
          <div className="news-section bg-white p-8 rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-bold mb-6">Latest News</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { title: "RMR's Matching Gift Program in Action: Jenn's Story", content: "Learn how our matching gift program is making a difference in our communities..." },
                { title: "June 2025 News in Review", content: "Catch up on the latest company updates and achievements from June..." },
                { title: "Summer 2025 Town Hall: Recap, Recording & Resources", content: "Access the recording and resources from our summer town hall meeting..." },
                { title: "Inclusion at RMR", content: "In July, we recognize Disability Pride Month. Learn more about our inclusion initiatives..." }
              ].map((news, index) => (
                <div key={index} className="border border-gray-200 rounded-md overflow-hidden">
                  <div className="bg-blue-800 text-white p-4 font-semibold">{news.title}</div>
                  <div className="p-4">
                    <p className="text-gray-700">{news.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <div className={`${isOpen ? 'fixed inset-0 z-50' : 'fixed top-6 right-6 z-50'}`}>
        {/* Chat Window */}
        {isOpen && (
          <div className="bg-white shadow-xl border border-gray-200 w-full h-full flex flex-col">
            {/* Header */}
            <div className="bg-black text-white p-4 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">Squire</h3>
                <p className="text-sm opacity-90">Always at your side</p>
              </div>
              <div className="flex items-center gap-2">
                {/* ServiceNow Business Services Debug Button */}
                <button
                  onClick={async () => {
                    console.log('🏢 Testing ServiceNow Business Services...');
                    const { serviceNowAPI } = await import('./services/serviceNowAPI');
                    const services = await serviceNowAPI.getBusinessServices();
                    console.log('💻 All business services loaded:', services);
                  }}
                  className="text-white hover:bg-gray-700 p-2 rounded text-sm font-medium transition-colors"
                  title="Load Business Services from ServiceNow"
                >
                  🏢
                </button>
                {/* ServiceNow Debug Button */}
                <button
                  onClick={() => {
                    console.log('🧪 Running ServiceNow Test Suite...');
                    import('./services/serviceNowTest').then(({ ServiceNowTestSuite }) => {
                      const testSuite = new ServiceNowTestSuite();
                      testSuite.runAllTests();
                    });
                  }}
                  className="text-white hover:bg-gray-700 p-2 rounded text-sm font-medium transition-colors"
                  title="Run ServiceNow API Tests"
                >
                  🔧
                </button>
                {/* Chat Scroll Debug Button */}
                <button
                  onClick={() => {
                    console.log('📜 CHAT DEBUG: Starting App.tsx chat debugging...');
                    
                    // Look for the actual messages container in App.tsx
                    const messagesContainer = document.querySelector('.flex-1.overflow-y-auto.p-6.space-y-4.bg-gray-50');
                    
                    console.log('📜 CHAT DEBUG: Elements found:', {
                      messagesContainer: !!messagesContainer
                    });
                    
                    if (messagesContainer) {
                      const container = messagesContainer as HTMLElement;
                      console.log('📜 CHAT DEBUG: Container dimensions:', {
                        scrollHeight: container.scrollHeight,
                        clientHeight: container.clientHeight,
                        scrollTop: container.scrollTop,
                        needsScroll: container.scrollHeight > container.clientHeight
                      });
                      
                      // Try manual scroll
                      console.log('📜 CHAT DEBUG: Attempting manual scroll...');
                      container.scrollTop = container.scrollHeight;
                      
                      setTimeout(() => {
                        console.log('📜 CHAT DEBUG: After manual scroll - scrollTop:', container.scrollTop);
                      }, 100);
                    } else {
                      console.warn('📜 CHAT DEBUG: Messages container not found!');
                    }
                  }}
                  className="text-white hover:bg-gray-700 p-2 rounded text-sm font-medium transition-colors"
                  title="Debug Chat Scrolling"
                >
                  📜
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white hover:bg-gray-700 p-2 rounded text-lg"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50" ref={messagesContainerRef}>
              <div className="max-w-4xl mx-auto">
                {messages.map((message) => (
                  <div key={message.id}>
                    <div
                      className={`max-w-2xl rounded-lg px-4 py-3 text-base ${
                        message.sender === 'user'
                          ? 'bg-black text-white ml-auto'
                          : 'bg-white text-gray-800 shadow-sm border'
                      }`}
                    >
                      {renderMessageText(message.text)}
                      <div className="text-xs opacity-70 mt-2">
                        {message.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  
                  {/* Feedback buttons for assistant messages */}
                  {message.sender === 'assistant' && message.showFeedback && (
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs text-gray-500">Was this helpful?</span>
                      <button
                        onClick={() => handleFeedback(message.id, 'up')}
                        className="bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded text-xs flex items-center space-x-1 transition-colors"
                        title="Yes, this was helpful"
                      >
                        <span>👍</span>
                        <span>Yes</span>
                      </button>
                      <button
                        onClick={() => handleFeedback(message.id, 'down')}
                        className="bg-red-100 hover:bg-red-200 text-red-700 px-2 py-1 rounded text-xs flex items-center space-x-1 transition-colors"
                        title="No, I need more help"
                      >
                        <span>👎</span>
                        <span>No</span>
                      </button>
                    </div>
                  )}
                  
                  {/* Show feedback given */}
                  {message.sender === 'assistant' && message.feedbackGiven && (
                    <div className="mt-2 text-xs text-gray-500">
                      {message.feedbackGiven === 'up' 
                        ? '✅ Marked as helpful' 
                        : '❌ Marked as not helpful'
                      }
                    </div>
                  )}
                </div>
              ))}

              {/* Quick Actions */}
              {showQuickActions && messages.length === 1 && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500 text-center">Quick Actions:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {quickActions.map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickAction(action.text)}
                        className="bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-2 rounded-md text-xs flex items-center space-x-1 transition-colors"
                      >
                        <span>{action.icon}</span>
                        <span>{action.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ServiceNow Ticket Creation - Removed "Need More Help?" prompt per user request */}

              {/* Ticket Type Selector */}
              {showTicketTypeSelector && (
                <div className="border rounded-lg p-4 space-y-3 bg-gray-50 border-gray-200">
                  <div className="text-sm font-medium text-gray-700">
                    What type of ServiceNow request do you need?
                  </div>
                  <div className="text-xs text-gray-600 mb-3">
                    Choose the type that best matches your request:
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => {
                        setShowTicketTypeSelector(false);
                        setRequestType('incident');
                        setShowEnhancedTicketCreator(true);
                      }}
                      className="w-full bg-white text-left px-4 py-3 rounded-md text-sm font-medium transition-colors flex items-center space-x-3 border hover:bg-blue-50 text-blue-800 border-blue-200 hover:border-blue-300"
                    >
                      <span className="text-lg">🎫</span>
                      <div>
                        <div className="font-semibold">Incident</div>
                        <div className="text-xs text-blue-600">Report a problem or get technical support</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setShowTicketTypeSelector(false);
                        setRequestType('access');
                        setShowEnhancedTicketCreator(true);
                      }}
                      className="w-full bg-white text-left px-4 py-3 rounded-md text-sm font-medium transition-colors flex items-center space-x-3 border hover:bg-green-50 text-green-800 border-green-200 hover:border-green-300"
                    >
                      <span className="text-lg">🔑</span>
                      <div>
                        <div className="font-semibold">Access Request</div>
                        <div className="text-xs text-green-600">Request permissions or access to systems/applications</div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setShowTicketTypeSelector(false);
                        setRequestType('onboarding');
                        setShowEnhancedTicketCreator(true);
                      }}
                      className="w-full bg-white text-left px-4 py-3 rounded-md text-sm font-medium transition-colors flex items-center space-x-3 border hover:bg-purple-50 text-purple-800 border-purple-200 hover:border-purple-300"
                    >
                      <span className="text-lg">👤</span>
                      <div>
                        <div className="font-semibold">Onboarding Request</div>
                        <div className="text-xs text-purple-600">Setup new employee accounts and equipment</div>
                      </div>
                    </button>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <button
                      onClick={() => {
                        setShowTicketTypeSelector(false);
                        setLastUnansweredQuestion(''); // Clear the pending question
                      }}
                      className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Application Selector */}
              {showApplicationSelector && (
                <div className={`border rounded-lg p-3 space-y-3 ${
                  requestType === 'onboarding' 
                    ? 'bg-purple-50 border-purple-200' 
                    : requestType === 'access' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-blue-50 border-blue-200'
                }`}>
                  <div className={`text-xs font-medium ${
                    requestType === 'onboarding' ? 'text-purple-700' :
                    requestType === 'access' ? 'text-green-700' : 'text-blue-700'
                  }`}>
                    {requestType === 'onboarding' 
                      ? 'What type of employee setup do you need?' 
                      : requestType === 'access' 
                      ? 'What type of access do you need?' 
                      : 'Which application is your issue related to?'
                    }
                  </div>
                  <div className={`text-xs mb-2 ${
                    requestType === 'onboarding' ? 'text-purple-600' :
                    requestType === 'access' ? 'text-green-600' : 'text-blue-600'
                  }`}>
                    {requestType === 'onboarding'
                      ? 'This helps us create the right onboarding workflow:'
                      : requestType === 'access'
                      ? (catalogItems.length > 0 
                          ? `Live service catalog loaded (${catalogItems.length} items):`
                          : 'This helps us route your access request to the right approval team:')
                      : 'This helps us route your ticket to the right support team:'
                    }
                  </div>
                  
                  {/* Show loading indicator for access requests when loading catalog items */}
                  {requestType === 'access' && isLoadingCatalogItems && (
                    <div className="flex items-center justify-center py-4 text-green-600">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2"></div>
                      <span className="text-xs">Loading service catalog...</span>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto">
                    {(requestType === 'onboarding' ? onboardingRequestOptions : 
                      requestType === 'access' ? accessRequestOptions : applicationOptions).map((app) => (
                      <button
                        key={app.id}
                        onClick={() => handleCreateTicket(app)}
                        className={`w-full bg-white text-left px-2 py-2 rounded text-xs font-medium transition-colors flex items-center space-x-2 border ${
                          requestType === 'onboarding'
                            ? 'hover:bg-purple-100 text-purple-800 border-purple-200'
                            : requestType === 'access'
                            ? 'hover:bg-green-100 text-green-800 border-green-200'
                            : 'hover:bg-blue-100 text-blue-800 border-blue-200'
                        }`}
                      >
                        <span>{app.icon}</span>
                        <span>{app.name}</span>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowApplicationSelector(false)}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded text-xs transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
              </div>
            </div>

            {/* Input */}
            <div className="border-t p-4 bg-white">
              <div className="max-w-4xl mx-auto">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your question..."
                    className="flex-1 px-4 py-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={!inputValue.trim()}
                    className="bg-black text-white px-6 py-3 text-base rounded-lg hover:bg-gray-800 disabled:opacity-50 font-medium"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Chat Button */}
        {!isOpen && (
          <div className="flex flex-col gap-2">
            {/* Main Chat Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="bg-black hover:bg-gray-800 text-white rounded-full p-4 shadow-lg transition-all duration-200 hover:scale-105"
            >
              <div className="w-6 h-6 flex items-center justify-center text-xl">
                💬
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Speech bubble prompt */}
      {!isOpen && (
        <div className="fixed top-20 right-6 z-40">
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-2 relative">
            <p className="text-xs text-gray-700 whitespace-nowrap">Looking for something?</p>
            {/* Speech bubble tail pointing up */}
            <div className="absolute bottom-full right-5 w-0 h-0 border-l-3 border-r-3 border-b-3 border-transparent border-b-white"></div>
            <div className="absolute bottom-full right-5 w-0 h-0 border-l-3 border-r-3 border-b-3 border-transparent border-b-gray-200 transform -translate-y-px"></div>
          </div>
        </div>
      )}

      {/* Enhanced Ticket Creator */}
      <EnhancedTicketCreator
        isOpen={showEnhancedTicketCreator}
        onClose={() => setShowEnhancedTicketCreator(false)}
        onCreateTicket={handleEnhancedTicketCreation}
        requestType={requestType}
      />

      {/* Ticket Confirmation Dialog */}
      {showTicketConfirmation && lastUnansweredQuestion && (
        <TicketConfirmation
          ticketType={pendingTicketType}
          userName={currentUser?.name || 'User'}
          userQuestion={lastUnansweredQuestion}
          onConfirm={handleTicketConfirmation}
          onCancel={handleTicketCancel}
        />
      )}
    </div>
  );
}

export default App;
