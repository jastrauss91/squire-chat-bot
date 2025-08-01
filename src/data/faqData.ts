// FAQ Knowledge Base for Squire
export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  priority: number;
  lastUpdated: Date;
}

export const faqData: FAQItem[] = [
  // Password & Login Issues
  {
    id: 'pwd-001',
    question: 'How do I reset my password?',
    answer: `To reset your password:
1. Go to https://reitmr.sharepoint.com/sites/rmrconnect
2. Click "Forgot Password" 
3. Enter your email address (@rmr.com)
4. Check your email for reset instructions
5. Follow the link and create a new password

Password Requirements:
• At least 8 characters
• Include uppercase and lowercase letters
• Include at least one number
• Include at least one special character

Need immediate help? Call IT at extension 5555.`,
    category: 'Authentication',
    keywords: ['password', 'reset', 'login', 'forgot', 'password reset', 'can\'t login'],
    priority: 1,
    lastUpdated: new Date('2025-07-15')
  },
  {
    id: 'pwd-002',
    question: 'My account is locked, what should I do?',
    answer: `If your account is locked:
1. Wait 15 minutes for automatic unlock
2. Try logging in again with correct credentials
3. If still locked, call IT at extension 5555
4. Have your employee ID ready

Common causes:
• Multiple failed login attempts
• Password expired
• Account security policy triggered

For immediate unlock, contact IT support.`,
    category: 'Authentication',
    keywords: ['locked', 'account locked', 'unlock', 'security', 'account', 'locked out'],
    priority: 1,
    lastUpdated: new Date('2025-07-10')
  },

  // Outlook & Email
  {
    id: 'outlook-001',
    question: 'How do I set up an out of office message?',
    answer: `To set up an out of office message in Outlook:

Desktop Outlook:
1. Open Outlook
2. Click File > Automatic Replies (Out of Office)
3. Select "Send automatic replies"
4. Set your date range
5. Type your message for internal and external contacts
6. Click OK

Outlook Web App:
1. Go to outlook.office.com
2. Click Settings (gear icon) > Mail > Automatic replies
3. Turn on automatic replies
4. Set dates and message
5. Save

Mobile App:
1. Open Outlook app
2. Tap your profile picture
3. Tap Settings > Automatic Replies
4. Toggle on and set message`,
    category: 'Email',
    keywords: ['outlook', 'out of office', 'automatic replies', 'email', 'vacation'],
    priority: 2,
    lastUpdated: new Date('2025-07-12')
  },
  {
    id: 'outlook-002',
    question: 'How do I add a shared mailbox?',
    answer: `To add a shared mailbox in Outlook:

1. Open Outlook
2. Click File > Account Settings > Account Settings
3. Select your email account and click Change
4. Click More Settings > Advanced
5. In "Open these additional mailboxes" click Add
6. Type the shared mailbox email address
7. Click OK and restart Outlook

The shared mailbox will appear in your folder list.

Note: You must have permissions to the shared mailbox first. Contact your manager or IT to request access.`,
    category: 'Email',
    keywords: ['shared mailbox', 'outlook', 'email', 'mailbox access', 'shared folder', 'additional mailbox'],
    priority: 3,
    lastUpdated: new Date('2025-07-08')
  },

  // VPN & Network
  {
    id: 'vpn-001',
    question: 'How do I connect to the RMR VPN?',
    answer: `To connect to the RMR VPN:

Windows:
1. Click the network icon in system tray
2. Select "RMR-VPN" from the list
3. Enter your RMR credentials
4. Click Connect

Mac:
1. Open System Preferences > Network
2. Select the VPN connection
3. Enter credentials and connect

Mobile:
1. Open your VPN app
2. Select RMR server location
3. Enter credentials
4. Tap Connect

Troubleshooting:
• Ensure you're not on the office network
• Check your internet connection
• Try disconnecting and reconnecting
• Contact IT at extension 5555 if issues persist`,
    category: 'Network',
    keywords: ['vpn', 'connection', 'network', 'remote', 'access'],
    priority: 2,
    lastUpdated: new Date('2025-07-14')
  },

  // Yardi & Property Management
  {
    id: 'yardi-001',
    question: 'How do approvals work in Yardi?',
    answer: `Yardi Approvals Process:

1. Log into Yardi Voyager at https://yardi.rmr.com
2. Navigate to Accounts Payable > Approval Queue
3. Review pending items assigned to you
4. Click on an item to view details
5. Select "Approve" or "Reject" with comments
6. Submit your decision

Approval Levels:
• Department Manager: Up to $5,000
• Regional Manager: Up to $25,000
• VP/Director: Up to $100,000
• Executive Team: Over $100,000

For questions about approval routing or limits, contact your department manager.`,
    category: 'Yardi',
    keywords: ['yardi', 'approval', 'accounts payable', 'workflow', 'invoices'],
    priority: 2,
    lastUpdated: new Date('2025-07-16')
  },
  {
    id: 'yardi-002',
    question: 'How do I run a rent roll report?',
    answer: `To run a rent roll report in Yardi:

1. Log into Yardi Voyager
2. Go to Reports > Property Reports
3. Select "Rent Roll" from the report list
4. Choose your property/portfolio
5. Set the date range (typically current month)
6. Select format (PDF, Excel, etc.)
7. Click "Run Report"

The report will show:
• Tenant information
• Lease details
• Rent amounts
• Move-in/move-out dates
• Vacancy information

For custom rent roll formats, contact the Accounting team.`,
    category: 'Yardi',
    keywords: ['yardi', 'rent roll', 'report', 'property', 'tenant'],
    priority: 3,
    lastUpdated: new Date('2025-07-11')
  },

  // Time Off & HR
  {
    id: 'hr-001',
    question: 'How do I request time off?',
    answer: `To request time off:

1. Log into ADP Workforce Now at https://workforcenow.adp.com
2. Click "Time Off" in the main menu
3. Select "Request Time Off"
4. Choose the type of leave:
   • Vacation
   • Sick Leave
   • Personal Day
   • Holiday
5. Select your dates
6. Add any notes for your manager
7. Submit the request

Your manager will receive an email notification and must approve the request. You'll get an email confirmation once approved.

Available Time Off:
• Check your balance in ADP under "Time Off Summary"
• Vacation days: Accrued monthly based on tenure
• Sick days: 8 per year
• Personal days: 2 per year`,
    category: 'HR',
    keywords: ['time off', 'vacation', 'sick leave', 'adp', 'request'],
    priority: 2,
    lastUpdated: new Date('2025-07-13')
  },

  // Software & Applications
  {
    id: 'software-001',
    question: 'How do I install software on my work computer?',
    answer: `To install software on your work computer:

Self-Service Options:
1. Open "Software Center" on your desktop
2. Browse available applications
3. Click "Install" on approved software
4. Wait for installation to complete

For software not in Software Center:
1. Submit a request through ServiceNow
2. Include business justification
3. Specify software name and version
4. Your manager must approve the request
5. IT will install after approval

Pre-approved software includes:
• Microsoft Office Suite
• Adobe Reader
• Chrome/Firefox browsers
• Zoom
• Teams

Note: Personal software installation is not permitted on work computers.`,
    category: 'Software',
    keywords: ['software', 'install', 'applications', 'software center', 'request'],
    priority: 3,
    lastUpdated: new Date('2025-07-09')
  },

  // Printer Issues
  {
    id: 'printer-001',
    question: 'My printer is not working, what should I do?',
    answer: `Printer troubleshooting steps:

Basic Steps:
1. Check if printer is powered on and connected
2. Verify paper is loaded and not jammed
3. Check toner/ink levels
4. Try printing a test page

Windows Troubleshooting:
1. Go to Settings > Devices > Printers & scanners
2. Select your printer and click "Manage"
3. Click "Run the troubleshooter"
4. Follow the prompts

Common Solutions:
• Restart the printer (power off 30 seconds, power on)
• Clear any paper jams
• Update printer drivers
• Check network connection for network printers

If issues persist:
• Call IT at extension 5555
• Submit a ServiceNow ticket
• Include printer model and error messages`,
    category: 'Hardware',
    keywords: ['printer', 'printing', 'troubleshooting', 'paper jam', 'toner'],
    priority: 3,
    lastUpdated: new Date('2025-07-07')
  },

  // Company Holidays & Time Off
  {
    id: 'hr-003',
    question: 'What are the company holidays for 2025?',
    answer: `The RMR Group offices will be closed for the following days:

**Company Holidays:**
1. New Year's Day – Wednesday, January 1, 2025
2. Martin Luther King, Jr. Day – Monday, January 20, 2025
3. President's Day – Monday, February 17, 2025
4. Good Friday – Friday, April 18, 2025
5. Memorial Day – Monday, May 26, 2025
6. Juneteenth National Independence Day – Thursday, June 19, 2025
7. Independence Day – Friday, July 4, 2025
8. Labor Day – Monday, September 1, 2025
9. Thanksgiving Day – Thursday, November 27, 2025
10. Day after Thanksgiving – Friday, November 28, 2025
11. Christmas Day – Thursday, December 25, 2025

**Early Closure Days:**
The RMR Group offices will close at 2:00pm the business day before: New Year's Day, Memorial Day, Independence Day, Labor Day, Thanksgiving Day, Christmas Day.

**Floating Holiday:**
Additionally, employees hired before October 1 will have one floating holiday to be used with manager's approval on a day of their choice. If it is not used during the calendar year it will be forfeited. We hope this will accommodate individual needs and allow employees to take an additional holiday that is important to them.

For questions about time off policies or to request vacation days, contact HR at hr@rmr.com or use the ADP portal.`,
    category: 'HR',
    keywords: ['holidays', 'vacation', 'time off', 'christmas', 'thanksgiving', 'new year', 'memorial day', 'labor day', 'independence day', 'juneteenth', 'good friday', 'floating holiday', 'company holidays', 'holiday schedule'],
    priority: 2,
    lastUpdated: new Date('2025-07-31')
  },
  {
    id: 'hr-004',
    question: 'When are the upcoming holidays this year?',
    answer: `**Upcoming RMR Group Holidays in 2025:**

**Remaining 2025 Holidays:**
• Labor Day - Monday, September 1, 2025
• Thanksgiving Day - Thursday, November 27, 2025
• Day after Thanksgiving - Friday, November 28, 2025
• Christmas Day - Thursday, December 25, 2025

**Holiday Policy Reminders:**
• All company offices are closed on observed holidays
• The RMR Group offices will close at 2:00pm the business day before: New Year's Day, Memorial Day, Independence Day, Labor Day, Thanksgiving Day, Christmas Day
• Holiday pay is provided for eligible employees
• Employees hired before October 1 have one floating holiday to be used with manager's approval

For complete holiday calendar, visit RMR Connect or contact HR.`,
    category: 'HR',
    keywords: ['upcoming holidays', 'next holiday', 'holiday calendar', 'christmas', 'thanksgiving', 'labor day', 'early closure'],
    priority: 2,
    lastUpdated: new Date('2025-07-31')
  },
  {
    id: 'hr-005',
    question: 'Is the office closed on Christmas Eve and the day after Thanksgiving?',
    answer: `**Christmas Eve (December 24, 2025):**
Christmas Eve is NOT a company holiday. The office will be open with normal business hours. However, the office will close at 2:00pm on Wednesday, December 24 (the business day before Christmas Day).

**Day After Thanksgiving (November 28, 2025):**
Yes! The day after Thanksgiving (Friday, November 28, 2025) is a full company holiday - all offices are closed. This creates a 4-day Thanksgiving weekend for all employees, and holiday pay is provided for eligible employees.

**Early Closure Schedule:**
The RMR Group offices will close at 2:00pm the business day before: New Year's Day, Memorial Day, Independence Day, Labor Day, Thanksgiving Day, and Christmas Day.

For questions about holiday pay eligibility, contact HR at hr@rmr.com.`,
    category: 'HR',
    keywords: ['christmas eve', 'day after thanksgiving', 'black friday', 'thanksgiving weekend', 'holiday pay', 'office closed', 'early closure'],
    priority: 2,
    lastUpdated: new Date('2025-07-31')
  },
  {
    id: 'hr-006',
    question: 'How do I request time off or vacation days?',
    answer: `To request time off at RMR Group:

**ADP Workforce Portal:**
1. Log into ADP at https://workforcenow.adp.com
2. Navigate to "Time Off" section
3. Select "Request Time Off"
4. Choose dates and time off type
5. Submit for manager approval

**Time Off Types:**
• Vacation Time (PTO)
• Sick Leave
• Personal Days
• Floating Holidays
• FMLA (if eligible)

**Important Notes:**
• Submit requests at least 2 weeks in advance
• Peak blackout periods may apply (check with manager)
• Holiday weeks may require earlier approval
• Emergency sick leave can be reported by phone

**Need Help?**
• Manager approval required for all requests
• HR questions: hr@rmr.com
• ADP technical issues: Call IT at extension 5555

Check your available balance in ADP before requesting time off.`,
    category: 'HR',
    keywords: ['vacation request', 'time off request', 'pto', 'sick leave', 'adp', 'request time off', 'personal days', 'floating holidays', 'vacation days'],
    priority: 2,
    lastUpdated: new Date('2025-07-23')
  }
];

// Function to normalize text for better matching (handles plurals, possessives, common variations)
const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/[''`]/g, '') // Remove apostrophes (holiday's -> holidays, don't -> dont)
    .replace(/s$/, '') // Remove trailing 's' for plurals (holidays -> holiday)
    .replace(/ies$/, 'y') // Handle -ies endings (policies -> policy)
    .replace(/es$/, '') // Handle -es endings (aches -> ache)
    .replace(/ing$/, '') // Handle -ing endings (printing -> print)
    .replace(/ed$/, '') // Handle -ed endings (locked -> lock)
    .replace(/er$/, '') // Handle -er endings (printer -> print)
    .trim();
};

// Function to search FAQs with improved fuzzy matching and better relevance scoring
export const searchFAQs = (query: string): FAQItem[] => {
  const lowercaseQuery = query.toLowerCase();
  const normalizedQuery = normalizeText(query);
  const queryWords = lowercaseQuery.split(/\s+/).filter(word => word.length > 2);
  const normalizedQueryWords = queryWords.map(word => normalizeText(word));
  
  const results = faqData.map(faq => {
    let score = 0;
    let matches = [];
    
    // Direct question matches (highest weight)
    const questionMatch = faq.question.toLowerCase().includes(lowercaseQuery);
    if (questionMatch) {
      score += 100;
      matches.push('question-exact');
    }
    
    // Normalized question matches
    const normalizedQuestion = normalizeText(faq.question);
    const normalizedQuestionMatch = normalizedQuestion.includes(normalizedQuery);
    if (normalizedQuestionMatch && !questionMatch) {
      score += 80;
      matches.push('question-normalized');
    }
    
    // Check for multi-word phrase matches in content
    const answerLower = faq.answer.toLowerCase();
    const phraseInAnswer = answerLower.includes(lowercaseQuery);
    if (phraseInAnswer) {
      score += 60;
      matches.push('phrase-in-answer');
    }
    
    // Multiple keyword matches (higher weight for multiple matches)
    let keywordMatchCount = 0;
    let exactKeywordMatches = 0;
    
    const keywordMatches = faq.keywords.filter(keyword => {
      const normalizedKeyword = normalizeText(keyword);
      
      // Check for exact matches first (highest priority)
      if (lowercaseQuery.includes(keyword.toLowerCase()) || 
          keyword.toLowerCase().includes(lowercaseQuery)) {
        exactKeywordMatches++;
        return true;
      }
      
      // Check for normalized matches
      if (normalizedQuery.includes(normalizedKeyword) || 
          normalizedKeyword.includes(normalizedQuery)) {
        return true;
      }
      
      // Word-level matching
      return queryWords.some(word => {
        const normalizedWord = normalizeText(word);
        return (
          keyword.toLowerCase().includes(word) || 
          word.includes(keyword.toLowerCase()) ||
          normalizedKeyword.includes(normalizedWord) ||
          normalizedWord.includes(normalizedKeyword)
        );
      });
    });
    
    keywordMatchCount = keywordMatches.length;
    
    if (keywordMatchCount > 0) {
      // Exact keyword matches get much higher scores
      score += exactKeywordMatches * 40;
      // Other keyword matches
      score += (keywordMatchCount - exactKeywordMatches) * 15;
      matches.push(`keywords-${keywordMatchCount}-exact-${exactKeywordMatches}`);
    }
    
    // Answer content matches (medium weight)
    const normalizedAnswer = normalizeText(faq.answer);
    const normalizedAnswerMatch = normalizedAnswer.includes(normalizedQuery);
    if (normalizedAnswerMatch && !phraseInAnswer) {
      score += 20;
      matches.push('answer-normalized');
    }
    
    // Individual word matching (lowest weight, only if no better matches found)
    if (score === 0) {
      const wordMatch = normalizedQueryWords.some(normalizedWord => {
        return (
          normalizedQuestion.includes(normalizedWord) ||
          normalizedAnswer.includes(normalizedWord) ||
          faq.keywords.some(keyword => {
            const normalizedKeyword = normalizeText(keyword);
            return normalizedKeyword.includes(normalizedWord) && normalizedWord.length > 3;
          })
        );
      });
      
      if (wordMatch) {
        score += 5;
        matches.push('word-match');
      }
    }
    
    // Small priority bonus (don't let it dominate)
    if (score > 0) {
      const priorityBonus = faq.priority === 1 ? 3 : faq.priority === 2 ? 2 : 1;
      score += priorityBonus;
    }
    
    return {
      faq,
      score,
      matches,
      keywordMatchCount,
      exactKeywordMatches
    };
  })
  .filter(result => result.score > 0)
  .sort((a, b) => {
    // Sort by score first, then by priority
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.faq.priority - b.faq.priority;
  });
  
  // Debug logging for search results
  if (results.length > 0) {
    console.log(`Search for "${query}" found ${results.length} results:`);
    results.slice(0, 3).forEach((result, index) => {
      console.log(`${index + 1}. ${result.faq.question} (Score: ${result.score}, Matches: ${result.matches.join(', ')})`);
    });
  }
  
  // Return only the FAQ items
  return results.map(result => result.faq);
};

// Function to get FAQs by category
export const getFAQsByCategory = (category: string): FAQItem[] => {
  return faqData.filter(faq => faq.category === category);
};

// Get all categories
export const getCategories = (): string[] => {
  return [...new Set(faqData.map(faq => faq.category))];
};
