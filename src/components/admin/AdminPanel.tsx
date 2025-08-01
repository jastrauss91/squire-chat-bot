import React, { useState } from 'react';
import { User } from '@/types';
import { X, BarChart3, Settings, Users, FileText } from 'lucide-react';

interface AdminPanelProps {
  user: User;
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ user, onClose }) => {
  const [activeTab, setActiveTab] = useState('analytics');

  const renderAnalytics = () => (
    <div className="admin-card">
      <h2 className="text-2xl font-bold mb-6">Usage Analytics</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stat-card">
          <div className="stat-value">1,247</div>
          <div className="stat-label">Total Conversations</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">89%</div>
          <div className="stat-label">Resolution Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">4.2</div>
          <div className="stat-label">Avg. Satisfaction</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">12%</div>
          <div className="stat-label">Escalation Rate</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border">
        <h3 className="text-lg font-semibold mb-4">Top Questions This Week</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span>How do I reset my password?</span>
            <span className="font-semibold">156 times</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span>VPN connection issues</span>
            <span className="font-semibold">89 times</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <span>Outlook out of office setup</span>
            <span className="font-semibold">67 times</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFAQManagement = () => (
    <div className="admin-card">
      <h2 className="text-2xl font-bold mb-6">FAQ Management</h2>
      
      <div className="flex justify-between items-center mb-6">
        <p className="text-gray-600">Manage frequently asked questions and responses</p>
        <button className="btn-primary">Add New FAQ</button>
      </div>

      <div className="space-y-4">
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold">How do I reset my password?</h3>
            <div className="flex space-x-2">
              <button className="text-blue-600 hover:underline text-sm">Edit</button>
              <button className="text-red-600 hover:underline text-sm">Delete</button>
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-2">Category: Authentication | Department: IT</p>
          <p className="text-gray-700">To reset your password: 1. Go to https://reitmr.sharepoint.com...</p>
          <div className="flex justify-between items-center mt-3 text-sm text-gray-500">
            <span>Views: 1,247 | Helpful: 89% | Last updated: 2 days ago</span>
          </div>
        </div>

        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold">How do I connect to VPN?</h3>
            <div className="flex space-x-2">
              <button className="text-blue-600 hover:underline text-sm">Edit</button>
              <button className="text-red-600 hover:underline text-sm">Delete</button>
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-2">Category: Network | Department: IT</p>
          <p className="text-gray-700">To connect to the RMR VPN: 1. Open the VPN client...</p>
          <div className="flex justify-between items-center mt-3 text-sm text-gray-500">
            <span>Views: 892 | Helpful: 92% | Last updated: 1 week ago</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="admin-card">
      <h2 className="text-2xl font-bold mb-6">System Settings</h2>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Chat Widget Position
          </label>
          <select className="form-select">
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="bottom-center">Bottom Center</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Default Response Confidence Threshold
          </label>
          <input type="range" min="0" max="100" defaultValue="70" className="w-full" />
          <p className="text-sm text-gray-500 mt-1">Responses below this confidence will suggest escalation</p>
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded" />
            <span className="text-sm">Enable usage analytics tracking</span>
          </label>
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input type="checkbox" defaultChecked className="rounded" />
            <span className="text-sm">Allow feedback collection</span>
          </label>
        </div>

        <div className="pt-4">
          <button className="btn-primary">Save Settings</button>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'faq', label: 'FAQ Management', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 z-50 flex">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-xl font-bold">RMR Assistant Admin</h1>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded"
            title="Close Admin Panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`admin-nav-item ${activeTab === tab.id ? 'active' : ''}`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 pt-8 border-t border-gray-700">
          <div className="text-sm text-gray-300">
            <p>Logged in as:</p>
            <p className="font-semibold">{user.name}</p>
            <p className="text-gray-400">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-content">
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'faq' && renderFAQManagement()}
        {activeTab === 'settings' && renderSettings()}
      </div>
    </div>
  );
};

export default AdminPanel;
