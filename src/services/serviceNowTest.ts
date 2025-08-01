import { serviceNowAPI } from './serviceNowAPI';
import { User } from '../types';

// Test results interface
interface TestResult {
  name: string;
  success: boolean;
  message: string;
  data?: any;
  error?: any;
}

// Comprehensive ServiceNow API test suite
export class ServiceNowTestSuite {
  private results: TestResult[] = [];
  private testUser: User = {
    id: 'test-user',
    name: 'Test User',
    email: 'test@rmr.com',
    department: 'IT',
    role: 'employee',
    isActive: true
  };

  // Run all tests
  async runAllTests(): Promise<TestResult[]> {
    console.log('🧪 Starting ServiceNow API Test Suite...');
    this.results = [];

    await this.testConnection();
    await this.testReadIncidents();
    await this.testReadServiceRequests();
    await this.testCreateIncident();
    await this.testCreateAccessRequest();
    await this.testCreateOnboardingRequest();

    this.printResults();
    return this.results;
  }

  // Test 1: Basic connectivity
  async testConnection(): Promise<void> {
    try {
      console.log('🔌 Testing ServiceNow connection...');
      const response = await serviceNowAPI.testConnection();
      
      if (response.error) {
        throw new Error(response.error);
      }

      const incidents = response.result;
      this.addResult({
        name: 'Connection Test',
        success: true,
        message: `✅ Connected successfully! Found ${incidents?.length || 0} recent incidents.`,
        data: incidents
      });
    } catch (error) {
      this.addResult({
        name: 'Connection Test',
        success: false,
        message: `❌ Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  // Test 2: Read existing incidents
  async testReadIncidents(): Promise<void> {
    try {
      console.log('📋 Testing incident reading...');
      const response = await serviceNowAPI.getIncidents({ limit: 10 });
      
      if (response.error) {
        throw new Error(response.error);
      }

      const incidents = response.result || [];
      this.addResult({
        name: 'Read Incidents',
        success: true,
        message: `✅ Successfully read ${incidents.length} incidents from ServiceNow.`,
        data: {
          count: incidents.length,
          sample: incidents.slice(0, 3).map((inc: any) => ({
            number: inc.number,
            description: inc.short_description,
            state: inc.state,
            created: inc.created_on
          }))
        }
      });
    } catch (error) {
      this.addResult({
        name: 'Read Incidents',
        success: false,
        message: `❌ Failed to read incidents: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  // Test 3: Read service requests
  async testReadServiceRequests(): Promise<void> {
    try {
      console.log('🎟️ Testing service request reading...');
      const response = await serviceNowAPI.getServiceRequests({ limit: 10 });
      
      if (response.error) {
        throw new Error(response.error);
      }

      const requests = response.result || [];
      this.addResult({
        name: 'Read Service Requests',
        success: true,
        message: `✅ Successfully read ${requests.length} service requests from ServiceNow.`,
        data: {
          count: requests.length,
          sample: requests.slice(0, 3).map((req: any) => ({
            number: req.number,
            description: req.short_description,
            state: req.state,
            created: req.created_on
          }))
        }
      });
    } catch (error) {
      this.addResult({
        name: 'Read Service Requests',
        success: false,
        message: `❌ Failed to read service requests: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  // Test 4: Create incident
  async testCreateIncident(): Promise<void> {
    try {
      console.log('🎫 Testing incident creation...');
      const testIssue = `Test incident created by Squire API test at ${new Date().toISOString()}`;
      const result = await serviceNowAPI.createIncident(
        this.testUser,
        testIssue,
        'general-support',
        'low'
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      this.addResult({
        name: 'Create Incident',
        success: true,
        message: `✅ Successfully created incident: ${result.ticketNumber}`,
        data: {
          ticketNumber: result.ticketNumber,
          sysId: result.sys_id,
          estimatedResolution: result.estimatedResolution
        }
      });
    } catch (error) {
      this.addResult({
        name: 'Create Incident',
        success: false,
        message: `❌ Failed to create incident: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  // Test 5: Create access request
  async testCreateAccessRequest(): Promise<void> {
    try {
      console.log('🔑 Testing access request creation...');
      const accessDetails = `Test access request created by Squire API test at ${new Date().toISOString()}`;
      const result = await serviceNowAPI.createAccessRequest(
        this.testUser,
        accessDetails,
        'general-admin',
        'medium'
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      this.addResult({
        name: 'Create Access Request',
        success: true,
        message: `✅ Successfully created access request: ${result.ticketNumber}`,
        data: {
          ticketNumber: result.ticketNumber,
          sysId: result.sys_id,
          estimatedResolution: result.estimatedResolution
        }
      });
    } catch (error) {
      this.addResult({
        name: 'Create Access Request',
        success: false,
        message: `❌ Failed to create access request: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  // Test 6: Create onboarding request
  async testCreateOnboardingRequest(): Promise<void> {
    try {
      console.log('👤 Testing onboarding request creation...');
      const onboardingDetails = `Test onboarding request created by Squire API test at ${new Date().toISOString()}`;
      const result = await serviceNowAPI.createOnboardingRequest(
        this.testUser,
        onboardingDetails,
        'hr-onboarding',
        'high'
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      this.addResult({
        name: 'Create Onboarding Request',
        success: true,
        message: `✅ Successfully created onboarding request: ${result.ticketNumber}`,
        data: {
          ticketNumber: result.ticketNumber,
          sysId: result.sys_id,
          estimatedResolution: result.estimatedResolution
        }
      });
    } catch (error) {
      this.addResult({
        name: 'Create Onboarding Request',
        success: false,
        message: `❌ Failed to create onboarding request: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error
      });
    }
  }

  private addResult(result: TestResult): void {
    this.results.push(result);
    console.log(`${result.success ? '✅' : '❌'} ${result.name}: ${result.message}`);
  }

  private printResults(): void {
    console.log('\n📊 ServiceNow API Test Results:');
    console.log('=' .repeat(50));
    
    const passed = this.results.filter(r => r.success).length;
    const total = this.results.length;
    
    this.results.forEach(result => {
      console.log(`${result.success ? '✅' : '❌'} ${result.name}`);
      console.log(`   ${result.message}`);
      if (result.data) {
        console.log(`   Data:`, result.data);
      }
      if (result.error) {
        console.log(`   Error:`, result.error);
      }
      console.log('');
    });
    
    console.log(`📈 Summary: ${passed}/${total} tests passed`);
    console.log('=' .repeat(50));
    
    if (passed === total) {
      console.log('🎉 All tests passed! ServiceNow integration is working correctly.');
    } else {
      console.log('⚠️  Some tests failed. Check the errors above for troubleshooting.');
    }
  }
}

// Legacy test functions for backward compatibility
export const testServiceNowConnection = async (): Promise<{
  success: boolean;
  message: string;
  details?: any;
}> => {
  const testSuite = new ServiceNowTestSuite();
  const results = await testSuite.runAllTests();
  
  const allPassed = results.every(r => r.success);
  const passed = results.filter(r => r.success).length;
  
  return {
    success: allPassed,
    message: allPassed 
      ? `✅ All ${results.length} ServiceNow tests passed!`
      : `⚠️  ${passed}/${results.length} tests passed. Check console for details.`,
    details: results
  };
};

// Quick test functions for browser console
export const runServiceNowTest = () => {
  console.log('🔧 Running ServiceNow API test suite...');
  testServiceNowConnection().then(result => {
    console.log('ServiceNow Test Result:', result);
  });
};

export const runQuickConnectionTest = async () => {
  console.log('⚡ Running quick ServiceNow connection test...');
  try {
    const response = await serviceNowAPI.testConnection();
    if (response.error) {
      console.log('❌ Connection failed:', response.error);
    } else {
      console.log('✅ Connection successful! Sample data:', response.result?.slice(0, 2));
    }
  } catch (error) {
    console.log('❌ Connection test failed:', error);
  }
};

export const readMyTickets = async (email: string = 'test@rmr.com') => {
  console.log(`🎫 Reading tickets for: ${email}`);
  try {
    const incidents = await serviceNowAPI.getIncidents({ 
      caller_id: email, 
      limit: 10 
    });
    
    const requests = await serviceNowAPI.getServiceRequests({ 
      requested_for: email, 
      limit: 10 
    });
    
    console.log('📋 Your Incidents:', incidents.result || []);
    console.log('🎟️  Your Service Requests:', requests.result || []);
  } catch (error) {
    console.log('❌ Failed to read tickets:', error);
  }
};

// Make test functions globally available for debugging
if (typeof window !== 'undefined') {
  (window as any).testServiceNow = runServiceNowTest;
  (window as any).testServiceNowConnection = runQuickConnectionTest;
  (window as any).readMyTickets = readMyTickets;
  (window as any).serviceNowAPI = serviceNowAPI;
  (window as any).ServiceNowTestSuite = ServiceNowTestSuite;
}
