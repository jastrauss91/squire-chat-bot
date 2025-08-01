import { ChatMessage, User, ChatResponse } from '@/types';
import { faqData, searchFAQs } from '@/data/faqData';
import { createServiceNowTicket as createTicket } from './serviceNowAPI';
import { findEarningsReport, formatEarningsForChat } from '@/data/earningsData';

// Convert FAQ data to knowledge base format for backward compatibility
const KNOWLEDGE_BASE = faqData.map(faq => ({
  keywords: faq.keywords,
  response: faq.answer,
  confidence: faq.priority === 1 ? 0.95 : faq.priority === 2 ? 0.85 : 0.75,
  sources: [`RMR Connect - ${faq.category}`],
  category: faq.category.toLowerCase(),
  id: faq.id,
  question: faq.question
}));

// Quick links for different departments
const QUICK_LINKS = {
  'IT': [
    { id: 'servicenow', label: 'ServiceNow', type: 'link', content: 'https://rmr.service-now.com' },
    { id: 'software-center', label: 'Software Center', type: 'message', content: 'How do I access Software Center?' }
  ],
  'Accounting': [
    { id: 'yardi', label: 'Yardi Voyager', type: 'link', content: 'https://yardi.rmr.com' },
    { id: 'concur', label: 'Concur Expense', type: 'link', content: 'https://concur.rmr.com' }
  ],
  'Property Management': [
    { id: 'yardi-pm', label: 'Yardi Property', type: 'link', content: 'https://yardi.rmr.com' },
    { id: 'argus', label: 'Argus', type: 'link', content: 'https://argus.rmr.com' }
  ],
  'HR': [
    { id: 'adp', label: 'ADP Workforce', type: 'link', content: 'https://adp.rmr.com' },
    { id: 'cornerstone', label: 'Cornerstone', type: 'link', content: 'https://cornerstone.rmr.com' }
  ]
};

// Detect earnings queries for RMR REITs
const detectEarningsQuery = (message: string): { isEarningsQuery: boolean; ticker?: string; quarter?: string } => {
  const lowerMessage = message.toLowerCase();
  
  // RMR REIT tickers and company names
  const reitCompanies = {
    'opi': ['opi', 'office properties income trust', 'office properties'],
    'sir': ['sir', 'service properties trust', 'service properties'],
    'gov': ['gov', 'government properties income trust', 'government properties'],
    'ilpt': ['ilpt', 'industrial logistics properties trust', 'industrial logistics'],
    'shr': ['shr', 'senior housing properties trust', 'senior housing'],
    'svc': ['svc', 'service properties trust']
  };
  
  // Earnings-related keywords
  const earningsKeywords = [
    'earnings', 'financial results', 'quarterly results', 'earnings report',
    'financial report', 'q1', 'q2', 'q3', 'q4', 'quarter', 'results',
    'revenue', 'ffo', 'funds from operations', 'dividend', 'occupancy'
  ];
  
  // Check if message contains earnings keywords
  const hasEarningsKeywords = earningsKeywords.some(keyword => 
    lowerMessage.includes(keyword)
  );
  
  if (!hasEarningsKeywords) {
    return { isEarningsQuery: false };
  }
  
  // Find which REIT company is mentioned
  let detectedTicker: string | undefined;
  for (const [ticker, aliases] of Object.entries(reitCompanies)) {
    if (aliases.some(alias => lowerMessage.includes(alias))) {
      detectedTicker = ticker.toUpperCase();
      break;
    }
  }
  
  // Extract quarter information if present
  let quarter: string | undefined;
  const quarterMatch = lowerMessage.match(/q[1-4]|quarter\s*[1-4]|first quarter|second quarter|third quarter|fourth quarter/);
  if (quarterMatch) {
    const match = quarterMatch[0];
    if (match.includes('first') || match.includes('q1') || match.includes('quarter 1')) quarter = 'Q1';
    else if (match.includes('second') || match.includes('q2') || match.includes('quarter 2')) quarter = 'Q2';
    else if (match.includes('third') || match.includes('q3') || match.includes('quarter 3')) quarter = 'Q3';
    else if (match.includes('fourth') || match.includes('q4') || match.includes('quarter 4')) quarter = 'Q4';
  }
  
  return {
    isEarningsQuery: true,
    ticker: detectedTicker,
    quarter
  };
};

export const sendMessage = async (
  message: string,
  user: User,
  conversationHistory: ChatMessage[]
): Promise<ChatResponse> => {
  try {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

    // First, check if this is an earnings query
    const earningsQuery = detectEarningsQuery(message);
    
    if (earningsQuery.isEarningsQuery && earningsQuery.ticker) {
      console.log('🎯 Detected earnings query:', earningsQuery);
      
      const earningsReport = findEarningsReport(earningsQuery.ticker);
      
      if (earningsReport) {
        console.log('✅ Found earnings report:', earningsReport);
        return {
          message: formatEarningsForChat(earningsReport),
          confidence: 0.95,
          sources: [`${earningsReport.companyName} Investor Relations`],
          earningsReport: earningsReport, // Pass the full report for special rendering
          suggestedActions: [
            {
              label: 'View Full Presentation',
              action: 'link',
              data: { url: earningsReport.presentationUrl }
            },
            {
              label: 'Visit Investor Relations',
              action: 'link', 
              data: { url: earningsReport.webcastUrl }
            }
          ]
        };
      } else {
        // REIT recognized but no earnings data available
        return {
          message: `I recognize you're asking about ${earningsQuery.ticker} earnings, but I don't have the latest financial results available yet. 

**For the most current ${earningsQuery.ticker} earnings information, please visit:**
• **Investor Relations:** https://www.${earningsQuery.ticker.toLowerCase()}reit.com/investors
• **SEC Filings:** Recent 10-Q and 8-K forms
• **Conference Calls:** Live and archived earnings calls

**I can help with other questions about:**
• IT support and technical issues
• General company resources and tools
• ServiceNow ticket creation for personalized assistance`,
          confidence: 0.75,
          sources: ['RMR REIT Information'],
          suggestedActions: [
            {
              label: 'Create ServiceNow Ticket',
              action: 'create_ticket',
              data: { 
                type: 'incident',
                category: 'Information Request',
                urgency: 'low',
                question: message
              }
            }
          ]
        };
      }
    }

    // If not an earnings query, continue with standard FAQ search
    const searchResults = searchFAQs(message);
    
    if (searchResults.length > 0) {
      const bestMatch = searchResults[0]; // Already sorted by priority
      const confidence = bestMatch.priority === 1 ? 0.95 : bestMatch.priority === 2 ? 0.85 : 0.75;
      
      return {
        message: bestMatch.answer,
        confidence: confidence,
        sources: [`RMR Connect - ${bestMatch.category}`],
        suggestedActions: [
          {
            label: 'Was this helpful?',
            action: 'search',
            data: { category: bestMatch.category }
          }
        ]
      };
    }

    // Fallback response with ServiceNow ticket creation option
    return {
      message: `I'm not sure about that specific question, but I can help you get the answer you need.

**I can help with:**
• Password reset and login issues
• Outlook setup and out of office messages  
• VPN connection troubleshooting
• Yardi approvals and workflows
• Time off requests and company holidays
• Vendor setup for payments
• Software installation requests

If you need additional assistance, I can create a ServiceNow ticket for personalized support from our IT team.`,
      confidence: 0.3,
      sources: ['General IT Support'],
      suggestedActions: [
        {
          label: 'Create ServiceNow Ticket',
          action: 'create_ticket',
          data: { 
            type: 'incident',
            category: 'General IT Support',
            urgency: 'medium',
            question: message
          }
        },
        {
          label: 'Call IT Support',
          action: 'link',
          data: { phone: '5555' }
        },
        {
          label: 'Browse ServiceNow',
          action: 'link',
          data: { url: 'https://rmr.service-now.com' }
        }
      ]
    };

  } catch (error) {
    console.error('Error in sendMessage:', error);
    throw new Error('Failed to process message');
  }
};

export const getQuickLinks = async (department: string) => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return QUICK_LINKS[department] || QUICK_LINKS['IT'];
  } catch (error) {
    console.error('Error getting quick links:', error);
    return [];
  }
};

export const submitFeedback = async (
  messageId: string,
  helpful: boolean,
  userId: string,
  feedback?: string
) => {
  try {
    // In production, this would save to SharePoint or analytics service
    console.log('Feedback submitted:', {
      messageId,
      helpful,
      userId,
      feedback,
      timestamp: new Date()
    });

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return { success: true };
  } catch (error) {
    console.error('Error submitting feedback:', error);
    throw error;
  }
};

export const createServiceNowTicket = async (
  user: User,
  issue: string,
  category: string = 'General IT Support',
  urgency: 'low' | 'medium' | 'high' = 'medium'
) => {
  try {
    // Use the new ServiceNow API
    const result = await createTicket(user, issue);
    return result;
  } catch (error) {
    console.error('Error creating ServiceNow ticket:', error);
    return {
      success: false,
      message: `Sorry, I couldn't create a ServiceNow ticket right now. Please try:

• Calling IT support at extension 5555
• Visiting https://rmr.service-now.com directly
• Emailing itsupport@rmr.com

Your question: "${issue}"`
    };
  }
};

export const escalateToHuman = async (
  conversationHistory: ChatMessage[],
  user: User,
  urgency: 'low' | 'medium' | 'high' = 'medium'
) => {
  try {
    // Create ServiceNow ticket
    const ticket = {
      short_description: 'Chat escalation from RMR Assistant',
      description: `User ${user.name} (${user.email}) escalated from chat assistant.

Conversation history:
${conversationHistory.map(msg => `${msg.type}: ${msg.content}`).join('\n')}`,
      urgency,
      category: 'IT Support',
      caller_id: user.email
    };

    // Simulate ServiceNow API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const ticketNumber = `INC${Math.floor(Math.random() * 1000000).toString().padStart(7, '0')}`;
    
    return {
      success: true,
      ticketNumber,
      message: `I've created ticket ${ticketNumber} for you. An IT specialist will contact you within 2 hours. You can track your ticket in ServiceNow.`
    };
  } catch (error) {
    console.error('Error escalating to human:', error);
    throw error;
  }
};
