// Analytics and reporting data for Squire
export interface ChatAnalytics {
  id: string;
  userId: string;
  userName: string;
  department: string;
  timestamp: Date;
  messageCount: number;
  sessionDuration: number; // in minutes
  topicsDiscussed: string[];
  satisfactionRating?: number; // 1-5 scale
  resolved: boolean;
  escalatedToIT: boolean;
}

export interface PopularTopics {
  topic: string;
  category: string;
  count: number;
  trend: 'up' | 'down' | 'stable';
  avgResolutionTime: number; // in minutes
}

export interface UsageStats {
  totalSessions: number;
  totalUsers: number;
  avgSessionDuration: number;
  resolutionRate: number;
  satisfactionScore: number;
  peakUsageHours: number[];
  topDepartments: { department: string; usage: number }[];
}

// Sample analytics data
export const chatAnalytics: ChatAnalytics[] = [
  {
    id: 'session-001',
    userId: 'emp-002',
    userName: 'Jane Smith',
    department: 'Property Management',
    timestamp: new Date('2025-07-22T09:15:00'),
    messageCount: 5,
    sessionDuration: 8,
    topicsDiscussed: ['password reset', 'Yardi access'],
    satisfactionRating: 5,
    resolved: true,
    escalatedToIT: false
  },
  {
    id: 'session-002',
    userId: 'emp-005',
    userName: 'Emily Rodriguez',
    department: 'Accounting',
    timestamp: new Date('2025-07-22T10:30:00'),
    messageCount: 3,
    sessionDuration: 5,
    topicsDiscussed: ['expense reports', 'Concur'],
    satisfactionRating: 4,
    resolved: true,
    escalatedToIT: false
  },
  {
    id: 'session-003',
    userId: 'emp-010',
    userName: 'Chris Martinez',
    department: 'Leasing',
    timestamp: new Date('2025-07-22T11:45:00'),
    messageCount: 8,
    sessionDuration: 15,
    topicsDiscussed: ['VPN connection', 'printer issues'],
    satisfactionRating: 3,
    resolved: false,
    escalatedToIT: true
  },
  {
    id: 'session-004',
    userId: 'emp-007',
    userName: 'Lisa Thompson',
    department: 'HR',
    timestamp: new Date('2025-07-22T13:20:00'),
    messageCount: 4,
    sessionDuration: 6,
    topicsDiscussed: ['time off request', 'ADP'],
    satisfactionRating: 5,
    resolved: true,
    escalatedToIT: false
  },
  {
    id: 'session-005',
    userId: 'emp-003',
    userName: 'Mike Johnson',
    department: 'Property Management',
    timestamp: new Date('2025-07-22T14:10:00'),
    messageCount: 6,
    sessionDuration: 10,
    topicsDiscussed: ['Yardi reports', 'approval workflow'],
    satisfactionRating: 4,
    resolved: true,
    escalatedToIT: false
  }
];

// Popular topics data
export const popularTopics: PopularTopics[] = [
  {
    topic: 'Password Reset',
    category: 'Authentication',
    count: 45,
    trend: 'down',
    avgResolutionTime: 3
  },
  {
    topic: 'Yardi Access',
    category: 'Property Management',
    count: 38,
    trend: 'stable',
    avgResolutionTime: 5
  },
  {
    topic: 'VPN Connection',
    category: 'Network',
    count: 32,
    trend: 'up',
    avgResolutionTime: 8
  },
  {
    topic: 'Outlook Setup',
    category: 'Email',
    count: 28,
    trend: 'stable',
    avgResolutionTime: 7
  },
  {
    topic: 'Time Off Requests',
    category: 'HR',
    count: 25,
    trend: 'down',
    avgResolutionTime: 4
  },
  {
    topic: 'Printer Issues',
    category: 'Hardware',
    count: 22,
    trend: 'up',
    avgResolutionTime: 12
  },
  {
    topic: 'Software Installation',
    category: 'Software',
    count: 20,
    trend: 'stable',
    avgResolutionTime: 15
  },
  {
    topic: 'Expense Reports',
    category: 'Finance',
    count: 18,
    trend: 'down',
    avgResolutionTime: 6
  }
];

// Usage statistics
export const usageStats: UsageStats = {
  totalSessions: 234,
  totalUsers: 156,
  avgSessionDuration: 8.5,
  resolutionRate: 85.2,
  satisfactionScore: 4.3,
  peakUsageHours: [9, 10, 11, 14, 15], // Hours of the day (24-hour format)
  topDepartments: [
    { department: 'Property Management', usage: 35 },
    { department: 'Accounting', usage: 28 },
    { department: 'IT', usage: 15 },
    { department: 'HR', usage: 12 },
    { department: 'Leasing', usage: 10 }
  ]
};

// Functions for analytics
export const getAnalyticsByDateRange = (startDate: Date, endDate: Date): ChatAnalytics[] => {
  return chatAnalytics.filter(session => 
    session.timestamp >= startDate && session.timestamp <= endDate
  );
};

export const getAnalyticsByDepartment = (department: string): ChatAnalytics[] => {
  return chatAnalytics.filter(session => session.department === department);
};

export const getTopIssues = (limit: number = 10): PopularTopics[] => {
  return popularTopics
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

export const getEscalationRate = (): number => {
  const totalSessions = chatAnalytics.length;
  const escalatedSessions = chatAnalytics.filter(session => session.escalatedToIT).length;
  return (escalatedSessions / totalSessions) * 100;
};

export const getAvgSatisfactionByDepartment = () => {
  const deptStats: { [key: string]: { total: number; count: number } } = {};
  
  chatAnalytics.forEach(session => {
    if (session.satisfactionRating) {
      if (!deptStats[session.department]) {
        deptStats[session.department] = { total: 0, count: 0 };
      }
      deptStats[session.department].total += session.satisfactionRating;
      deptStats[session.department].count += 1;
    }
  });

  return Object.entries(deptStats).map(([dept, stats]) => ({
    department: dept,
    avgSatisfaction: stats.total / stats.count
  }));
};
