# RMR Internal Assistant

A React TypeScript chat widget for RMR Group's internal IT support, designed to integrate seamlessly with SharePoint and reduce repetitive IT inquiries.

## 🚀 Features

### Core Functionality
- **AI-Powered Chat Assistant** - Intelligent responses based on custom knowledge base
- **FAQ Knowledge Base** - Searchable questions with rich content (images, videos, step-by-step guides)
- **Resource Directory** - Quick access to company tools and applications
- **Admin Panel** - Content management and analytics for IT staff
- **Analytics & Reporting** - Usage tracking and feedback collection

### Enterprise Integrations
- **SharePoint Online** - Data storage and user authentication
- **Active Directory** - Single sign-on and user permissions
- **ServiceNow** - Automatic ticket creation and escalation
- **Microsoft Graph API** - User profiles and organization data

### User Experience
- **Floating Chat Widget** - Non-intrusive design for SharePoint pages
- **Mobile Responsive** - Optimized for field staff on mobile devices
- **Offline Support** - Graceful degradation with contact information
- **Accessibility** - WCAG 2.1 AA compliant

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with RMR brand colors
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Date Handling**: date-fns
- **Testing**: Vitest + React Testing Library

## 📁 Project Structure

```
src/
├── components/
│   ├── chat/
│   │   ├── ChatWidget.tsx      # Main chat interface
│   │   ├── ChatMessage.tsx     # Individual message component
│   │   └── QuickActions.tsx    # Quick action buttons
│   └── admin/
│       └── AdminPanel.tsx      # Admin interface
├── services/
│   ├── authService.ts          # Authentication & user management
│   ├── chatService.ts          # Chat logic & knowledge base
│   ├── sharepointService.ts    # SharePoint integration
│   └── serviceNowService.ts    # ServiceNow ticketing
├── types/
│   └── index.ts               # TypeScript definitions
├── utils/
│   └── helpers.ts             # Utility functions
└── assets/
    └── rmr-logo.svg           # Company branding
```

## 🚦 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (version 18 or higher)
   - Download from: https://nodejs.org/
   - **Important**: Check "Add to PATH" during installation

2. **VS Code Extensions** (already installed in this workspace):
   - TypeScript Support
   - ES7+ React/Redux/React-Native snippets
   - Tailwind CSS IntelliSense
   - Prettier Code Formatter

### Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   - Development URL: http://localhost:3000
   - The chat widget will appear in the bottom-right corner

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint

# Run tests
npm test
```

## 🔧 Configuration

### Environment Setup

Create a `.env.local` file in the root directory:

```env
# SharePoint Configuration
VITE_SHAREPOINT_SITE_URL=https://reitmr.sharepoint.com/sites/rmrconnect
VITE_SHAREPOINT_TENANT_ID=your-tenant-id
VITE_SHAREPOINT_CLIENT_ID=your-client-id

# ServiceNow Configuration
VITE_SERVICENOW_INSTANCE_URL=https://rmr.service-now.com
VITE_SERVICENOW_API_VERSION=v1

# Application Settings
VITE_APP_ENV=development
VITE_ANALYTICS_ENABLED=true
```

### SharePoint Integration

The widget is designed to be embedded in SharePoint pages. For deployment:

1. Build the application: `npm run build`
2. Upload the `dist` folder to SharePoint document library
3. Add the widget to SharePoint pages using SPFx or embed code

### User Roles & Permissions

- **Employee**: Basic chat access, FAQ viewing
- **IT Staff**: Additional admin features, analytics access
- **Admin**: Full system management, user administration

## 💬 Knowledge Base

The chat assistant handles common IT questions including:

### Authentication & Access
- Password reset procedures
- Account lockout assistance
- VPN connection setup
- Multi-factor authentication

### Software & Applications
- Outlook configuration and out-of-office setup
- Yardi Voyager workflows and approvals
- Software installation requests
- Application troubleshooting

### HR & Administrative
- Time off request process (ADP)
- Vendor payment setup
- Expense reporting (Concur)
- Training resources (Cornerstone)

### Quick Links by Department

**IT Department**
- ServiceNow ticketing system
- Software Center
- Network monitoring tools

**Accounting**
- Yardi Voyager
- Concur Expense Management
- ADP Workforce Now

**Property Management**
- Yardi Property Management
- Argus Enterprise
- Market research tools

**Human Resources**
- ADP Workforce Now
- Cornerstone OnDemand
- Employee handbook and policies

## 📊 Admin Features

### Analytics Dashboard
- Total conversations and resolution rates
- User satisfaction scores
- Most frequently asked questions
- Department usage statistics
- Peak usage times and trends

### Content Management
- Add/edit FAQ entries with rich content
- Manage quick links and resources
- Update knowledge base articles
- Configure automated responses

### System Settings
- Widget position and appearance
- Response confidence thresholds
- Enable/disable features
- User access controls

## 🔌 API Integration

### SharePoint Services
```typescript
// Get user profile from SharePoint
const userProfile = await getSharePointUserProfile(userEmail);

// Search knowledge base
const searchResults = await searchSharePointKnowledgeBase(query);

// Save chat analytics
await saveAnalyticsToSharePoint(sessionData);
```

### ServiceNow Integration
```typescript
// Create support ticket
const ticket = await createServiceNowTicket({
  description: conversationSummary,
  urgency: 'medium',
  category: 'IT Support'
});

// Escalate conversation
const escalation = await escalateToHuman(chatHistory, user);
```

## 🎨 Styling & Theming

### RMR Brand Colors
```css
:root {
  --rmr-primary: #1e40af;    /* RMR Blue */
  --rmr-secondary: #059669;  /* RMR Green */
  --rmr-accent: #dc2626;     /* RMR Red */
  --rmr-dark: #1f2937;       /* Dark Gray */
  --rmr-light: #f8fafc;      /* Light Gray */
  --rmr-text: #374151;       /* Text Gray */
}
```

### Custom Components
- Chat bubbles with RMR branding
- Loading animations and transitions
- Responsive design for all screen sizes
- High contrast mode support

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

### Test Structure
- **Unit Tests**: Individual component and utility testing
- **Integration Tests**: API service testing
- **E2E Tests**: Complete user workflow testing

## 📱 Mobile Optimization

The widget is fully responsive and optimized for mobile users:
- Touch-friendly interface elements
- Optimized chat bubble size for mobile screens
- Swipe gestures for navigation
- Reduced data usage for field staff

## ♿ Accessibility

Accessibility features include:
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode
- Focus management
- ARIA labels and descriptions

## 🚀 Deployment

### SharePoint Deployment
1. Build the application: `npm run build`
2. Upload files to SharePoint document library
3. Configure SharePoint permissions
4. Add widget to target pages

### Production Checklist
- [ ] Environment variables configured
- [ ] SharePoint integration tested
- [ ] ServiceNow connection verified
- [ ] Analytics tracking enabled
- [ ] Performance optimization complete
- [ ] Security review passed
- [ ] Accessibility testing complete

## 🔍 Troubleshooting

### Common Issues

**Node.js not found**
- Ensure Node.js is installed and added to PATH
- Restart terminal/VS Code after installation

**Package installation fails**
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and run `npm install` again

**TypeScript errors**
- Check that all dependencies are installed
- Restart TypeScript server in VS Code: `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

**Chat widget not appearing**
- Check browser console for JavaScript errors
- Verify SharePoint integration configuration
- Ensure user has proper permissions

### Getting Help

For technical support:
- **Internal**: Contact IT Helpdesk at extension 5555
- **Development**: Check VS Code Problems panel for errors
- **SharePoint Issues**: Verify permissions and configuration

## 📄 License

This project is proprietary to RMR Group LLC. All rights reserved.

## 👥 Contributors

- **RMR IT Department** - Development and maintenance
- **Department Liaisons** - Content and knowledge base management
- **End Users** - Feedback and testing

---

**Need Help?** Contact the IT department at extension 5555 or submit a ServiceNow ticket for technical assistance.
