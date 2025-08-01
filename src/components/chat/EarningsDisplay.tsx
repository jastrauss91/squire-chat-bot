import React from 'react';
import { ExternalLink, TrendingUp, TrendingDown, Building, Calendar, DollarSign } from 'lucide-react';

interface EarningsReport {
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

interface EarningsDisplayProps {
  report: EarningsReport;
}

const EarningsDisplay: React.FC<EarningsDisplayProps> = ({ report }) => {
  const formatMetricValue = (value: string) => {
    if (value === 'N/A' || !value) {
      return <span className="text-gray-500 italic">Not Available</span>;
    }
    return value;
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'revenue':
      case 'netIncome':
        return <DollarSign className="w-4 h-4 text-green-600" />;
      case 'occupancyRate':
        return <Building className="w-4 h-4 text-blue-600" />;
      default:
        return <TrendingUp className="w-4 h-4 text-rmr-primary" />;
    }
  };

  const isNegativeValue = (value: string): boolean => {
    return value.includes('-') && value.includes('$');
  };

  return (
    <div className="bg-white rounded-lg border shadow-sm p-6 max-w-4xl">
      {/* Header */}
      <div className="border-b pb-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {report.companyName}
            </h2>
            <div className="flex items-center space-x-4 mt-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-rmr-primary text-white">
                {report.ticker}
              </span>
              <span className="text-gray-600 font-medium">{report.quarter}</span>
              <div className="flex items-center text-gray-500">
                <Calendar className="w-4 h-4 mr-1" />
                <span className="text-sm">{report.reportDate}</span>
              </div>
            </div>
          </div>
          {report.additionalInfo?.stockPrice && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                ${report.additionalInfo.stockPrice}
              </div>
              <div className="text-sm text-gray-500">Current Price</div>
            </div>
          )}
        </div>
      </div>

      {/* Key Financial Metrics */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Financial Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(report.keyMetrics).map(([key, value]) => (
            <div key={key} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {getMetricIcon(key)}
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                </div>
                {isNegativeValue(value) && (
                  <TrendingDown className="w-4 h-4 text-red-500" />
                )}
              </div>
              <div className={`text-lg font-bold mt-2 ${
                isNegativeValue(value) ? 'text-red-600' : 'text-gray-900'
              }`}>
                {formatMetricValue(value)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Financial Info */}
      {report.additionalInfo && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(report.additionalInfo)
              .filter(([key]) => !['stockPrice', 'managedBy', 'conferenceCall', 'investorContact'].includes(key))
              .map(([key, value]) => (
                <div key={key} className="bg-blue-50 rounded-lg p-3">
                  <div className="text-xs font-medium text-blue-700 uppercase tracking-wide mb-1">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className={`text-sm font-semibold ${
                    value.includes('-') && (value.includes('%') || value.includes('$')) 
                      ? 'text-red-600' 
                      : 'text-blue-900'
                  }`}>
                    {value}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Key Highlights */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Highlights</h3>
        <div className="bg-green-50 rounded-lg p-4">
          <ul className="space-y-2">
            {report.highlights.map((highlight, index) => (
              <li key={index} className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-gray-700">{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Management Commentary */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Management Commentary</h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-700 italic leading-relaxed">
            "{report.managementCommentary}"
          </p>
        </div>
      </div>

      {/* Outlook */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Outlook</h3>
        <div className="bg-blue-50 rounded-lg p-4">
          <p className="text-gray-700 leading-relaxed">
            {report.outlook}
          </p>
        </div>
      </div>

      {/* Action Links */}
      <div className="flex flex-wrap gap-3 pt-4 border-t">
        {report.presentationUrl && (
          <a
            href={report.presentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-rmr-primary text-white rounded-lg hover:bg-rmr-primary/90 transition-colors"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View Earnings Presentation
          </a>
        )}
        {report.webcastUrl && (
          <a
            href={report.webcastUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Investor Relations
          </a>
        )}
        {report.additionalInfo?.conferenceCall && (
          <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
            <Calendar className="w-4 h-4 mr-2" />
            Conference Call: {report.additionalInfo.conferenceCall}
          </div>
        )}
      </div>

      {/* Contact Information */}
      {report.additionalInfo?.investorContact && (
        <div className="mt-4 pt-4 border-t bg-gray-50 rounded-lg p-3">
          <div className="text-xs font-medium text-gray-700 mb-1">INVESTOR CONTACT</div>
          <div className="text-sm text-gray-600">{report.additionalInfo.investorContact}</div>
        </div>
      )}
    </div>
  );
};

export default EarningsDisplay;
