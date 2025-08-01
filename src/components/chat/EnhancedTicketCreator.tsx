import React, { useState, useEffect } from 'react';
import { serviceNowAPI } from '../../services/serviceNowAPI';
import { getCurrentUser } from '../../services/authService';
import { User } from '../../types';
import { Search, User as UserIcon, Settings, Tag, AlertCircle, Calendar } from 'lucide-react';

interface ServiceNowUser {
  sys_id: string;
  user_name: string;
  first_name: string;
  last_name: string;
  email: string | { display_value: string; link: string; value: string };
  department: string | { display_value: string; link: string; value: string };
  title: string;
  active: boolean;
}

// Helper function to safely extract display values from ServiceNow reference fields
const getDisplayValue = (field: string | { display_value?: string; value?: string } | undefined): string => {
  if (!field) return '';
  if (typeof field === 'string') return field;
  if (typeof field === 'object' && field.display_value) return field.display_value;
  if (typeof field === 'object' && field.value) return field.value;
  return '';
};

interface AssignmentGroup {
  sys_id: string;
  name: string;
  description: string;
  type: string;
  active: boolean;
}

interface ServiceCategory {
  sys_id: string;
  title: string;
  description: string;
  active: boolean;
}

interface ConfigurationItem {
  sys_id: string;
  name: string;
  short_description: string;
  operational_status: string;
  category: string;
}

interface EnhancedTicketCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateTicket: (ticketData: any) => Promise<void>;
  requestType: 'incident' | 'access' | 'onboarding';
  selectedCatalogItem?: { id: string; name: string; description: string };
}

export const EnhancedTicketCreator: React.FC<EnhancedTicketCreatorProps> = ({
  isOpen,
  onClose,
  onCreateTicket,
  requestType,
  selectedCatalogItem
}) => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<ServiceNowUser[]>([]);
  const [assignmentGroups, setAssignmentGroups] = useState<AssignmentGroup[]>([]);
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>([]);
  const [configItems, setConfigItems] = useState<ConfigurationItem[]>([]);
  
  const [selectedUser, setSelectedUser] = useState<ServiceNowUser | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<AssignmentGroup | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | null>(null);
  const [selectedApp, setSelectedApp] = useState<ConfigurationItem | null>(null);
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [requestingFor, setRequestingFor] = useState<'self' | 'someone_else'>('self');

  const [userSearch, setUserSearch] = useState('');
  const [appSearch, setAppSearch] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAppDropdown, setShowAppDropdown] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [hasScreenshots, setHasScreenshots] = useState(false);
  const [hasAttachments, setHasAttachments] = useState(false);

  // Load data when component opens
  useEffect(() => {
    if (isOpen) {
      loadServiceNowData();
    }
  }, [isOpen]);

  // Auto-populate current user when requesting for self
  useEffect(() => {
    if (requestingFor === 'self') {
      // Get current authenticated user from multiple sources
      const getCurrentServiceNowUser = async () => {
        try {
          // First try to get current user from our auth service
          const authUser = await getCurrentUser();
          console.log('Auth user detected:', authUser);
          
          // Try to find this user in ServiceNow by email
          const userResponse = await serviceNowAPI.findUserByEmail(authUser.email);
          if (userResponse.result) {
            const foundUser: ServiceNowUser = userResponse.result;
            setSelectedUser(foundUser);
            setUserSearch(`${foundUser.first_name} ${foundUser.last_name} (${getDisplayValue(foundUser.email) || foundUser.user_name})`);
            console.log('Found user in ServiceNow:', foundUser);
            return;
          }
          
          // If not found, try getCurrentUser from ServiceNow directly
          const serviceNowResponse = await serviceNowAPI.getCurrentUser();
          if (serviceNowResponse.result) {
            const serviceNowUser: ServiceNowUser = serviceNowResponse.result;
            setSelectedUser(serviceNowUser);
            setUserSearch(`${serviceNowUser.first_name} ${serviceNowUser.last_name} (${getDisplayValue(serviceNowUser.email) || serviceNowUser.user_name})`);
            console.log('Got current user from ServiceNow:', serviceNowUser);
            return;
          }
          
          // Fallback: Create placeholder from auth user
          const placeholderUser: ServiceNowUser = {
            sys_id: `placeholder_${authUser.id}`,
            user_name: authUser.email,
            first_name: authUser.name.split(' ')[0] || 'Current',
            last_name: authUser.name.split(' ').slice(1).join(' ') || 'User',
            email: authUser.email,
            department: authUser.department || 'Unknown',
            title: 'Employee',
            active: true
          };
          
          setSelectedUser(placeholderUser);
          setUserSearch(`${placeholderUser.first_name} ${placeholderUser.last_name} (${getDisplayValue(placeholderUser.email)})`);
          console.log('Using placeholder user from auth service:', placeholderUser);
          
        } catch (error) {
          console.error('Error getting current user:', error);
          
          // Final fallback using localStorage
          const currentUserEmail = window.localStorage.getItem('userEmail') || 'current.user@rmrgroup.com';
          const currentUserName = window.localStorage.getItem('userName') || 'Current User';
          
          const fallbackUser: ServiceNowUser = {
            sys_id: 'current_user_fallback',
            user_name: currentUserEmail,
            first_name: currentUserName.split(' ')[0] || 'Current',
            last_name: currentUserName.split(' ').slice(1).join(' ') || 'User',
            email: currentUserEmail,
            department: 'Unknown',
            title: 'Employee',
            active: true
          };
          
          setSelectedUser(fallbackUser);
          setUserSearch(`${fallbackUser.first_name} ${fallbackUser.last_name} (${getDisplayValue(fallbackUser.email)})`);
          console.log('Using final fallback user:', fallbackUser);
        }
      };

      getCurrentServiceNowUser();
    } else {
      // Clear selection when requesting for someone else
      setSelectedUser(null);
      setUserSearch('');
    }
  }, [requestingFor]);

  const loadServiceNowData = async () => {
    setLoading(true);
    try {
      // Load data in parallel
      const [usersResponse, groupsResponse, categoriesResponse, appsResponse] = await Promise.all([
        serviceNowAPI.getUsers(),
        serviceNowAPI.getAssignmentGroups(),
        serviceNowAPI.getServiceCategories(),
        serviceNowAPI.getConfigurationItems()
      ]);

      if (usersResponse.result) {
        setUsers(usersResponse.result);
      }
      if (groupsResponse.result) {
        setAssignmentGroups(groupsResponse.result);
      }
      if (categoriesResponse.result) {
        setServiceCategories(categoriesResponse.result);
      }
      if (appsResponse.result) {
        setConfigItems(appsResponse.result);
      }
    } catch (error) {
      console.error('Error loading ServiceNow data:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (searchTerm: string) => {
    if (searchTerm.length > 2) {
      try {
        setLoading(true);
        const response = await serviceNowAPI.getUsers(searchTerm);
        if (response.result) {
          setUsers(response.result);
        }
      } catch (error) {
        console.error('Error searching users:', error);
      } finally {
        setLoading(false);
      }
    } else if (searchTerm.length === 0) {
      // Reset to all users when search is cleared
      try {
        const response = await serviceNowAPI.getUsers();
        if (response.result) {
          setUsers(response.result);
        }
      } catch (error) {
        console.error('Error loading all users:', error);
      }
    }
  };

  // Debounced user search to avoid too many API calls
  useEffect(() => {
    if (requestingFor === 'someone_else' && userSearch.length > 0) {
      const searchTimeout = setTimeout(() => {
        searchUsers(userSearch);
        setShowUserDropdown(userSearch.length > 2); // Show dropdown if search term is long enough
      }, 300); // 300ms debounce

      return () => clearTimeout(searchTimeout);
    } else {
      setShowUserDropdown(false); // Hide dropdown when not searching for someone else
    }
  }, [userSearch, requestingFor]);

  // Handle app search with debounce
  useEffect(() => {
    if (appSearch.length > 0) {
      const searchTimeout = setTimeout(() => {
        searchApps(appSearch);
        setShowAppDropdown(appSearch.length > 2); // Show dropdown if search term is long enough
      }, 300); // 300ms debounce

      return () => clearTimeout(searchTimeout);
    } else {
      setShowAppDropdown(false); // Hide dropdown when no search term
    }
  }, [appSearch]);

  // Handle click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      
      // Check if click is outside user dropdown
      if (showUserDropdown && !target.closest('.user-search-container')) {
        setShowUserDropdown(false);
      }
      
      // Check if click is outside app dropdown
      if (showAppDropdown && !target.closest('.app-search-container')) {
        setShowAppDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserDropdown, showAppDropdown]);

  const searchApps = async (searchTerm: string) => {
    if (searchTerm.length > 2) {
      const response = await serviceNowAPI.getConfigurationItems(searchTerm);
      if (response.result) {
        setConfigItems(response.result);
      }
    }
  };

  const handleCreateTicket = async () => {
    if (!selectedUser || !description.trim()) {
      alert('Please select a user and provide a description');
      return;
    }

    // Show confirmation step first for all request types
    if (!showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    // Validate and get proper user sys_id
    let finalUser = selectedUser;
    if (selectedUser.sys_id.startsWith('placeholder_') || 
        selectedUser.sys_id.startsWith('current_user_') || 
        selectedUser.sys_id === 'current_user_fallback') {
      // Try to find the real sys_id from ServiceNow
      try {
        console.log('Validating user sys_id for:', getDisplayValue(selectedUser.email) || selectedUser.user_name);
        const userResponse = await serviceNowAPI.findUserByEmail(getDisplayValue(selectedUser.email) || selectedUser.user_name);
        if (userResponse.result) {
          finalUser = userResponse.result;
          console.log('Found real sys_id for user:', finalUser.sys_id);
        } else {
          console.warn('Could not find user in ServiceNow, using provided data');
          // For requests where the user doesn't exist in ServiceNow yet, we'll include the details
        }
      } catch (error) {
        console.error('Error validating user sys_id:', error);
        // Continue with the provided user data
      }
    }

    const ticketData = {
      requestType,
      requestingFor, // Add who the request is for
      selectedUser: requestingFor === 'someone_else' ? selectedUser : null, // Include selected user for someone_else requests
      catalogItemId: selectedCatalogItem?.id, // Add catalog item ID for access requests
      user: {
        id: finalUser.sys_id,
        name: `${finalUser.first_name} ${finalUser.last_name}`,
        email: getDisplayValue(finalUser.email) || finalUser.user_name,
        department: getDisplayValue(finalUser.department),
        title: finalUser.title,
        user_name: finalUser.user_name
      },
      description,
      priority,
      dueDate: dueDate || undefined,
      assignmentGroup: selectedGroup?.name || 'IT Service Desk',
      category: selectedCategory?.title,
      application: selectedApp?.name,
      cmdb_ci: selectedApp?.sys_id, // Configuration Item reference for Service/Application field
      business_service: selectedApp?.sys_id, // Business Service reference
      additionalInfo: additionalInfo.trim() || undefined,
      hasScreenshots,
      hasAttachments,
      details: {
        userTitle: finalUser.title,
        applicationId: selectedApp?.sys_id,
        categoryId: selectedCategory?.sys_id,
        groupId: selectedGroup?.sys_id,
        requestedFor: requestingFor === 'self' ? 'Self' : `${finalUser.first_name} ${finalUser.last_name}`
      }
    };

    console.log('Creating ticket with data:', ticketData);
    await onCreateTicket(ticketData);
    onClose();
  };

  const handleConfirmCreate = async () => {
    await handleCreateTicket();
  };

  const resetConfirmation = () => {
    setShowConfirmation(false);
    setAdditionalInfo('');
    setHasScreenshots(false);
    setHasAttachments(false);
  };

  const handleClose = () => {
    resetConfirmation();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Create {requestType.charAt(0).toUpperCase() + requestType.slice(1)} Request
            </h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading ServiceNow data...</p>
          </div>
        ) : showConfirmation ? (
          <div className="p-6 space-y-6">
            <div className="text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-orange-500 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Additional Information for {requestType.charAt(0).toUpperCase() + requestType.slice(1)} Request
              </h3>
              <p className="text-gray-600 mb-6">
                {requestType === 'incident' 
                  ? 'To help our IT team resolve your incident faster, please let us know if you have any additional information.'
                  : requestType === 'access'
                  ? 'To help process your access request efficiently, please provide any additional details about the access needed.'
                  : 'To help complete the onboarding process smoothly, please share any additional information or requirements.'
                }
              </p>
            </div>

            {/* Additional Information */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Details (Optional)
              </label>
              <textarea
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder={
                  requestType === 'incident' 
                    ? "Any additional details, error messages, or context that might help..."
                    : requestType === 'access'
                    ? "Specific systems, applications, or permissions needed. Business justification..."
                    : "Special requirements, equipment needs, start date preferences..."
                }
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Screenshots and Attachments */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="screenshots"
                  checked={hasScreenshots}
                  onChange={(e) => setHasScreenshots(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="screenshots" className="text-sm font-medium text-gray-700">
                  {requestType === 'incident' 
                    ? 'I have screenshots to attach'
                    : requestType === 'access'
                    ? 'I have screenshots of systems/applications needed'
                    : 'I have screenshots or images to attach'
                  }
                </label>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="attachments"
                  checked={hasAttachments}
                  onChange={(e) => setHasAttachments(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="attachments" className="text-sm font-medium text-gray-700">
                  {requestType === 'incident' 
                    ? 'I have other files or documents to attach'
                    : requestType === 'access'
                    ? 'I have approval forms or documentation to attach'
                    : 'I have forms, contracts, or other documents to attach'
                  }
                </label>
              </div>
            </div>

            {(hasScreenshots || hasAttachments) && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 mr-3" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Note about attachments:</p>
                    <p>
                      After the {requestType} request is created, you'll receive an email with the ticket number. 
                      You can reply to that email with your attachments, or contact IT support directly 
                      to provide the files.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Request-specific additional guidance */}
            {requestType === 'access' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 mr-3" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Access Request Tips:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Include business justification for the access needed</li>
                      <li>Specify if temporary access with an end date is required</li>
                      <li>Mention if manager approval is already obtained</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {requestType === 'onboarding' && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-green-400 mt-0.5 mr-3" />
                  <div className="text-sm text-green-800">
                    <p className="font-medium mb-1">Onboarding Checklist:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Employee start date and department</li>
                      <li>Required software and system access</li>
                      <li>Hardware needs (laptop, phone, etc.)</li>
                      <li>Special accommodations or requirements</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Confirmation Action Buttons */}
            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
              <button
                onClick={resetConfirmation}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Back to Form
              </button>
              <button
                onClick={handleConfirmCreate}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Create {requestType.charAt(0).toUpperCase() + requestType.slice(1)} Request
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Who is this request for? */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserIcon className="inline w-4 h-4 mr-2" />
                Who is this request for? *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRequestingFor('self')}
                  className={`p-3 border rounded-md text-sm font-medium transition-colors ${
                    requestingFor === 'self'
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  👤 For Myself
                </button>
                <button
                  type="button"
                  onClick={() => setRequestingFor('someone_else')}
                  className={`p-3 border rounded-md text-sm font-medium transition-colors ${
                    requestingFor === 'someone_else'
                      ? 'bg-blue-50 border-blue-500 text-blue-700'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  👥 For Someone Else
                </button>
              </div>
            </div>

            {/* User Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserIcon className="inline w-4 h-4 mr-2" />
                {requestingFor === 'self' ? 'Your Information' : 'Select User'} *
              </label>
              
              {/* For Self - Read-only display */}
              {requestingFor === 'self' && selectedUser && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="font-medium text-blue-900">{selectedUser.first_name} {selectedUser.last_name}</div>
                  <div className="text-sm text-blue-700">{getDisplayValue(selectedUser.email)} • {getDisplayValue(selectedUser.department)}</div>
                  <div className="text-xs text-blue-600">{selectedUser.title}</div>
                </div>
              )}
              
              {/* For Someone Else - Search interface */}
              {requestingFor === 'someone_else' && (
                <div className="user-search-container">
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search users by name, email, or department..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      onFocus={() => {
                        if (userSearch.length > 2) setShowUserDropdown(true);
                      }}
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                    {loading && (
                      <div className="absolute right-10 top-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
                      </div>
                    )}
                  </div>
                  
                  {showUserDropdown && userSearch.length > 2 && users.length > 0 && (
                    <div className="mt-2 max-h-48 overflow-y-auto border border-gray-200 rounded-md bg-white shadow-lg z-50">
                      {users.slice(0, 15).map(user => (
                        <div
                          key={user.sys_id}
                          onClick={() => {
                            setSelectedUser(user);
                            setUserSearch(`${user.first_name} ${user.last_name} (${getDisplayValue(user.email) || user.user_name})`);
                            setShowUserDropdown(false); // Close dropdown after selection
                          }}
                          className={`p-3 cursor-pointer border-b border-gray-100 hover:bg-blue-50 transition-colors ${
                            selectedUser?.sys_id === user.sys_id ? 'bg-blue-100' : ''
                          }`}
                        >
                          <div className="font-medium text-gray-900">{user.first_name} {user.last_name}</div>
                          <div className="text-sm text-gray-600">{getDisplayValue(user.email) || user.user_name}</div>
                          <div className="text-xs text-gray-500">{getDisplayValue(user.department)} • {user.title}</div>
                        </div>
                      ))}
                      {users.length === 0 && userSearch.length > 2 && !loading && (
                        <div className="p-3 text-sm text-gray-500 text-center">
                          No users found matching "{userSearch}"
                        </div>
                      )}
                    </div>
                  )}
                  
                  {userSearch.length > 0 && userSearch.length <= 2 && (
                    <p className="mt-1 text-xs text-gray-500">Type at least 3 characters to search</p>
                  )}
                </div>
              )}
            </div>

            {/* Application/System Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Settings className="inline w-4 h-4 mr-2" />
                Related Application/System
              </label>
              <div className="app-search-container">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search applications or systems..."
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    onFocus={() => {
                      if (appSearch.length > 2) setShowAppDropdown(true);
                    }}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <Search className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                </div>
                
                {showAppDropdown && configItems.length > 0 && appSearch.length > 2 && (
                  <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md bg-white shadow-lg z-50">
                    {configItems.slice(0, 10).map(item => (
                      <div
                        key={item.sys_id}
                        onClick={() => {
                          setSelectedApp(item);
                          setAppSearch(item.name);
                          setShowAppDropdown(false); // Close dropdown after selection
                        }}
                        className={`p-3 cursor-pointer border-b border-gray-100 hover:bg-blue-50 transition-colors ${
                          selectedApp?.sys_id === item.sys_id ? 'bg-blue-100' : ''
                        }`}
                      >
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-600">{item.short_description}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Assignment Group Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="inline w-4 h-4 mr-2" />
                Assignment Group
              </label>
              <select
                value={selectedGroup?.sys_id || ''}
                onChange={(e) => {
                  const group = assignmentGroups.find(g => g.sys_id === e.target.value);
                  setSelectedGroup(group || null);
                }}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select assignment group...</option>
                {assignmentGroups.map(group => (
                  <option key={group.sys_id} value={group.sys_id}>
                    {group.name} {group.description && `- ${group.description}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Service Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Service Category
              </label>
              <select
                value={selectedCategory?.sys_id || ''}
                onChange={(e) => {
                  const category = serviceCategories.find(c => c.sys_id === e.target.value);
                  setSelectedCategory(category || null);
                }}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select category...</option>
                {serviceCategories.map(category => (
                  <option key={category.sys_id} value={category.sys_id}>
                    {category.title} {category.description && `- ${category.description}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <AlertCircle className="inline w-4 h-4 mr-2" />
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline w-4 h-4 mr-2" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]} // Prevent past dates
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                When do you need this completed? (Optional)
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`Describe the ${requestType} request in detail...`}
                rows={6}
                className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
              <button
                onClick={handleClose}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTicket}
                disabled={!selectedUser || !description.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
