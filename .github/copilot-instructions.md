<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# RMR Internal Assistant - Copilot Instructions

This is a React TypeScript application for RMR Group's internal IT assistant chat widget that integrates with SharePoint.

## Project Overview
- **Purpose**: Reduce repetitive IT inquiries by providing AI-powered chat assistance
- **Target Users**: RMR Group employees across all departments
- **Integration**: Embedded as floating widget in SharePoint (RMR Connect)
- **Tech Stack**: React 18 + TypeScript + Vite + Tailwind CSS

## Key Features
1. **Interactive Chat Assistant** - AI-powered responses with custom knowledge base
2. **FAQ Knowledge Base** - Searchable questions with rich content support
3. **Resource Directory** - Links to company tools and resources
4. **Admin Panel** - Content management and analytics for IT staff
5. **SharePoint Integration** - Single sign-on and data storage
6. **ServiceNow Integration** - Ticket creation and escalation
7. **Analytics & Reporting** - Usage tracking and feedback collection

## Architecture Guidelines
### Component Structure
- `src/components/chat/` - Chat widget and message components
- `src/components/admin/` - Admin panel and management interfaces
- `src/services/` - API integrations and business logic
- `src/types/` - TypeScript interfaces and type definitions
- `src/utils/` - Helper functions and utilities

### Key Integrations
1. **SharePoint Online** - Document storage, user authentication
2. **Active Directory** - User profiles and permissions
3. **ServiceNow** - Ticketing system for escalations
4. **Microsoft Graph API** - User data and organization info

## Development Guidelines
### Code Style
- Use TypeScript strict mode with proper type definitions
- Follow React functional components with hooks
- Implement error boundaries and proper error handling
- Use Tailwind CSS for consistent styling with RMR brand colors
- Ensure accessibility (WCAG 2.1 AA compliance)

### State Management
- React hooks for local component state
- Context API for global app state
- React Query for server state and caching
- Local storage for user preferences

### API Integration
- Async/await for all API calls
- Proper error handling with user-friendly messages
- Loading states and optimistic updates
- Retry logic for failed requests

## RMR Brand Guidelines
### Colors
- Primary: `#1e40af` (RMR Blue)
- Secondary: `#059669` (RMR Green)  
- Accent: `#dc2626` (RMR Red)
- Text: `#374151` (Dark Gray)
- Background: `#f8fafc` (Light Gray)

### Typography
- Font Family: Inter (Google Fonts)
- Use semantic heading hierarchy
- Consistent spacing and sizing

## SharePoint Deployment
### Widget Integration
- Designed as floating chat bubble
- Position: Bottom-right corner (configurable)
- Non-intrusive design that doesn't interfere with SharePoint UI
- Responsive for mobile users

### Security Considerations
- Use SharePoint's built-in authentication
- Respect user permissions and department access
- Sanitize all user inputs
- Implement CSP headers for XSS protection

## Performance Requirements
- Initial load time < 3 seconds
- Chat response time < 2 seconds  
- Mobile-friendly and responsive
- Offline graceful degradation

## Accessibility Features
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- Focus management for modal dialogs

## Testing Strategy
- Unit tests for utility functions
- Component testing with React Testing Library
- Integration tests for API services
- E2E tests for critical user flows

## Common IT Questions to Handle
1. Password reset procedures
2. Outlook out-of-office setup
3. VPN connection troubleshooting
4. Yardi approval workflows
5. Time off request process
6. Vendor payment setup
7. Software installation requests

## Quick Links by Department
- **IT**: ServiceNow, Software Center, Network Tools
- **Accounting**: Yardi Voyager, Concur, ADP
- **Property Management**: Yardi Property, Argus
- **HR**: ADP Workforce, Cornerstone OnDemand

When generating code, prioritize:
1. Type safety and proper error handling
2. User experience and accessibility
3. Integration with existing RMR systems
4. Performance and mobile responsiveness
5. Maintainable and scalable architecture
