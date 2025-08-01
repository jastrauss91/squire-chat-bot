# Contributing to Squire Chat Bot

Thank you for your interest in contributing to the Squire Chat Bot project! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues

Before creating an issue, please:
1. **Search existing issues** to avoid duplicates
2. **Use the issue template** when creating new issues
3. **Provide detailed information** including:
   - Steps to reproduce the problem
   - Expected vs actual behavior
   - Browser and operating system information
   - Screenshots or error messages (if applicable)

### Suggesting Features

We welcome feature suggestions! Please:
1. **Check the roadmap** to see if it's already planned
2. **Create a feature request issue** with:
   - Clear description of the feature
   - Use case and benefits
   - Proposed implementation (if you have ideas)

### Pull Requests

1. **Fork the repository** and create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Follow the coding standards** outlined below

3. **Write or update tests** for your changes

4. **Update documentation** if needed

5. **Commit with clear messages**:
   ```bash
   git commit -m "feat: add user preference settings"
   ```

6. **Push to your fork** and create a pull request

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Git
- VS Code (recommended)

### Local Setup
```bash
# Clone your fork
git clone https://github.com/your-username/squire-chat-bot.git
cd squire-chat-bot

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Start development server
npm run dev
```

### Recommended VS Code Extensions
- TypeScript and JavaScript Language Features
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- Prettier - Code formatter
- ESLint

## 📝 Coding Standards

### TypeScript Guidelines

- **Use strict TypeScript** - Enable all strict mode checks
- **Explicit types** - Define interfaces for all data structures
- **Avoid any** - Use proper types instead of `any`
- **Generic types** - Use generics for reusable components

Example:
```typescript
interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  sender: 'user' | 'bot';
  type: 'text' | 'file' | 'image';
}

const sendMessage = <T extends ChatMessage>(message: T): Promise<void> => {
  // Implementation
};
```

### React Guidelines

- **Functional components** - Use hooks instead of class components
- **Custom hooks** - Extract reusable logic into custom hooks
- **Props interfaces** - Define interfaces for all component props
- **Error boundaries** - Implement error handling for components

Example:
```typescript
interface ChatWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ isOpen, onClose, userId }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  // Component implementation
};
```

### Styling Guidelines

- **Tailwind CSS** - Use utility classes for styling
- **Component variants** - Use Tailwind's variant system
- **Responsive design** - Implement mobile-first responsive design
- **Dark mode** - Support dark mode where applicable

Example:
```typescript
const buttonClasses = cn(
  'px-4 py-2 rounded-lg font-medium transition-colors',
  'bg-blue-600 hover:bg-blue-700 text-white',
  'disabled:opacity-50 disabled:cursor-not-allowed',
  'dark:bg-blue-500 dark:hover:bg-blue-600'
);
```

### File Naming Conventions

- **Components**: PascalCase (`ChatWidget.tsx`)
- **Hooks**: camelCase with 'use' prefix (`useChat.ts`)
- **Utilities**: camelCase (`formatMessage.ts`)
- **Constants**: UPPER_SNAKE_CASE (`API_ENDPOINTS.ts`)
- **Types**: PascalCase (`UserProfile.ts`)

### Folder Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   ├── chat/            # Chat-specific components
│   └── admin/           # Admin-specific components
├── hooks/               # Custom React hooks
├── services/            # API and external services
├── utils/               # Utility functions
├── types/               # TypeScript type definitions
├── constants/           # Application constants
└── data/                # Static data and configurations
```

## 🧪 Testing Guidelines

### Unit Tests
- **Component testing** - Test component behavior and props
- **Hook testing** - Test custom hooks in isolation
- **Utility testing** - Test utility functions thoroughly

```typescript
describe('ChatMessage', () => {
  it('renders user message correctly', () => {
    render(
      <ChatMessage 
        message={{ 
          id: '1', 
          content: 'Hello', 
          sender: 'user', 
          timestamp: new Date() 
        }} 
      />
    );
    
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Integration Tests
- **API integration** - Test service integrations
- **User workflows** - Test complete user interactions
- **Error handling** - Test error scenarios

### Running Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run in watch mode
npm run test:watch
```

## 📚 Documentation

### Code Documentation
- **JSDoc comments** for complex functions
- **README updates** for new features
- **Type definitions** should be self-documenting

### Commit Messages

Follow conventional commits format:
- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Test changes
- `chore:` - Build/tooling changes

Examples:
```
feat: add user authentication with SharePoint
fix: resolve chat widget positioning on mobile
docs: update API integration examples
style: apply consistent TypeScript formatting
refactor: extract chat logic into custom hook
test: add integration tests for ServiceNow API
chore: update build configuration for production
```

## 🔄 Release Process

### Version Numbering
We follow semantic versioning (SemVer):
- **Major** (1.0.0): Breaking changes
- **Minor** (0.1.0): New features, backward compatible
- **Patch** (0.0.1): Bug fixes, backward compatible

### Release Checklist
- [ ] All tests pass
- [ ] Documentation updated
- [ ] CHANGELOG.md updated
- [ ] Version bumped in package.json
- [ ] Security review completed
- [ ] Performance impact assessed

## 🌟 Recognition

Contributors will be recognized in:
- GitHub contributors list
- CHANGELOG.md acknowledgments
- Project documentation

## ❓ Questions?

If you have questions about contributing:
1. Check the existing documentation
2. Search closed issues for similar questions
3. Create a new discussion or issue
4. Contact the maintainers

## 📋 Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct:

- **Be respectful** - Treat all contributors with respect
- **Be inclusive** - Welcome contributors from all backgrounds
- **Be constructive** - Provide helpful feedback and suggestions
- **Be collaborative** - Work together towards common goals

Thank you for contributing to Squire Chat Bot! 🚀
