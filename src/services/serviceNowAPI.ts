import { User } from '../types';
import { 
  getServiceNowConfig, 
  getServiceNowBaseUrl,
  SERVICENOW_ENDPOINTS, 
  ASSIGNMENT_GROUPS, 
  CATALOG_ITEMS, 
  PRIORITY_MAPPING 
} from './serviceNowConfig';
import { getServiceNowServiceName } from '../constants/applicationOptions';

export interface BusinessService {
  sys_id: string;
  name: string;
  display_name?: string;
}

// ServiceNow API response interfaces
export interface ServiceNowResponse {
  result: any;
  status?: string;
  error?: string;
}

export interface CatalogItem {
  sys_id: string;
  name: string;
  short_description?: string;
  description?: string;
  category?: string;
  price?: string;
  order?: number;
  active?: boolean;
}

export interface CatalogCategory {
  sys_id: string;
  title: string;
  description?: string;
  order?: number;
}

export interface TicketCreateResponse {
  success: boolean;
  ticketNumber?: string;
  message: string;
  estimatedResolution?: string;
  sys_id?: string;
}

// Base ServiceNow API client
class ServiceNowAPI {
  private config = getServiceNowConfig();
  private authHeader: string;
  private accessToken: string | null = null;
  private fieldsDiscovered: boolean = false;

  constructor() {
    // Create basic auth header as fallback
    const credentials = btoa(`${this.config.username}:${this.config.password}`);
    this.authHeader = `Basic ${credentials}`;
  }

  // OAuth token acquisition (for future use)
  private async getAccessToken(): Promise<string | null> {
    // Skip OAuth completely in development mode - proxy handles all auth
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocalhost) {
      console.log('Development mode: Skipping OAuth, proxy handles authentication');
      return null; // Use basic auth through proxy
    }

    if (!this.config.clientId || !this.config.clientSecret) {
      return null; // Fall back to basic auth
    }

    try {
      const baseUrl = getServiceNowBaseUrl();
      const tokenUrl = `${baseUrl}${SERVICENOW_ENDPOINTS.oauth}`;
      const tokenData = new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: this.config.clientId,
        client_secret: this.config.clientSecret
      });

      const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: tokenData
      });

      if (response.ok) {
        const data = await response.json();
        this.accessToken = data.access_token;
        return this.accessToken;
      }
    } catch (error) {
      console.warn('OAuth token acquisition failed, falling back to basic auth:', error);
    }
    
    return null;
  }

  private async makeRequest(
    endpoint: string, 
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' = 'GET', 
    data?: any
  ): Promise<ServiceNowResponse> {
    try {
      const baseUrl = getServiceNowBaseUrl();
      const url = `${baseUrl}${endpoint}`;
      
      // Check if we're using the development proxy (baseUrl is empty in dev)
      const isUsingProxy = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'RMR Chat Bot v1.0'
      };

      // In development (localhost), don't add ANY auth headers - proxy handles everything
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      
      if (!isLocalhost) {
        // Only add authentication headers in production
        let authHeader = this.authHeader;
        if (this.config.clientId && this.config.clientSecret) {
          const token = await this.getAccessToken();
          if (token) {
            authHeader = `Bearer ${token}`;
          }
        }
        headers['Authorization'] = authHeader;
      } else {
        console.log('Development mode: No auth headers added, proxy will handle authentication');
      }

      const requestOptions: RequestInit = {
        method,
        headers,
        mode: 'cors'
      };

      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        requestOptions.body = JSON.stringify(data);
      }

      console.log(`Making ServiceNow API request to: ${url}`);
      const response = await fetch(url, requestOptions);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`ServiceNow API error: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`ServiceNow API error: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('ServiceNow API response:', responseData);
      return { result: responseData.result || responseData };
    } catch (error) {
      console.error('ServiceNow API request failed:', error);
      return { 
        result: null, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  }

  // Test connectivity by reading incidents
  async testConnection(): Promise<ServiceNowResponse> {
    try {
      console.log('Testing ServiceNow connection by reading incidents...');
      
      // Try to read incidents with a limit to test connectivity
      const response = await this.makeRequest(
        `${SERVICENOW_ENDPOINTS.incidents}?sysparm_limit=5&sysparm_fields=number,short_description,state,created_on,caller_id`
      );
      
      return response;
    } catch (error) {
      console.error('ServiceNow connection test failed:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Connection test failed'
      };
    }
  }

  // Get current authenticated user from ServiceNow
  async getCurrentUser(): Promise<ServiceNowResponse> {
    try {
      // First try to get current user by the configured username
      const params = new URLSearchParams();
      params.set('sysparm_fields', 'sys_id,user_name,first_name,last_name,email,department,title,active,manager,location,phone');
      params.set('sysparm_display_value', 'true'); // Get display values as strings
      params.set('sysparm_limit', '1');
      params.set('sysparm_query', `user_name=${encodeURIComponent(this.config.username)}`);
      
      const endpoint = `${SERVICENOW_ENDPOINTS.users}?${params.toString()}`;
      
      console.log('Fetching current user profile by username');
      const response = await this.makeRequest(endpoint);
      
      if (response.result && response.result.length > 0) {
        return {
          result: response.result[0],
          status: 'success'
        };
      }
      
      // Fallback: try to find by username as email
      return await this.findUserByEmail(this.config.username);
    } catch (error) {
      console.error('Error fetching current user:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch current user'
      };
    }
  }

  // Fetch internal users from ServiceNow with improved search
  async getUsers(searchTerm?: string): Promise<ServiceNowResponse> {
    try {
      let query = SERVICENOW_ENDPOINTS.users;
      const params = new URLSearchParams();
      
      // Return essential user fields matching ServiceNow reference list
      // Use display_value=true to get string values instead of reference objects
      params.set('sysparm_fields', 'sys_id,user_name,first_name,last_name,email,department,title,active,manager,location,phone');
      params.set('sysparm_display_value', 'true'); // This ensures we get display values as strings
      params.set('sysparm_limit', '100');
      
      // Add search filter if provided - enhanced search like ServiceNow reference list
      if (searchTerm && searchTerm.length > 2) {
        const searchQuery = `first_nameLIKE${searchTerm}^ORlast_nameLIKE${searchTerm}^ORemailLIKE${searchTerm}^ORuser_nameLIKE${searchTerm}^ORdepartmentLIKE${searchTerm}`;
        params.set('sysparm_query', `active=true^${searchQuery}`);
      } else {
        // Default query for active users only
        params.set('sysparm_query', 'active=true');
      }
      
      // Order by last name then first name like ServiceNow default
      params.set('sysparm_order_by', 'last_name,first_name');
      query += `?${params.toString()}`;
      
      console.log(`Fetching users with enhanced query: ${query}`);
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching users:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch users'
      };
    }
  }

  // Find ServiceNow user by email to get their sys_id for caller/requestor field
  async findUserByEmail(email: string): Promise<ServiceNowResponse> {
    try {
      const encodedQuery = `email=${encodeURIComponent(email)}^ORuser_name=${encodeURIComponent(email)}`;
      const endpoint = `${SERVICENOW_ENDPOINTS.users}?sysparm_query=${encodedQuery}&sysparm_limit=1&sysparm_fields=sys_id,user_name,first_name,last_name,email,department,active&sysparm_display_value=true`;
      
      const response = await this.makeRequest(endpoint, 'GET');
      
      if (response.result && response.result.length > 0) {
        return {
          result: response.result[0],
          status: 'success'
        };
      } else {
        // User not found in ServiceNow, return null but not an error
        return {
          result: null,
          status: 'user_not_found'
        };
      }
    } catch (error) {
      console.error('Error finding user by email:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to find user by email'
      };
    }
  }

  // Create ServiceNow user if they don't exist (for organizations that sync from AD)
  async createUserIfNotExists(user: User): Promise<string | null> {
    try {
      // First try to find the user
      const existingUser = await this.findUserByEmail(user.email);
      
      if (existingUser.result) {
        return existingUser.result.sys_id;
      }

      // If user doesn't exist and we got a "user_not_found" status, try to create them
      if (existingUser.status === 'user_not_found') {
        const userData = {
          user_name: user.email,
          email: user.email,
          first_name: user.name.split(' ')[0] || user.name,
          last_name: user.name.split(' ').slice(1).join(' ') || '',
          department: user.department,
          active: true,
          u_source: 'chat_bot_auto_created' // Custom field to track auto-created users
        };

        const response = await this.makeRequest(SERVICENOW_ENDPOINTS.users, 'POST', userData);
        
        if (response.result) {
          console.log(`Created new ServiceNow user for ${user.email}:`, response.result.sys_id);
          return response.result.sys_id;
        }
      }

      return null;
    } catch (error) {
      console.error('Error creating user in ServiceNow:', error);
      return null;
    }
  }

  // Fetch assignment groups from ServiceNow
  async getAssignmentGroups(): Promise<ServiceNowResponse> {
    try {
      let query = SERVICENOW_ENDPOINTS.groups;
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'sys_id,name,description,type,active');
      params.set('sysparm_query', 'active=true^type=itil');
      params.set('sysparm_limit', '100');
      params.set('sysparm_order_by', 'name');
      
      query += `?${params.toString()}`;
      
      console.log(`Fetching assignment groups with query: ${query}`);
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching assignment groups:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch assignment groups'
      };
    }
  }

  // Fetch service catalog categories for request types
  async getServiceCategories(): Promise<ServiceNowResponse> {
    try {
      let query = SERVICENOW_ENDPOINTS.categories;
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'sys_id,title,description,active');
      params.set('sysparm_query', 'active=true');
      params.set('sysparm_limit', '50');
      params.set('sysparm_order_by', 'title');
      
      query += `?${params.toString()}`;
      
      console.log(`Fetching service categories with query: ${query}`);
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching service categories:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch service categories'
      };
    }
  }

  // Fetch service catalog items for access requests
  async getCatalogItems(categoryId?: string): Promise<CatalogItem[]> {
    try {
      const catalogId = 'e0d08b13c3330100c8b837659bba8fb4'; // From the URL provided
      let query = SERVICENOW_ENDPOINTS.catalogItems;
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'sys_id,name,short_description,description,active,category,sc_catalogs');
      params.set('sysparm_query', `active=true^sc_catalogsLIKE${catalogId}`);
      if (categoryId) {
        params.append('sysparm_query', `^category=${categoryId}`);
      }
      params.set('sysparm_limit', '100');
      params.set('sysparm_order_by', 'name');
      
      query += `?${params.toString()}`;
      
      console.log(`Fetching catalog items with query: ${query}`);
      const response = await this.makeRequest(query);
      
      if (response.result && Array.isArray(response.result)) {
        return response.result.map((item: any) => ({
          sys_id: item.sys_id,
          name: item.name,
          short_description: item.short_description || '',
          description: item.description || '',
          category: item.category,
          active: item.active === 'true'
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching catalog items:', error);
      return [];
    }
  }

  // Fetch service catalog categories
  async getCatalogCategories(): Promise<CatalogCategory[]> {
    try {
      const catalogId = 'e0d08b13c3330100c8b837659bba8fb4'; // From the URL provided
      let query = SERVICENOW_ENDPOINTS.catalogCategories;
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'sys_id,title,description,active,parent');
      params.set('sysparm_query', `active=true^sc_catalogLIKE${catalogId}`);
      params.set('sysparm_limit', '50');
      params.set('sysparm_order_by', 'title');
      
      query += `?${params.toString()}`;
      
      console.log(`Fetching catalog categories with query: ${query}`);
      const response = await this.makeRequest(query);
      
      if (response.result && Array.isArray(response.result)) {
        return response.result.map((category: any) => ({
          sys_id: category.sys_id,
          title: category.title,
          description: category.description || '',
          parent: category.parent,
          active: category.active === 'true'
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching catalog categories:', error);
      return [];
    }
  }

  // Fetch configuration items (applications/systems)
  async getConfigurationItems(searchTerm?: string): Promise<ServiceNowResponse> {
    try {
      let query = '/api/now/table/cmdb_ci_service'; // Configuration Items - Services
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'sys_id,name,short_description,operational_status,category');
      params.set('sysparm_query', 'operational_status=1'); // Operational
      params.set('sysparm_limit', '100');
      
      if (searchTerm) {
        const currentQuery = params.get('sysparm_query') || '';
        const searchQuery = `nameLIKE${searchTerm}^ORshort_descriptionLIKE${searchTerm}`;
        params.set('sysparm_query', `${currentQuery}^${searchQuery}`);
      }
      
      params.set('sysparm_order_by', 'name');
      query += `?${params.toString()}`;
      
      console.log(`Fetching configuration items with query: ${query}`);
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching configuration items:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch configuration items'
      };
    }
  }

  // Read incidents with filters
  async getIncidents(filters?: {
    caller_id?: string;
    state?: string;
    limit?: number;
    created_since?: string;
  }): Promise<ServiceNowResponse> {
    try {
      let query = SERVICENOW_ENDPOINTS.incidents;
      const params = new URLSearchParams();
      
      // Add standard fields to return
      params.set('sysparm_fields', 'number,short_description,description,state,urgency,priority,assignment_group,caller_id,created_on,updated_on,resolved_at');
      
      // Add filters if provided
      if (filters?.limit) {
        params.set('sysparm_limit', filters.limit.toString());
      }
      
      if (filters?.caller_id) {
        params.set('sysparm_query', `caller_id=${filters.caller_id}`);
      }
      
      if (filters?.state) {
        const currentQuery = params.get('sysparm_query') || '';
        const stateQuery = `state=${filters.state}`;
        params.set('sysparm_query', currentQuery ? `${currentQuery}^${stateQuery}` : stateQuery);
      }
      
      if (filters?.created_since) {
        const currentQuery = params.get('sysparm_query') || '';
        const dateQuery = `created_on>=${filters.created_since}`;
        params.set('sysparm_query', currentQuery ? `${currentQuery}^${dateQuery}` : dateQuery);
      }
      
      // Sort by created date descending
      params.set('sysparm_order_by', '-created_on');
      
      query += `?${params.toString()}`;
      console.log(`Fetching incidents with query: ${query}`);
      
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching incidents:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch incidents'
      };
    }
  }

  // Read service requests (access/onboarding requests)
  async getServiceRequests(filters?: {
    requested_for?: string;
    state?: string;
    limit?: number;
  }): Promise<ServiceNowResponse> {
    try {
      let query = SERVICENOW_ENDPOINTS.accessRequests;
      const params = new URLSearchParams();
      
      params.set('sysparm_fields', 'number,short_description,description,state,priority,assignment_group,requested_for,created_on,updated_on');
      
      if (filters?.limit) {
        params.set('sysparm_limit', filters.limit.toString());
      }
      
      if (filters?.requested_for) {
        params.set('sysparm_query', `requested_for=${filters.requested_for}`);
      }
      
      if (filters?.state) {
        const currentQuery = params.get('sysparm_query') || '';
        const stateQuery = `state=${filters.state}`;
        params.set('sysparm_query', currentQuery ? `${currentQuery}^${stateQuery}` : stateQuery);
      }
      
      params.set('sysparm_order_by', '-created_on');
      query += `?${params.toString()}`;
      
      console.log(`Fetching service requests with query: ${query}`);
      return await this.makeRequest(query);
    } catch (error) {
      console.error('Error fetching service requests:', error);
      return {
        result: null,
        error: error instanceof Error ? error.message : 'Failed to fetch service requests'
      };
    }
  }

  // Create an incident ticket
  // Helper method to discover available fields in incident table
  async discoverIncidentFields(): Promise<any> {
    try {
      console.log('🔍 Discovering incident table schema...');
      const response = await this.makeRequest(
        '/api/now/table/sys_dictionary?sysparm_query=name=incident^element!=NULL^active=true&sysparm_fields=element,column_label,reference&sysparm_limit=200',
        'GET'
      );
      
      if (response.result) {
        const serviceFields = response.result.filter((field: any) => 
          field.element && (
            field.element.toLowerCase().includes('service') ||
            field.element.toLowerCase().includes('application') ||
            field.element.toLowerCase().includes('cmdb') ||
            field.column_label?.toLowerCase().includes('service') ||
            field.column_label?.toLowerCase().includes('application')
          )
        );
        
        console.log('🔍 Service/Application related fields found:', serviceFields);
        
        // Log detailed field information
        serviceFields.forEach(field => {
          console.log(`🔍 Field: ${field.element} (${field.column_label}) - Reference: ${field.reference || 'None'}`);
        });
        
        return serviceFields;
      }
    } catch (error) {
      console.warn('Could not discover incident fields:', error);
    }
    return [];
  }

  async createIncident(
    user: User, 
    issue: string, 
    assignmentGroup: string = 'general-support',
    priority: 'low' | 'medium' | 'high' = 'medium',
    additionalInfo?: string,
    hasScreenshots?: boolean,
    hasAttachments?: boolean,
    application?: string,
    selectedService?: BusinessService
  ): Promise<TicketCreateResponse> {
    try {
      // Discover available fields (for debugging - only run once)
      if (!this.fieldsDiscovered) {
        this.fieldsDiscovered = true;
        await this.discoverIncidentFields();
      }
      
      const { priority: snPriority, urgency } = PRIORITY_MAPPING[priority];
      const groupName = ASSIGNMENT_GROUPS[assignmentGroup] || ASSIGNMENT_GROUPS['general-support'];

      // Get the user's ServiceNow sys_id to properly set as caller
      let callerSysId: string | null = null;
      try {
        callerSysId = await this.createUserIfNotExists(user);
      } catch (error) {
        console.warn('Could not find/create user in ServiceNow, using email as fallback:', error);
      }

      // Build the description with all available information
      let description = `User requested assistance through RMR Chat Assistant.

**User Information:**
- Name: ${user.name}
- Email: ${user.email}
- Department: ${user.department}

**Original Request:**
${issue}`;

      // Add application information if provided
      if (application && application.trim()) {
        description += `

**Application/Service:**
${application}`;
      }

      // Add additional information if provided
      if (additionalInfo && additionalInfo.trim()) {
        description += `

**Additional Details:**
${additionalInfo}`;
      }

      // Add attachment information if indicated
      if (hasScreenshots || hasAttachments) {
        description += `

**Attachments Available:**`;
        if (hasScreenshots) {
          description += `
- Screenshots: Yes (will be provided via email or direct contact)`;
        }
        if (hasAttachments) {
          description += `
- Additional Files: Yes (will be provided via email or direct contact)`;
        }
      }

      description += `

**Request Details:**
- Submitted: ${new Date().toISOString()}
- Source: RMR Chat Assistant
- Assignment Group: ${groupName}
- Caller ServiceNow ID: ${callerSysId || 'Not found - using email'}

This ticket was automatically generated from the RMR chat interface.`;

      // Try to find business service sys_id if application name is provided
      let businessServiceSysId = '';
      if (application && application.trim()) {
        try {
          console.log(`🔍 Looking up business service for: "${application}"`);
          
          // Convert display name to actual ServiceNow service name
          const serviceNowServiceName = getServiceNowServiceName(application);
          console.log(`🔄 Mapped "${application}" to ServiceNow service: "${serviceNowServiceName}"`);
          
          // First try to find exact match for the mapped service name
          let searchQuery = 'name=' + encodeURIComponent(serviceNowServiceName) + '^ORdisplay_name=' + encodeURIComponent(serviceNowServiceName);
          
          // Also include the original application name as fallback
          if (serviceNowServiceName !== application) {
            searchQuery += '^ORname=' + encodeURIComponent(application) + '^ORdisplay_name=' + encodeURIComponent(application);
          }
          
          console.log(`🔍 Business service search query: ${searchQuery}`);
          
          const businessServiceResponse = await this.makeRequest(
            '/api/now/table/cmdb_ci_service?sysparm_query=' + searchQuery + 
            '&sysparm_limit=1&sysparm_fields=sys_id,name,display_name',
            'GET'
          );
          
          if (businessServiceResponse.result && businessServiceResponse.result.length > 0) {
            businessServiceSysId = businessServiceResponse.result[0].sys_id;
            console.log(`✅ Found business service sys_id: ${businessServiceSysId} for ${application}`);
          } else {
            console.log(`⚠️ No business service found for: ${application}, will use text value`);
            
            // Let's also try searching for common variations and see what business services exist
            console.log('🔍 Searching for any Yardi-related business services...');
            try {
              const yardiBroadSearch = await this.makeRequest(
                `${SERVICENOW_ENDPOINTS.businessServices}?sysparm_query=nameLIKEyardi^ORdisplay_nameLIKEyardi&sysparm_fields=sys_id,name,display_name&sysparm_limit=20`,
                'GET'
              );
              console.log('🔍 Yardi-related services found:', yardiBroadSearch.result);
              
              // Log each Yardi service for better visibility
              if (yardiBroadSearch.result?.length > 0) {
                console.log('📋 Available Yardi Services:');
                yardiBroadSearch.result.forEach((service: any, index: number) => {
                  console.log(`  ${index + 1}. "${service.name}" (Display: "${service.display_name}") - sys_id: ${service.sys_id}`);
                });
                
                // Look for "Yardi 7s" specifically
                const yardi7s = yardiBroadSearch.result.find((service: any) => 
                  service.name?.toLowerCase().includes('yardi 7s') || 
                  service.display_name?.toLowerCase().includes('yardi 7s') ||
                  service.name?.toLowerCase().includes('7s') ||
                  service.display_name?.toLowerCase().includes('7s')
                );
                
                if (yardi7s) {
                  console.log(`🎯 Found "Yardi 7s" service: ${yardi7s.name} - sys_id: ${yardi7s.sys_id}`);
                  // Override the businessServiceSysId with the correct one
                  businessServiceSysId = yardi7s.sys_id;
                  console.log(`✅ Updated businessServiceSysId to: ${businessServiceSysId}`);
                } else {
                  console.log('⚠️ Could not find "Yardi 7s" in the available services');
                }
              }
              
              // Also search for all business services to see what's available
              const allServicesSearch = await this.makeRequest(
                `${SERVICENOW_ENDPOINTS.businessServices}?sysparm_fields=sys_id,name,display_name&sysparm_limit=50`,
                'GET'
              );
              console.log('🔍 All available business services (first 50):', allServicesSearch.result);
            } catch (searchError) {
              console.warn('Could not search business services:', searchError);
            }
          }
        } catch (error) {
          console.warn('Could not lookup business service, using text value:', error);
        }
      }

      const incidentData = {
        short_description: `RMR Chat Request: ${issue.substring(0, 100)}`,
        description: description,
        caller_id: callerSysId || user.email, // Use sys_id if found, fallback to email
        urgency: urgency,
        priority: snPriority,
        assignment_group: groupName,
        category: 'inquiry/help',
        subcategory: 'general',
        u_source: 'rmr_chat_bot', // Custom field for tracking
        
        // Primary Service/Application field based on ServiceNow URL analysis
        u_service_application: selectedService?.sys_id || businessServiceSysId || '', // This is the actual field name from ServiceNow
        
        // Fallback fields for compatibility
        u_application: application || '', // Custom field for application/service (text)
        business_service: businessServiceSysId || application || '', // Standard ServiceNow field (prefers sys_id)
        cmdb_ci: businessServiceSysId || application || '', // Configuration Item field
        service: application || '', // Alternative service field
        application: application || '', // Direct application field
        u_service: application || '', // Custom service field
        
        // Add the custom fields discovered in this ServiceNow instance
        u_service_provider: application || '', // Service Provider field found in schema
        u_service_category: application || '', // Service Category field found in schema
        
        state: '1', // New
        contact_type: 'web',
        impact: urgency, // Set impact same as urgency for now
        opened_by: callerSysId || 'rest.user' // Use caller if found, otherwise integration user
      };

      console.log('🔍 ServiceNow Incident Data being sent:', {
        short_description: incidentData.short_description,
        application_provided: application,
        selected_service_sys_id: selectedService?.sys_id,
        business_service_sys_id: businessServiceSysId,
        u_service_application_value: incidentData.u_service_application, // This is the primary field
        business_service_value: incidentData.business_service,
        u_application_value: incidentData.u_application,
        all_application_fields: {
          u_service_application: incidentData.u_service_application, // PRIMARY FIELD
          business_service: incidentData.business_service,
          cmdb_ci: incidentData.cmdb_ci,
          service: incidentData.service,
          application: incidentData.application,
          u_service: incidentData.u_service,
          u_application: incidentData.u_application
        }
      });

      const response = await this.makeRequest(SERVICENOW_ENDPOINTS.incidents, 'POST', incidentData);
      
      if (response.error || !response.result) {
        throw new Error(response.error || 'Failed to create incident');
      }

      const incident = response.result;
      const ticketNumber = incident.number;

      // Immediately retrieve the created incident to verify field population
      console.log('🔍 Retrieving created incident to verify field population...');
      try {
        const verificationResponse = await this.makeRequest(
          `${SERVICENOW_ENDPOINTS.incidents}/${incident.sys_id}?sysparm_fields=number,short_description,u_service_application,business_service,cmdb_ci,service,application,u_service,u_application,caller_id,opened_by,assignment_group,priority,state`,
          'GET'
        );
        
        if (verificationResponse.result) {
          console.log('🔍 Created incident details:', verificationResponse.result);
          
          // Check which Service/Application fields have values
          const serviceAppFields = ['u_service_application', 'business_service', 'cmdb_ci', 'service', 'application', 'u_service', 'u_application', 'u_service_provider', 'u_service_category'];
          serviceAppFields.forEach(field => {
            const value = verificationResponse.result[field];
            if (value && value !== '' && value !== null) {
              console.log(`✅ Field "${field}" has value:`, value);
              if (field === 'u_service_application') {
                console.log(`🎯 PRIMARY FIELD "u_service_application" successfully populated with: ${value}`);
              }
            } else {
              console.log(`❌ Field "${field}" is empty/null`);
            }
          });
        }
      } catch (verificationError) {
        console.warn('Could not retrieve created incident for verification:', verificationError);
      }

      return {
        success: true,
        ticketNumber,
        sys_id: incident.sys_id,
        message: `🎫 **Incident Created Successfully!**

**Ticket Number:** ${ticketNumber}
**Assignment Group:** ${groupName}
**Priority:** ${priority.toUpperCase()}
**Status:** New

Your request has been submitted to our support team. You'll receive email updates at ${user.email}.

**Track your ticket:** [${ticketNumber}](${this.config.instanceUrl}/nav_to.do?uri=incident.do?sys_id=${incident.sys_id})`,
        estimatedResolution: this.getEstimatedResolution(priority)
      };
    } catch (error) {
      console.error('Error creating ServiceNow incident:', error);
      return this.getErrorResponse(error);
    }
  }

  // Create an access request through Service Catalog
  async createAccessRequest(
    requestedForUser: User, // The user who the request is for (could be selected user or authenticated user)
    accessDetails: string,
    assignmentGroup: string = 'general-admin',
    priority: 'low' | 'medium' | 'high' = 'medium',
    additionalInfo?: string,
    hasScreenshots?: boolean,
    hasAttachments?: boolean,
    dueDate?: string,
    businessService?: string,
    cmdbCi?: string,
    catalogItemId?: string,
    authenticatedUser?: User // The user who is making the request (for opened_by field)
  ): Promise<TicketCreateResponse> {
    try {
      const groupName = ASSIGNMENT_GROUPS[assignmentGroup] || ASSIGNMENT_GROUPS['general-admin'];

      // Get the user's ServiceNow sys_id to properly set as requestor
      let requestorSysId: string | null = null;
      try {
        // Use the requestedForUser parameter - this is the selected user from the calling function
        console.log('🔍 Looking up ServiceNow sys_id for user:', requestedForUser.email);
        requestorSysId = await this.createUserIfNotExists(requestedForUser);
        console.log('🔍 Found/created ServiceNow sys_id:', requestorSysId);
      } catch (error) {
        console.warn('Could not find/create user in ServiceNow, using email as fallback:', error);
      }

      // If we have a catalog item ID, create a proper catalog request
      if (catalogItemId) {
        return await this.createCatalogItemRequest(
          requestedForUser,
          catalogItemId,
          accessDetails,
          assignmentGroup,
          priority,
          additionalInfo,
          hasScreenshots,
          hasAttachments,
          dueDate,
          businessService,
          cmdbCi,
          requestorSysId,
          authenticatedUser
        );
      }

      // Fall back to generic access request for backward compatibility
      return await this.createGenericAccessRequest(
        requestedForUser,
        accessDetails,
        assignmentGroup,
        priority,
        additionalInfo,
        hasScreenshots,
        hasAttachments,
        dueDate,
        businessService,
        cmdbCi,
        requestorSysId,
        authenticatedUser
      );
    } catch (error) {
      console.error('Error creating ServiceNow access request:', error);
      return this.getErrorResponse(error);
    }
  }

  // Create a proper ServiceNow catalog item request
  async createCatalogItemRequest(
    requestedForUser: User,
    catalogItemId: string,
    accessDetails: string,
    assignmentGroup: string = 'general-admin',
    priority: 'low' | 'medium' | 'high' = 'medium',
    additionalInfo?: string,
    hasScreenshots?: boolean,
    hasAttachments?: boolean,
    dueDate?: string,
    businessService?: string,
    cmdbCi?: string,
    requestorSysId?: string | null,
    authenticatedUser?: User
  ): Promise<TicketCreateResponse> {
    try {
      const groupName = ASSIGNMENT_GROUPS[assignmentGroup] || ASSIGNMENT_GROUPS['general-admin'];

      // Get the authenticated user's ServiceNow sys_id for the opened_by field
      let authenticatedUserSysId: string | null = null;
      const userForOpenedBy = authenticatedUser || requestedForUser; // Fall back to requestedForUser if no authenticatedUser provided
      try {
        console.log('🔍 Looking up authenticated user sys_id for opened_by field:', userForOpenedBy.email);
        authenticatedUserSysId = await this.createUserIfNotExists(userForOpenedBy);
        console.log('🔍 Found authenticated user sys_id:', authenticatedUserSysId);
      } catch (error) {
        console.warn('Could not find authenticated user in ServiceNow for opened_by field:', error);
      }

      // Build comprehensive description
      let description = `Service Catalog Request submitted through RMR Chat Assistant.

**User Information:**
- Name: ${requestedForUser.name}
- Email: ${requestedForUser.email}
- Department: ${requestedForUser.department}

**Request Details:**
${accessDetails}`;

      if (additionalInfo && additionalInfo.trim()) {
        description += `

**Additional Details:**
${additionalInfo}`;
      }

      if (hasScreenshots || hasAttachments) {
        description += `

**Attachments Available:**`;
        if (hasScreenshots) {
          description += `
- Screenshots: Yes (will be provided via email or direct contact)`;
        }
        if (hasAttachments) {
          description += `
- Additional Files: Yes (will be provided via email or direct contact)`;
        }
      }

      description += `

**Request Information:**
- Submitted: ${new Date().toISOString()}
- Source: RMR Chat Assistant
- Assignment Group: ${groupName}
- Catalog Item ID: ${catalogItemId}
- Request Type: Service Catalog Request
- Requestor ServiceNow ID: ${requestorSysId || 'Not found - using email'}
- Opened By: ${authenticatedUserSysId || userForOpenedBy.email} (${userForOpenedBy.name})`;

      // Step 1: Create the Service Catalog Request (sc_request)
      const requestData = {
        short_description: `Catalog Request: ${accessDetails.substring(0, 100)}`,
        description: description,
        requested_for: requestorSysId || requestedForUser.email,
        opened_by: authenticatedUserSysId || 'rest.user', // Use authenticated user, not the requestor
        priority: PRIORITY_MAPPING[priority].priority,
        urgency: PRIORITY_MAPPING[priority].urgency,
        due_date: dueDate || undefined,
        state: 'in_process', // Set to in process for catalog requests
        request_state: 'in_process',
        stage: 'request_approved'
      };

      console.log('🎫 Creating ServiceNow Catalog Request:', {
        ...requestData,
        catalogItemId: catalogItemId,
        businessService: businessService,
        cmdbCi: cmdbCi
      });

      const scRequestResponse = await this.makeRequest(SERVICENOW_ENDPOINTS.accessRequests, 'POST', requestData);
      
      if (scRequestResponse.error || !scRequestResponse.result) {
        throw new Error(scRequestResponse.error || 'Failed to create service catalog request');
      }

      const scRequest = scRequestResponse.result;
      const requestNumber = scRequest.number;

      // Step 2: Create the Request Item (sc_req_item) linked to the catalog item
      const requestItemData = {
        request: scRequest.sys_id, // Link to the parent request
        cat_item: catalogItemId, // The specific catalog item being requested
        short_description: `${accessDetails.substring(0, 100)}`,
        description: accessDetails,
        state: '1', // Open
        stage: 'request_approved',
        priority: PRIORITY_MAPPING[priority].priority,
        urgency: PRIORITY_MAPPING[priority].urgency,
        due_date: dueDate || undefined,
        business_service: businessService || cmdbCi || undefined,
        cmdb_ci: cmdbCi || businessService || undefined,
        u_service_application: businessService || cmdbCi || undefined, // Primary Service/Application field (same as incidents)
        opened_by: authenticatedUserSysId || 'rest.user', // Use authenticated user, not the requestor
        requested_for: requestorSysId || requestedForUser.email,
        assignment_group: groupName
      };

      console.log('🎫 Creating ServiceNow Request Item:', requestItemData);

      const reqItemResponse = await this.makeRequest(SERVICENOW_ENDPOINTS.catalogRequestItems, 'POST', requestItemData);
      
      if (reqItemResponse.error || !reqItemResponse.result) {
        console.warn('Failed to create request item, but main request created successfully');
      }

      return {
        success: true,
        ticketNumber: requestNumber,
        sys_id: scRequest.sys_id,
        message: `🔑 **Service Catalog Request Created Successfully!**

**Request Number:** ${requestNumber}
**Catalog Item:** ${catalogItemId}
**Assignment Group:** ${groupName}
**Priority:** ${priority.toUpperCase()}
${dueDate ? `**Due Date:** ${new Date(dueDate).toLocaleDateString()}` : ''}
**Status:** In Process

Your service catalog request has been submitted and is being processed.

**Track your request:** [${requestNumber}](${this.config.instanceUrl}/nav_to.do?uri=sc_request.do?sys_id=${scRequest.sys_id})`,
        estimatedResolution: '1-3 business days'
      };
    } catch (error) {
      console.error('Error creating ServiceNow catalog item request:', error);
      return this.getErrorResponse(error);
    }
  }

  // Fallback method for generic access requests (backward compatibility)
  async createGenericAccessRequest(
    requestedForUser: User,
    accessDetails: string,
    assignmentGroup: string = 'general-admin',
    priority: 'low' | 'medium' | 'high' = 'medium',
    additionalInfo?: string,
    hasScreenshots?: boolean,
    hasAttachments?: boolean,
    dueDate?: string,
    businessService?: string,
    cmdbCi?: string,
    requestorSysId?: string | null,
    authenticatedUser?: User
  ): Promise<TicketCreateResponse> {
    try {
      const groupName = ASSIGNMENT_GROUPS[assignmentGroup] || ASSIGNMENT_GROUPS['general-admin'];

      // Get the authenticated user's ServiceNow sys_id for the opened_by field
      let authenticatedUserSysId: string | null = null;
      const userForOpenedBy = authenticatedUser || requestedForUser; // Fall back to requestedForUser if no authenticatedUser provided
      try {
        console.log('🔍 Looking up authenticated user sys_id for opened_by field:', userForOpenedBy.email);
        authenticatedUserSysId = await this.createUserIfNotExists(userForOpenedBy);
        console.log('🔍 Found authenticated user sys_id:', authenticatedUserSysId);
      } catch (error) {
        console.warn('Could not find authenticated user in ServiceNow for opened_by field:', error);
      }

      // Build the description with all available information
      let description = `Access request submitted through RMR Chat Assistant.

**User Information:**
- Name: ${requestedForUser.name}
- Email: ${requestedForUser.email}
- Department: ${requestedForUser.department}

**Access Request Details:**
${accessDetails}`;

      // Add additional information if provided
      if (additionalInfo && additionalInfo.trim()) {
        description += `

**Additional Details:**
${additionalInfo}`;
      }

      // Add attachment information if indicated
      if (hasScreenshots || hasAttachments) {
        description += `

**Attachments Available:**`;
        if (hasScreenshots) {
          description += `
- Screenshots: Yes (will be provided via email or direct contact)`;
        }
        if (hasAttachments) {
          description += `
- Additional Files: Yes (will be provided via email or direct contact)`;
        }
      }

      description += `

**Request Information:**
- Submitted: ${new Date().toISOString()}
- Source: RMR Chat Assistant
- Assignment Group: ${groupName}
- Request Type: Access Request
- Requestor ServiceNow ID: ${requestorSysId || 'Not found - using email'}
- Opened By: ${authenticatedUserSysId || userForOpenedBy.email} (${userForOpenedBy.name})

This request requires approval and will be processed by the appropriate administrators.`;

      const requestData = {
        short_description: `Access Request: ${accessDetails.substring(0, 100)}`,
        description: description,
        requested_for: requestorSysId || requestedForUser.email, // Use sys_id if found, fallback to email
        assignment_group: groupName,
        priority: PRIORITY_MAPPING[priority].priority,
        urgency: PRIORITY_MAPPING[priority].urgency,
        due_date: dueDate || undefined, // Add due date if provided
        business_service: businessService || cmdbCi || undefined, // Service/Application field
        cmdb_ci: cmdbCi || businessService || undefined, // Configuration Item field
        u_service_application: businessService || cmdbCi || undefined, // Primary Service/Application field (same as incidents)
        state: '1', // Requested
        request_state: 'requested',
        stage: 'request_approved', // Assuming pre-approved through chat
        opened_by: authenticatedUserSysId || 'rest.user' // Use authenticated user, not the requestor
      };

      console.log('🎫 ServiceNow Access Request Data:', {
        ...requestData,
        dueDate: dueDate,
        businessService: businessService,
        cmdbCi: cmdbCi,
        hasServiceApplication: !!(businessService || cmdbCi),
        requestor_sys_id: requestorSysId,
        authenticated_user_sys_id: authenticatedUserSysId,
        service_application_fields: {
          business_service: requestData.business_service,
          cmdb_ci: requestData.cmdb_ci,
          u_service_application: requestData.u_service_application
        }
      });

      const response = await this.makeRequest(SERVICENOW_ENDPOINTS.accessRequests, 'POST', requestData);
      
      if (response.error || !response.result) {
        throw new Error(response.error || 'Failed to create access request');
      }

      const request = response.result;
      const requestNumber = request.number;

      return {
        success: true,
        ticketNumber: requestNumber,
        sys_id: request.sys_id,
        message: `🔑 **Access Request Created Successfully!**

**Request Number:** ${requestNumber}
**Assignment Group:** ${groupName}
**Priority:** ${priority.toUpperCase()}
**Status:** Submitted for Approval

Your access request has been submitted for review. Manager approval may be required depending on the type of access requested.

**Track your request:** [${requestNumber}](${this.config.instanceUrl}/nav_to.do?uri=sc_request.do?sys_id=${request.sys_id})`,
        estimatedResolution: '1-2 business days (pending approval)'
      };
    } catch (error) {
      console.error('Error creating ServiceNow access request:', error);
      return this.getErrorResponse(error);
    }
  }

  // Create an onboarding request
  async createOnboardingRequest(
    user: User,
    onboardingDetails: string,
    assignmentGroup: string = 'hr-onboarding',
    priority: 'low' | 'medium' | 'high' = 'high',
    additionalInfo?: string,
    hasScreenshots?: boolean,
    hasAttachments?: boolean
  ): Promise<TicketCreateResponse> {
    try {
      const groupName = ASSIGNMENT_GROUPS[assignmentGroup] || ASSIGNMENT_GROUPS['hr-onboarding'];

      // Get the user's ServiceNow sys_id to properly set as requestor
      let requestorSysId: string | null = null;
      try {
        requestorSysId = await this.createUserIfNotExists(user);
      } catch (error) {
        console.warn('Could not find/create user in ServiceNow, using email as fallback:', error);
      }

      // Build the description with all available information
      let description = `New employee onboarding request submitted through RMR Chat Assistant.

**Requester Information:**
- Name: ${user.name}
- Email: ${user.email}
- Department: ${user.department}

**Onboarding Request Details:**
${onboardingDetails}`;

      // Add additional information if provided
      if (additionalInfo && additionalInfo.trim()) {
        description += `

**Additional Details:**
${additionalInfo}`;
      }

      // Add attachment information if indicated
      if (hasScreenshots || hasAttachments) {
        description += `

**Attachments Available:**`;
        if (hasScreenshots) {
          description += `
- Screenshots: Yes (will be provided via email or direct contact)`;
        }
        if (hasAttachments) {
          description += `
- Additional Files: Yes (will be provided via email or direct contact)`;
        }
      }

      description += `

**Request Information:**
- Submitted: ${new Date().toISOString()}
- Source: RMR Chat Assistant
- Assignment Group: ${groupName}
- Request Type: Employee Onboarding
- Requestor ServiceNow ID: ${requestorSysId || 'Not found - using email'}

**Standard Onboarding Includes:**
- Equipment provisioning (laptop, monitor, peripherals)
- Account creation (Active Directory, email)
- Application access (Yardi, ADP, role-specific tools)
- Security setup (VPN, badge access)
- Welcome materials and documentation

This request will be coordinated between HR and IT teams.`;

      const requestData = {
        short_description: `Employee Onboarding: ${onboardingDetails.substring(0, 100)}`,
        description: description,
        requested_for: requestorSysId || user.email, // Use sys_id if found, fallback to email
        assignment_group: groupName,
        priority: PRIORITY_MAPPING[priority].priority,
        urgency: PRIORITY_MAPPING[priority].urgency,
        state: '1', // Requested
        request_state: 'requested',
        opened_by: requestorSysId || 'rest.user' // Use requestor if found, otherwise integration user
      };

      const response = await this.makeRequest(SERVICENOW_ENDPOINTS.onboardingRequests, 'POST', requestData);
      
      if (response.error || !response.result) {
        throw new Error(response.error || 'Failed to create onboarding request');
      }

      const request = response.result;
      const requestNumber = request.number;

      return {
        success: true,
        ticketNumber: requestNumber,
        sys_id: request.sys_id,
        message: `👤 **Onboarding Request Created Successfully!**

**Request Number:** ${requestNumber}
**Assignment Group:** ${groupName}
**Priority:** ${priority.toUpperCase()}
**Status:** In Process

Your onboarding request has been submitted. Our HR and IT teams will coordinate to ensure everything is ready for the employee's start date.

**Typical Timeline:** 3-5 business days
**Next Steps:** HR will reach out to gather additional details

**Track your request:** [${requestNumber}](${this.config.instanceUrl}/nav_to.do?uri=sc_request.do?sys_id=${request.sys_id})`,
        estimatedResolution: '3-5 business days'
      };
    } catch (error) {
      console.error('Error creating ServiceNow onboarding request:', error);
      return this.getErrorResponse(error);
    }
  }

  private getEstimatedResolution(priority: 'low' | 'medium' | 'high'): string {
    switch (priority) {
      case 'high': return '2-4 hours';
      case 'medium': return '4-8 hours';
      case 'low': return '1-2 business days';
      default: return '1 business day';
    }
  }

  // Fetch all available business services for the auto-complete field
  async getBusinessServices(): Promise<Array<{sys_id: string, name: string, display_name: string}>> {
    try {
      console.log('🔍 Fetching all business services from ServiceNow...');
      const response = await this.makeRequest(
        `${SERVICENOW_ENDPOINTS.businessServices}?sysparm_query=active=true&sysparm_fields=sys_id,name,display_name&sysparm_limit=1000&sysparm_order_by=name`,
        'GET'
      );
      
      if (response.result) {
        console.log(`✅ Found ${response.result.length} business services`);
        
        // Log all services for debugging
        const services = response.result.map((service: any) => ({
          sys_id: service.sys_id,
          name: service.name || '',
          display_name: service.display_name || service.name || ''
        }));
        
        console.log('📋 All business services:', services);
        
        // Log the first 10 services with details
        console.log('🔍 First 10 services details:');
        services.slice(0, 10).forEach((service, index) => {
          console.log(`  ${index + 1}. Name: "${service.name}" | Display: "${service.display_name}" | ID: ${service.sys_id.substring(0, 8)}...`);
        });
        
        // Look specifically for Yardi services
        const yardiServices = services.filter(s => 
          s.name.toLowerCase().includes('yardi') || 
          (s.display_name || '').toLowerCase().includes('yardi')
        );
        console.log('🏢 Yardi services found:', yardiServices);
        console.log('🏢 Yardi services details:');
        yardiServices.forEach((service, index) => {
          console.log(`  ${index + 1}. Name: "${service.name}" | Display: "${service.display_name}" | ID: ${service.sys_id.substring(0, 8)}...`);
        });
        
        // Look specifically for anything with "7s" or "7S"
        const sevenSServices = services.filter(s => 
          s.name.toLowerCase().includes('7s') || 
          (s.display_name || '').toLowerCase().includes('7s')
        );
        console.log('🔢 Services containing "7S":', sevenSServices);
        sevenSServices.forEach((service, index) => {
          console.log(`  ${index + 1}. Name: "${service.name}" | Display: "${service.display_name}" | ID: ${service.sys_id.substring(0, 8)}...`);
        });
        
        return services;
      }
      return [];
    } catch (error) {
      console.error('Error fetching business services:', error);
      return [];
    }
  }

  // Search business services by query string
  async searchBusinessServices(query: string): Promise<Array<{sys_id: string, name: string, display_name: string}>> {
    if (!query || query.trim().length < 2) {
      return [];
    }
    
    try {
      console.log(`🔍 Searching business services for: "${query}"`);
      const encodedQuery = encodeURIComponent(query.toLowerCase());
      const response = await this.makeRequest(
        `${SERVICENOW_ENDPOINTS.businessServices}?sysparm_query=active=true^nameLIKE${encodedQuery}^ORdisplay_nameLIKE${encodedQuery}&sysparm_fields=sys_id,name,display_name&sysparm_limit=50&sysparm_order_by=name`,
        'GET'
      );
      
      if (response.result) {
        console.log(`✅ Found ${response.result.length} matching business services`);
        return response.result.map((service: any) => ({
          sys_id: service.sys_id,
          name: service.name || '',
          display_name: service.display_name || service.name || ''
        }));
      }
      return [];
    } catch (error) {
      console.error('Error searching business services:', error);
      return [];
    }
  }

  private getErrorResponse(error: any): TicketCreateResponse {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return {
      success: false,
      message: `❌ **Unable to create ServiceNow request**

There was an issue connecting to ServiceNow. Please try one of these alternatives:

🔧 **IT Support:** Call extension 5555
📧 **Email:** itsupport@rmr.com  
🌐 **ServiceNow Portal:** ${this.config.instanceUrl}

**Error details:** ${errorMessage}

We apologize for the inconvenience. Our IT team can help you directly.`
    };
  }
}

// Export singleton instance
export const serviceNowAPI = new ServiceNowAPI();

// Export the main function used by the chat interface
export const createServiceNowTicket = async (
  user: User, 
  requestDetails: string
): Promise<TicketCreateResponse> => {
  try {
    console.log('🔍 Raw requestDetails received:', requestDetails);
    
    // Parse the request details to determine type and routing
    const details = JSON.parse(requestDetails);
    console.log('🔍 Parsed details:', details);
    
    const { 
      requestType, 
      assignmentGroup, 
      application, 
      priority = 'medium',
      dueDate,
      cmdb_ci,
      business_service,
      catalogItemId,
      additionalDetails,
      hasScreenshots,
      hasAttachments,
      contactMethod,
      notes,
      urgency,
      question,
      selectedService,
      requestingFor,
      selectedUser
    } = details;

    console.log('🔍 Extracted application field:', application);
    console.log('🔍 Selected ServiceNow service:', selectedService);
    console.log('🔍 Requesting for:', requestingFor);
    console.log('🔍 Selected user:', selectedUser);
    
    const description = question || requestDetails;
    
    // Use urgency from confirmation dialog if available, otherwise fall back to priority
    const finalPriority = urgency || priority;
    
    // Determine the actual user for the request
    let finalUser = user; // Default to authenticated user
    if (requestingFor === 'someone_else' && selectedUser) {
      // Use the selected user from the form
      finalUser = {
        id: selectedUser.user_name || selectedUser.sys_id,
        name: `${selectedUser.first_name} ${selectedUser.last_name}`.trim(),
        email: typeof selectedUser.email === 'string' ? selectedUser.email : selectedUser.email?.display_value || selectedUser.user_name,
        department: typeof selectedUser.department === 'string' ? selectedUser.department : selectedUser.department?.display_value || 'Unknown',
        role: 'employee',
        isActive: selectedUser.active === 'true' || selectedUser.active === true
      };
      console.log('🔍 Using selected user for request:', finalUser);
    }
    
    // Use ServiceNow service sys_id if available, otherwise fall back to application name
    const finalApplication = selectedService?.sys_id || cmdb_ci || business_service || application;
    const finalApplicationName = selectedService?.display_name || selectedService?.name || application;
    
    console.log('🔍 Final application for ServiceNow:', { 
      sys_id: selectedService?.sys_id || cmdb_ci || business_service, 
      name: finalApplicationName 
    });
    
    // Combine additional details and notes
    let combinedAdditionalInfo = '';
    if (additionalDetails && additionalDetails.trim()) {
      combinedAdditionalInfo += additionalDetails.trim();
    }
    if (notes && notes.trim()) {
      if (combinedAdditionalInfo) combinedAdditionalInfo += '\n\n';
      combinedAdditionalInfo += `**IT Team Notes:** ${notes.trim()}`;
    }
    if (contactMethod && contactMethod !== 'email') {
      if (combinedAdditionalInfo) combinedAdditionalInfo += '\n\n';
      combinedAdditionalInfo += `**Preferred Contact:** ${contactMethod === 'phone' ? 'Phone call for urgent updates' : 'Microsoft Teams messaging'}`;
    }

    switch (requestType) {
      case 'access':
        return await serviceNowAPI.createAccessRequest(
          finalUser, // The user the request is for (selected user or authenticated user)
          description, 
          assignmentGroup, 
          finalPriority,
          combinedAdditionalInfo,
          hasScreenshots,
          hasAttachments,
          dueDate,
          finalApplication, // Use sys_id if available
          finalApplication, // Use sys_id for cmdb_ci as well
          catalogItemId,
          user // Pass the original authenticated user for opened_by field
        );
      
      case 'onboarding':
        return await serviceNowAPI.createOnboardingRequest(
          finalUser, // Use finalUser instead of user
          description, 
          assignmentGroup, 
          finalPriority || 'high',
          combinedAdditionalInfo,
          hasScreenshots,
          hasAttachments
        );
      
      case 'incident':
      default:
        return await serviceNowAPI.createIncident(
          finalUser, // Use finalUser instead of user
          description, 
          assignmentGroup, 
          finalPriority,
          combinedAdditionalInfo,
          hasScreenshots,
          hasAttachments,
          finalApplication, // Use sys_id if available, otherwise application name
          selectedService   // Pass the full service object for reference
        );
    }
  } catch (error) {
    // If parsing fails, treat as regular incident
    return await serviceNowAPI.createIncident(user, requestDetails, 'general-support', 'medium', undefined, false, false, undefined, undefined);
  }
};
