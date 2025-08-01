import React, { useState, useEffect, useRef } from 'react';
import { serviceNowAPI } from '../../services/serviceNowAPI';

interface BusinessService {
  sys_id: string;
  name: string;
  display_name: string;
}

interface ServiceApplicationAutoCompleteProps {
  value: BusinessService | null;
  onChange: (service: BusinessService | null) => void;
  placeholder?: string;
  required?: boolean;
}

export const ServiceApplicationAutoComplete: React.FC<ServiceApplicationAutoCompleteProps> = ({
  value,
  onChange,
  placeholder = "Search for a Service/Application...",
  required = false
}) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<BusinessService[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [allServices, setAllServices] = useState<BusinessService[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load all services on component mount
  useEffect(() => {
    const loadAllServices = async () => {
      try {
        console.log('🔍 Loading all business services...');
        const services = await serviceNowAPI.getBusinessServices();
        setAllServices(services);
        console.log(`✅ Loaded ${services.length} business services`);
      } catch (error) {
        console.error('Error loading business services:', error);
      }
    };

    loadAllServices();
  }, []);

  // Update input value when external value changes
  useEffect(() => {
    if (value) {
      setInputValue(value.display_name || value.name);
    } else {
      setInputValue('');
    }
  }, [value]);

  // Handle input changes and search
  useEffect(() => {
    const searchServices = async () => {
      if (!inputValue.trim()) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      if (inputValue.trim().length < 2) {
        // Show popular services from allServices for short queries
        const popularServices = allServices
          .filter(service => 
            service.name.toLowerCase().includes('yardi') ||
            service.name.toLowerCase().includes('outlook') ||
            service.name.toLowerCase().includes('office') ||
            service.name.toLowerCase().includes('active directory') ||
            service.name.toLowerCase().includes('network')
          )
          .slice(0, 5);
        setSuggestions(popularServices);
        setShowSuggestions(true);
        return;
      }

      setIsLoading(true);
      try {
        // Use local filtering for better performance if we have all services
        if (allServices.length > 0) {
          const filtered = allServices.filter(service =>
            service.name.toLowerCase().includes(inputValue.toLowerCase()) ||
            service.display_name.toLowerCase().includes(inputValue.toLowerCase())
          ).slice(0, 10);
          setSuggestions(filtered);
        } else {
          // Fallback to API search
          const results = await serviceNowAPI.searchBusinessServices(inputValue);
          setSuggestions(results);
        }
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error searching services:', error);
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    };

    const timeoutId = setTimeout(searchServices, 300); // Debounce
    return () => clearTimeout(timeoutId);
  }, [inputValue, allServices]);

  // Handle clicking outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // Clear selection if input doesn't match current value
    if (value && newValue !== value.display_name && newValue !== value.name) {
      onChange(null);
    }
  };

  const handleSuggestionClick = (service: BusinessService) => {
    setInputValue(service.display_name || service.name);
    onChange(service);
    setShowSuggestions(false);
    console.log('✅ Selected service:', service);
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      
      {isLoading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
        </div>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((service) => (
            <div
              key={service.sys_id}
              className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0"
              onClick={() => handleSuggestionClick(service)}
            >
              <div className="font-medium text-gray-900">
                {service.display_name || service.name}
              </div>
              {service.display_name && service.name !== service.display_name && (
                <div className="text-sm text-gray-500">
                  {service.name}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showSuggestions && suggestions.length === 0 && !isLoading && inputValue.trim().length >= 2 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="px-4 py-2 text-gray-500 text-center">
            No services found for "{inputValue}"
          </div>
        </div>
      )}

      {value && (
        <div className="mt-1 text-xs text-green-600">
          ✅ Selected: {value.display_name || value.name} (ID: {value.sys_id.substring(0, 8)}...)
        </div>
      )}
    </div>
  );
};
