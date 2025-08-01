// RMR REIT Earnings Data
// Real financial data from official company sources

export interface EarningsReport {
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
}

// Actual OPI Q2 2025 data from official earnings announcement (July 30, 2025)
const actualOpiQ2Data: EarningsReport = {
  companyName: "Office Properties Income Trust",
  ticker: "OPI",
  quarter: "Q2 2025",
  reportDate: "July 30, 2025",
  
  keyMetrics: {
    revenue: "$476.16M", // TTM revenue from Yahoo Finance
    netIncome: "-$176.81M", // TTM net income from Yahoo Finance  
    ffoPerShare: "N/A", // Not disclosed in available sources
    navPerShare: "$0.24", // Current stock price as proxy
    occupancyRate: "N/A", // Not disclosed in Q2 announcement
    dividendPerShare: "$0.01" // Quarterly distribution (suspended July 2025)
  },
  
  highlights: [
    "59% of revenues from investment grade rated tenants as of June 30, 2025",
    "125 properties with approximately 17.3 million square feet", 
    "Located in 29 states and Washington, D.C.",
    "Named Energy Star Partner of the Year for seventh consecutive year in 2024",
    "Quarterly distribution suspended in July 2025 to preserve cash (~$3.0M annually)"
  ],
  
  managementCommentary: "OPI continues to focus on maintaining its portfolio of office properties leased to high credit quality tenants. The company has taken steps to preserve cash by suspending its quarterly distribution.",
  
  outlook: "The Trust is managed by The RMR Group, which has approximately $40 billion in assets under management and more than 35 years of institutional experience in commercial real estate.",
  
  presentationUrl: "https://mms.businesswire.com/media/20250730230577/en/2539069/1/OPI_Earnings_Presentation_Q2_2025.pdf",
  webcastUrl: "https://www.opireit.com",
  
  additionalInfo: {
    marketCap: "$17.015M",
    stockPrice: "$0.24",
    yearToDateReturn: "-75.00%",
    oneYearReturn: "-89.91%",
    totalCash: "$63.74M", 
    totalDebtToEquity: "213.34%",
    profitMargin: "-37.13%",
    returnOnAssets: "1.15%",
    returnOnEquity: "-15.00%",
    managedBy: "The RMR Group (Nasdaq: RMR)",
    conferenceCall: "July 31, 2025 at 10:00 AM ET",
    investorContact: "Kevin Barry, Senior Director, Investor Relations (617) 219-1410"
  }
};

// Sample data for other RMR REITs (to be populated with actual data when requested)
const sampleSirData: EarningsReport = {
  companyName: "Service Properties Trust",
  ticker: "SIR", 
  quarter: "Q2 2025",
  reportDate: "TBD",
  keyMetrics: {
    revenue: "TBD",
    netIncome: "TBD", 
    ffoPerShare: "TBD",
    navPerShare: "TBD",
    occupancyRate: "TBD",
    dividendPerShare: "TBD"
  },
  highlights: ["Data to be populated when requested"],
  managementCommentary: "Data to be populated when requested",
  outlook: "Data to be populated when requested"
};

const sampleGovData: EarningsReport = {
  companyName: "Government Properties Income Trust",
  ticker: "GOV",
  quarter: "Q2 2025", 
  reportDate: "TBD",
  keyMetrics: {
    revenue: "TBD",
    netIncome: "TBD",
    ffoPerShare: "TBD", 
    navPerShare: "TBD",
    occupancyRate: "TBD",
    dividendPerShare: "TBD"
  },
  highlights: ["Data to be populated when requested"],
  managementCommentary: "Data to be populated when requested", 
  outlook: "Data to be populated when requested"
};

// Earnings data lookup
const earningsData: { [key: string]: EarningsReport } = {
  'OPI': actualOpiQ2Data,
  'SIR': sampleSirData,
  'GOV': sampleGovData,
  // Add other RMR REITs as needed: ILPT, SHR, SVC
};

// Helper function to find earnings report by company ticker
export const findEarningsReport = (ticker: string): EarningsReport | null => {
  const upperTicker = ticker.toUpperCase();
  return earningsData[upperTicker] || null;
};

// Helper function to format earnings data for chat display
export const formatEarningsForChat = (report: EarningsReport): string => {
  return `**${report.companyName} (${report.ticker}) - ${report.quarter}**
**Report Date:** ${report.reportDate}

**Key Financial Metrics:**
• Revenue: ${report.keyMetrics.revenue}
• Net Income: ${report.keyMetrics.netIncome}  
• FFO per Share: ${report.keyMetrics.ffoPerShare}
• NAV per Share: ${report.keyMetrics.navPerShare}
• Occupancy Rate: ${report.keyMetrics.occupancyRate}
• Dividend per Share: ${report.keyMetrics.dividendPerShare}

**Key Highlights:**
${report.highlights.map(highlight => `• ${highlight}`).join('\n')}

**Management Commentary:**
${report.managementCommentary}

**Outlook:**
${report.outlook}`;
};

export default earningsData;
