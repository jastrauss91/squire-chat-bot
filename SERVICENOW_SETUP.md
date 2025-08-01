# ServiceNow API Integration Setup Guide

This guide will help you configure the Squire chat bot to integrate with your ServiceNow instance.

## Prerequisites

1. **ServiceNow Instance Access**: Admin access to your ServiceNow instance
2. **API User Account**: A dedicated ServiceNow user account for API integration
3. **Table Access**: Permissions to create records in incident and service catalog tables

## Step 1: Create ServiceNow Integration User

1. **Log into ServiceNow** as an administrator
2. **Navigate to** System Security > Users and Groups > Users
3. **Create a new user** with these settings:
   - **User ID**: `squire_integration`
   - **First Name**: `Squire`
   - **Last Name**: `Chat Bot`
   - **Email**: `noreply+squire@yourdomain.com`
   - **Active**: ✅ Checked
   - **Web Service Access Only**: ✅ Checked

## Step 2: Assign Required Roles

Assign these roles to the integration user:

### Essential Roles:
- **`incident_manager`** - Create and manage incidents
- **`catalog_user`** - Create service catalog requests
- **`web_service_user`** - API access
- **`rest_service`** - REST API access

### Optional Roles (for enhanced functionality):
- **`user_admin`** - User lookup and management
- **`knowledge_admin`** - Knowledge base integration

## Step 3: Configure Table Access

Ensure the integration user can access these tables:

### Required Tables:
- **`incident`** - For IT support tickets
- **`sc_request`** - For access requests and onboarding
- **`sys_user`** - For user lookup
- **`sys_user_group`** - For assignment group lookup

### Table Permissions:
1. Navigate to **System Security > Access Control (ACL)**
2. For each table, ensure the integration user has:
   - **Create** permissions
   - **Read** permissions
   - **Write** permissions (for status updates)

## Step 4: Set Up Assignment Groups

Create or verify these assignment groups exist:

### Support Groups (for incidents):
- `Yardi Support Team`
- `Email & Collaboration`
- `Network Operations`
- `Hardware Support`
- `Software Support`
- `IT Service Desk` (default)

### Admin Groups (for access requests):
- `Yardi Administrators`
- `Active Directory Administrators`
- `File System Administrators`
- `Exchange Administrators`

### Onboarding Groups:
- `HR Onboarding Team`
- `Equipment Provisioning`
- `Access Management`

## Step 5: Configure Environment Variables

1. **Copy the environment template**:
   ```bash
   cp .env.example .env.local
   ```

2. **Update the configuration**:
   ```env
   VITE_SERVICENOW_INSTANCE=https://your-instance.service-now.com
   VITE_SERVICENOW_USERNAME=squire_integration
   VITE_SERVICENOW_PASSWORD=your_secure_password
   ```

## Step 6: Test the Integration

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Test ticket creation**:
   - Open the chat interface
   - Ask a question that would create a ticket
   - Give negative feedback to trigger ticket creation
   - Verify the ticket appears in ServiceNow

## Step 7: Production Configuration

### Security Best Practices:

1. **Use OAuth instead of basic auth** (recommended for production)
2. **Enable IP restrictions** on the integration user
3. **Set up audit logging** for API access
4. **Use environment-specific instances** (dev/staging/prod)

### OAuth Setup (Optional but Recommended):

1. **Navigate to** System OAuth > Application Registry
2. **Create a new OAuth application**:
   - **Name**: `Squire Chat Bot`
   - **Client ID**: Auto-generated
   - **Redirect URL**: Your application URL
   - **Scope**: Use tables and REST API

3. **Update environment variables**:
   ```env
   VITE_SERVICENOW_CLIENT_ID=your_client_id
   VITE_SERVICENOW_CLIENT_SECRET=your_client_secret
   ```

## ServiceNow Table Structure

### Incident Table (`incident`):
```json
{
  "short_description": "Brief issue description",
  "description": "Detailed description with user info",
  "caller_id": "user_email@company.com",
  "urgency": "1|2|3",
  "priority": "1|2|3|4",
  "assignment_group": "Support Group Name",
  "category": "IT Support",
  "state": "1", // New
  "contact_type": "Web"
}
```

### Service Catalog Request (`sc_request`):
```json
{
  "short_description": "Request description",
  "description": "Detailed request information",
  "requested_for": "user_email@company.com",
  "assignment_group": "Admin Group Name",
  "priority": "1|2|3|4",
  "state": "1", // Requested
  "request_state": "requested"
}
```

## Troubleshooting

### Common Issues:

1. **401 Unauthorized**:
   - Check username/password
   - Verify user has `web_service_user` role
   - Ensure user is active

2. **403 Forbidden**:
   - Check table ACL permissions
   - Verify required roles are assigned
   - Check IP restrictions

3. **404 Not Found**:
   - Verify ServiceNow instance URL
   - Check API endpoint paths
   - Ensure tables exist

4. **CORS Issues**:
   - Configure CORS policy in ServiceNow
   - Check browser developer tools
   - Verify request headers

### Debug Mode:

Enable debug logging by opening browser developer tools and checking the console for ServiceNow API responses.

### ServiceNow System Logs:

Check these logs in ServiceNow:
- **System Logs > REST Messages**
- **System Logs > Transactions**
- **System Security > Authentication**

## Support

For additional help:
- Check ServiceNow Developer Documentation
- Review ServiceNow Community forums
- Contact your ServiceNow administrator

## Security Notes

⚠️ **Important Security Considerations**:

1. **Never commit credentials** to source control
2. **Use strong passwords** for integration accounts
3. **Regularly rotate API credentials**
4. **Monitor API usage** through ServiceNow logs
5. **Limit user permissions** to minimum required
6. **Use HTTPS only** for all API communications
