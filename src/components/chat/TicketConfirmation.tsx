import React, { useState } from 'react';
import { ServiceApplicationAutoComplete } from './ServiceApplicationAutoComplete';

interface BusinessService {
  sys_id: string;
  name: string;
  display_name: string;
}

interface TicketConfirmationProps {
  ticketType: 'incident' | 'access' | 'onboarding';
  userName: string;
  userQuestion: string;
  onConfirm: (additionalInfo: AdditionalTicketInfo) => void;
  onCancel: () => void;
}

export interface AdditionalTicketInfo {
  additionalDetails: string;
  hasScreenshots: boolean;
  hasAttachments: boolean;
  application: string;
  applicationGroup: string;
  contactMethod: 'email' | 'phone' | 'teams';
  notes: string;
  selectedService?: BusinessService; // ServiceNow business service with sys_id
}

export const TicketConfirmation: React.FC<TicketConfirmationProps> = ({
  ticketType,
  userName,
  userQuestion,
  onConfirm,
  onCancel
}) => {
  const [additionalInfo, setAdditionalInfo] = useState<AdditionalTicketInfo>({
    additionalDetails: '',
    hasScreenshots: false,
    hasAttachments: false,
    application: '',
    applicationGroup: '',
    contactMethod: 'email',
    notes: '',
    selectedService: undefined
  });
  const [selectedService, setSelectedService] = useState<BusinessService | null>(null);

  const handleServiceChange = (service: BusinessService | null) => {
    setSelectedService(service);
    setAdditionalInfo(prev => ({
      ...prev,
      application: service ? (service.display_name || service.name) : '',
      applicationGroup: service ? 'general-support' : '', // Default group, can be enhanced later
      selectedService: service || undefined
    }));
  };

  const handleSubmit = () => {
    // Validate that an application/service is selected (either from dropdown or ServiceNow)
    if (!additionalInfo.application && !selectedService) {
      alert('Please select an application or service before creating the ticket.');
      return;
    }
    
    onConfirm(additionalInfo);
  };

  const getTicketTypeLabel = () => {
    switch (ticketType) {
      case 'incident': return 'IT Support Incident';
      case 'access': return 'Access Request';
      case 'onboarding': return 'Onboarding Request';
      default: return 'Support Request';
    }
  };

  const getTicketIcon = () => {
    switch (ticketType) {
      case 'incident': return '🎫';
      case 'access': return '🔑';
      case 'onboarding': return '👤';
      default: return '📋';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">{getTicketIcon()}</span>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Confirm {getTicketTypeLabel()}</h2>
              <p className="text-sm text-gray-600">For {userName}</p>
            </div>
          </div>

          {/* Original Request */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-medium text-gray-900 mb-2">Original Request:</h3>
            <p className="text-gray-700 text-sm">{userQuestion}</p>
          </div>

          {/* Additional Information Form */}
          <div className="space-y-6">
            {/* Additional Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Details <span className="text-gray-500">(optional)</span>
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                placeholder="Provide any additional context, error messages, or specific details..."
                value={additionalInfo.additionalDetails}
                onChange={(e) => setAdditionalInfo(prev => ({ ...prev, additionalDetails: e.target.value }))}
              />
            </div>

            {/* Attachments Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="screenshots"
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  checked={additionalInfo.hasScreenshots}
                  onChange={(e) => setAdditionalInfo(prev => ({ ...prev, hasScreenshots: e.target.checked }))}
                />
                <label htmlFor="screenshots" className="ml-2 text-sm text-gray-700">
                  📸 I have screenshots to attach
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="attachments"
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  checked={additionalInfo.hasAttachments}
                  onChange={(e) => setAdditionalInfo(prev => ({ ...prev, hasAttachments: e.target.checked }))}
                />
                <label htmlFor="attachments" className="ml-2 text-sm text-gray-700">
                  📎 I have files to attach
                </label>
              </div>
            </div>

            {/* ServiceNow Service/Application Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service/Application <span className="text-red-500">*</span>
              </label>
              <ServiceApplicationAutoComplete
                value={selectedService}
                onChange={handleServiceChange}
                placeholder={
                  ticketType === 'access' 
                    ? 'Search for the system or resource you need access to...' 
                    : ticketType === 'onboarding'
                    ? 'Search for the type of employee setup needed...'
                    : 'Search for the application or service related to your issue...'
                }
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {selectedService 
                  ? `✅ Selected: ${selectedService.display_name || selectedService.name} from ServiceNow`
                  : 'Start typing to search ServiceNow business services. This ensures accurate routing and prevents typos.'
                }
              </p>
            </div>

            {/* Preferred Contact Method */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Contact Method
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={additionalInfo.contactMethod}
                onChange={(e) => setAdditionalInfo(prev => ({ ...prev, contactMethod: e.target.value as any }))}
              >
                <option value="email">📧 Email updates</option>
                <option value="phone">📞 Phone call if urgent</option>
                <option value="teams">💬 Microsoft Teams</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes for IT Team <span className="text-gray-500">(optional)</span>
              </label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={2}
                placeholder="Any specific instructions or preferences for the IT team..."
                value={additionalInfo.notes}
                onChange={(e) => setAdditionalInfo(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>

            {/* Attachment Instructions */}
            {(additionalInfo.hasScreenshots || additionalInfo.hasAttachments) && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2">📎 How to add attachments:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• After the ticket is created, you'll receive an email with the ticket number</li>
                  <li>• Reply to that email with your screenshots and files attached</li>
                  <li>• Or contact IT support directly at ext. 1234 to submit attachments</li>
                </ul>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-8 pt-6 border-t">
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!additionalInfo.application}
              className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
                additionalInfo.application
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Create {getTicketTypeLabel()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
