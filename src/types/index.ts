// Core types for the RMR Internal Assistant

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  role: 'employee' | 'admin' | 'it_staff';
  isActive: boolean;
  lastLogin?: Date;
}

export interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'assistant' | 'system';
  timestamp: Date;
  userId?: string;
  metadata?: {
    confidence?: number;
    sources?: string[];
    category?: string;
  };
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  department: string;
  tags: string[];
  richContent?: {
    images?: string[];
    videos?: string[];
    stepByStep?: string[];
  };
  relatedLinks?: ResourceLink[];
  views: number;
  helpful: number;
  notHelpful: number;
  lastUpdated: Date;
  createdBy: string;
}

export interface ResourceLink {
  id: string;
  title: string;
  url: string;
  description: string;
  type: 'internal' | 'external' | 'sharepoint' | 'application';
  category: string;
  department: string;
  isQuickLink: boolean;
  iconUrl?: string;
}

export interface KnowledgeBaseEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  department: string;
  keywords: string[];
  priority: number;
  isActive: boolean;
  lastUpdated: Date;
  source: 'sharepoint' | 'manual' | 'import';
}

export interface ChatSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  messages: ChatMessage[];
  satisfaction?: number; // 1-5 rating
  feedback?: string;
  resolved: boolean;
  escalated?: boolean;
  ticketId?: string; // ServiceNow ticket ID if escalated
}

export interface Analytics {
  totalSessions: number;
  totalMessages: number;
  averageSessionDuration: number;
  topQuestions: Array<{
    question: string;
    count: number;
    category: string;
  }>;
  userSatisfaction: number;
  resolutionRate: number;
  escalationRate: number;
  departmentUsage: Record<string, number>;
  timeOfDayUsage: Record<string, number>;
}

export interface ServiceNowTicket {
  id: string;
  number: string;
  shortDescription: string;
  description: string;
  category: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  priority: 'low' | 'medium' | 'high' | 'critical';
  state: 'new' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SharePointConfig {
  siteUrl: string;
  listId: string;
  clientId: string;
  tenantId: string;
}

export interface AppConfig {
  environment: 'development' | 'staging' | 'production';
  apiBaseUrl: string;
  sharepoint: SharePointConfig;
  serviceNow: {
    instanceUrl: string;
    apiVersion: string;
  };
  features: {
    analytics: boolean;
    adminPanel: boolean;
    offlineMode: boolean;
    fileUpload: boolean;
  };
}

export interface ChatWidgetState {
  isOpen: boolean;
  isMinimized: boolean;
  hasUnreadMessages: boolean;
  position: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export interface AdminPermissions {
  canEditFAQ: boolean;
  canViewAnalytics: boolean;
  canManageUsers: boolean;
  canExportData: boolean;
  canManageResources: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface SearchResult {
  type: 'faq' | 'resource' | 'knowledge';
  item: FAQItem | ResourceLink | KnowledgeBaseEntry;
  relevanceScore: number;
  matchedTerms: string[];
}

export interface ChatResponse {
  message: string;
  confidence: number;
  sources: string[];
  suggestedActions?: Array<{
    label: string;
    action: 'search' | 'link' | 'escalate' | 'create_ticket';
    data?: any;
  }>;
  relatedFAQs?: FAQItem[];
  earningsReport?: {
    companyName: string;
    ticker: string;
    quarter: string;
    reportDate: string;
    keyMetrics: {
      revenue: string;
      netIncome: string;
      ffoPerShare: string;
      navPerShare: string;
      occupancyRate: string;
      dividendPerShare: string;
    };
    highlights: string[];
    managementCommentary: string;
    outlook: string;
    presentationUrl?: string;
    webcastUrl?: string;
    additionalInfo?: {
      [key: string]: string;
    };
  };
}

// ServiceNow Catalog types
export interface CatalogItem {
  sys_id: string;
  name: string;
  short_description: string;
  description: string;
  category: string;
  active: boolean;
}

export interface CatalogCategory {
  sys_id: string;
  title: string;
  description: string;
  parent: string;
  active: boolean;
}
