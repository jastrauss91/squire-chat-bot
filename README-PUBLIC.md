# Squire Chat Bot - Enterprise IT Assistant

A React TypeScript chat widget designed for enterprise IT support, integrating with SharePoint and ServiceNow to reduce repetitive IT inquiries and improve employee productivity.

![Squire Chat Widget Preview](./squire-chat-widget.png)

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
- **Mobile Responsive** - Optimized for mobile devices
- **Offline Support** - Graceful degradation with contact information
- **Accessibility** - WCAG 2.1 AA compliant

## 🛠️ Technology Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Date Handling**: date-fns
- **Testing**: Vitest + React Testing Library

## 📁 Project Structure

```
src/
├── components/
│   ├── chat/
│   │   ├── ChatWidget.tsx          # Main chat interface
│   │   ├── ChatMessage.tsx         # Individual message component
│   │   ├── QuickActions.tsx        # Quick action buttons
│   │   └── TicketCreator.tsx       # ServiceNow integration
│   ├── admin/
│   │   └── AdminPanel.tsx          # Admin interface
│   └── auth/
│       └── UserIdentification.tsx  # User authentication
├── services/
│   ├── authService.ts              # Authentication & user management
│   ├── chatService.ts              # Chat logic & knowledge base
│   ├── serviceNowAPI.ts            # ServiceNow integration
│   └── windowsAuth.ts              # Windows authentication
├── types/
│   └── index.ts                    # TypeScript definitions
├── data/
│   ├── faqData.ts                  # FAQ knowledge base
│   ├── resourceData.ts             # Quick links and resources
│   └── analyticsData.ts            # Analytics data structures
└── utils/
    └── markdownUtils.ts            # Markdown processing utilities
```

## 🚦 Getting Started

### Prerequisites

- **Node.js** (version 18 or higher)
- **npm** or **yarn** package manager
- **Git** for version control

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/squire-chat-bot.git
   cd squire-chat-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   # SharePoint Configuration
   VITE_SHAREPOINT_SITE_URL=https://yourcompany.sharepoint.com/sites/yoursite
   VITE_SHAREPOINT_TENANT_ID=your-tenant-id
   VITE_SHAREPOINT_CLIENT_ID=your-client-id

   # ServiceNow Configuration (optional)
   VITE_SERVICENOW_INSTANCE_URL=https://yourcompany.service-now.com
   VITE_SERVICENOW_USERNAME=your-username
   VITE_SERVICENOW_PASSWORD=your-password
   VITE_SERVICENOW_CLIENT_ID=your-client-id
   VITE_SERVICENOW_CLIENT_SECRET=your-client-secret

   # Application Settings
   VITE_APP_ENV=development
   VITE_ANALYTICS_ENABLED=true
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Navigate to `http://localhost:5173`
   - The chat widget will appear in the bottom-right corner

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run type checking
npm run type-check

# Run linting
npm run lint
```

## 🔧 Configuration

### Customizing the Knowledge Base

Edit `src/data/faqData.ts` to customize the FAQ entries:

```typescript
export const faqData: FAQItem[] = [
  {
    id: 1,
    question: "How do I reset my password?",
    answer: `To reset your password:
    1. Go to your company's password reset portal
    2. Enter your username or email
    3. Follow the verification steps
    4. Create a new password`,
    category: "Authentication",
    keywords: ['password', 'reset', 'login', 'forgot'],
    priority: 'high'
  },
  // Add more FAQ items...
];
```

### Customizing Quick Links

Edit `src/data/resourceData.ts` to add your company's tools and resources:

```typescript
export const resourceData: ResourceCategory[] = [
  {
    id: 1,
    name: "IT Tools",
    description: "Essential IT tools and applications",
    resources: [
      {
        id: 1,
        name: "Help Desk Portal",
        description: "Submit IT support tickets",
        url: "https://yourcompany.service-now.com",
        icon: "Headphones",
        category: "Support"
      },
      // Add more resources...
    ]
  }
];
```

### Branding Customization

Update the brand colors in `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',  // Your primary color
          600: '#2563eb',
          // ... other shades
        },
        // Add your brand colors
      }
    }
  }
}
```

## 📊 Features Overview

### Chat Interface
- Real-time messaging with typing indicators
- Rich message formatting with markdown support
- File attachment support
- Message history and search

### Knowledge Base
- Searchable FAQ database
- Category-based organization
- Rich content support (images, videos, links)
- Auto-suggestions based on user input

### ServiceNow Integration
- Automatic ticket creation from chat conversations
- User identification and authentication
- Department-based routing
- Priority and urgency classification

### Analytics Dashboard
- Conversation volume and trends
- User satisfaction ratings
- Most common questions
- Resolution time metrics

## 🔌 API Integration

### SharePoint Integration

The widget can integrate with SharePoint for:
- User authentication via Azure AD
- Document storage and retrieval
- User profile information
- Analytics data storage

### ServiceNow Integration

Supports ServiceNow for:
- Incident ticket creation
- Service catalog requests
- User lookup and validation
- Assignment group routing

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

## 📱 Mobile Support

The chat widget is fully responsive and includes:
- Touch-friendly interface
- Optimized layout for small screens
- Gesture support for navigation
- Offline functionality

## ♿ Accessibility

Built with accessibility in mind:
- Keyboard navigation support
- Screen reader compatibility
- High contrast mode support
- ARIA labels and descriptions
- Focus management

## 🚀 Deployment

### SharePoint Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Upload the contents of the `dist` folder to your SharePoint document library

3. Reference the widget in your SharePoint pages using the provided embed code

### Standalone Deployment

The widget can also be deployed as a standalone application to any web server.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [documentation](./docs/)
2. Search existing [issues](https://github.com/yourusername/squire-chat-bot/issues)
3. Create a new issue with detailed information

## 🙏 Acknowledgments

- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Lucide React for the beautiful icons
- All contributors who help improve this project

---

**Made with ❤️ for enterprise IT teams**
