import React, { useState } from 'react';
import { User } from '../../types';

interface UserIdentificationProps {
  onUserIdentified: (user: User) => void;
  onSkip: () => void;
}

export const UserIdentification: React.FC<UserIdentificationProps> = ({ onUserIdentified, onSkip }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);

    // Auto-generate name from email if not provided
    const displayName = name.trim() || email.split('@')[0].split('.').map(part => 
      part.charAt(0).toUpperCase() + part.slice(1)
    ).join(' ');

    const user: User = {
      id: email,
      name: displayName,
      email: email,
      department: department || 'Unknown',
      role: 'employee',
      isActive: true,
      lastLogin: new Date()
    };

    // Cache the user info
    try {
      localStorage.setItem('rmr_current_user', JSON.stringify(user));
      sessionStorage.setItem('rmr_current_user', JSON.stringify(user));
    } catch (error) {
      console.warn('Could not cache user info:', error);
    }

    setIsLoading(false);
    onUserIdentified(user);
  };

  const commonDepartments = [
    'IT', 'Accounting', 'Property Management', 'HR', 'Legal', 
    'Operations', 'Marketing', 'Finance', 'Administration'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">👋</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Welcome to RMR Chat Assistant!
          </h2>
          <p className="text-sm text-gray-600">
            To provide you with personalized assistance and create ServiceNow tickets under your name, 
            please help us identify you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john.doe@rmr.com"
              required
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name (Optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              If left blank, we'll generate a name from your email
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department (Optional)
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select department...</option>
              {commonDepartments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onSkip}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={!email.trim() || isLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Saving...' : 'Continue'}
            </button>
          </div>
        </form>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            This information is stored locally on your device and used to personalize your chat experience 
            and create ServiceNow tickets under your name.
          </p>
        </div>
      </div>
    </div>
  );
};
