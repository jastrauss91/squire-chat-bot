// Squire SharePoint Embedding Script
// This script can be added to SharePoint pages via Script Editor Web Part or Custom Actions

(function() {
    'use strict';
    
    // Check if we're in SharePoint environment
    if (typeof _spPageContextInfo === 'undefined') {
        console.log('Squire: Not in SharePoint environment');
        return;
    }
    
    // Avoid multiple instances
    if (window.RMRSidekickLoaded) {
        return;
    }
    window.RMRSidekickLoaded = true;
    
    // CSS for the chatbot
    const chatbotCSS = `
        #rmr-sidekick-widget {
            position: fixed !important;
            top: 24px !important;
            right: 24px !important;
            z-index: 999999 !important;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
        }
        
        .rmr-chat-window {
            background: white !important;
            border-radius: 8px !important;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
            border: 1px solid #e5e7eb !important;
            margin-top: 16px !important;
            width: 288px !important;
            height: 320px !important;
            display: flex !important;
            flex-direction: column !important;
        }
        
        .rmr-chat-header {
            background: #2563eb !important;
            color: white !important;
            padding: 16px !important;
            border-top-left-radius: 8px !important;
            border-top-right-radius: 8px !important;
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
        }
        
        .rmr-chat-messages {
            flex: 1 !important;
            overflow-y: auto !important;
            padding: 16px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
        }
        
        .rmr-message {
            max-width: 240px !important;
            border-radius: 8px !important;
            padding: 12px !important;
            font-size: 14px !important;
        }
        
        .rmr-message-user {
            background: #2563eb !important;
            color: white !important;
            margin-left: auto !important;
        }
        
        .rmr-message-assistant {
            background: #f3f4f6 !important;
            color: #374151 !important;
        }
        
        .rmr-chat-input {
            border-top: 1px solid #e5e7eb !important;
            padding: 16px !important;
            display: flex !important;
            gap: 8px !important;
        }
        
        .rmr-text-input {
            flex: 1 !important;
            padding: 8px 12px !important;
            border: 1px solid #d1d5db !important;
            border-radius: 6px !important;
            outline: none !important;
        }
        
        .rmr-send-button {
            background: #2563eb !important;
            color: white !important;
            padding: 8px 16px !important;
            border-radius: 6px !important;
            border: none !important;
            cursor: pointer !important;
        }
        
        .rmr-chat-button {
            background: black !important;
            color: white !important;
            border-radius: 50% !important;
            padding: 12px !important;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
            border: none !important;
            cursor: pointer !important;
            transition: all 0.2s !important;
            width: 48px !important;
            height: 48px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
        }
        
        .rmr-chat-button:hover {
            background: #374151 !important;
            transform: scale(1.05) !important;
        }
        
        .rmr-speech-bubble {
            position: fixed !important;
            top: 80px !important;
            right: 24px !important;
            z-index: 999998 !important;
            background: white !important;
            border-radius: 8px !important;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
            border: 1px solid #e5e7eb !important;
            padding: 8px !important;
            font-size: 12px !important;
            color: #374151 !important;
        }
        
        .rmr-quick-actions {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 8px !important;
            margin-top: 8px !important;
        }
        
        .rmr-quick-action {
            background: #eff6ff !important;
            color: #1d4ed8 !important;
            padding: 8px 12px !important;
            border-radius: 6px !important;
            border: none !important;
            cursor: pointer !important;
            font-size: 12px !important;
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
        }
        
        .rmr-quick-action:hover {
            background: #dbeafe !important;
        }
    `;
    
    // Inject CSS
    const style = document.createElement('style');
    style.textContent = chatbotCSS;
    document.head.appendChild(style);
    
    // Chatbot functionality
    class RMRSidekick {
        constructor() {
            this.isOpen = false;
            this.messages = [
                {
                    id: '1',
                    text: 'Good tidings, how may I be of assistance?',
                    sender: 'assistant',
                    timestamp: new Date()
                }
            ];
            this.inputValue = '';
            this.showQuickActions = true;
            
            this.quickActions = [
                { text: 'Reset Password', icon: '🔐' },
                { text: 'Yardi Help', icon: '🏢' },
                { text: 'VPN Issues', icon: '🌐' },
                { text: 'Time Off Request', icon: '📅' }
            ];
            
            this.init();
        }
        
        init() {
            this.createWidget();
            this.bindEvents();
        }
        
        createWidget() {
            // Create main container
            this.container = document.createElement('div');
            this.container.id = 'rmr-sidekick-widget';
            
            // Create chat button
            this.chatButton = document.createElement('button');
            this.chatButton.className = 'rmr-chat-button';
            this.chatButton.innerHTML = '💬';
            this.chatButton.title = 'Open Squire';
            
            // Create speech bubble
            this.speechBubble = document.createElement('div');
            this.speechBubble.className = 'rmr-speech-bubble';
            this.speechBubble.textContent = 'Looking for something?';
            this.speechBubble.style.display = 'block';
            
            this.container.appendChild(this.chatButton);
            document.body.appendChild(this.container);
            document.body.appendChild(this.speechBubble);
        }
        
        bindEvents() {
            this.chatButton.addEventListener('click', () => this.toggleChat());
        }
        
        toggleChat() {
            this.isOpen = !this.isOpen;
            
            if (this.isOpen) {
                this.openChat();
            } else {
                this.closeChat();
            }
        }
        
        openChat() {
            if (this.chatWindow) {
                this.chatWindow.remove();
            }
            
            this.speechBubble.style.display = 'none';
            this.createChatWindow();
        }
        
        closeChat() {
            if (this.chatWindow) {
                this.chatWindow.remove();
                this.chatWindow = null;
            }
            this.speechBubble.style.display = 'block';
        }
        
        createChatWindow() {
            this.chatWindow = document.createElement('div');
            this.chatWindow.className = 'rmr-chat-window';
            
            // Header
            const header = document.createElement('div');
            header.className = 'rmr-chat-header';
            header.innerHTML = `
                <div>
                    <h3 style="margin: 0; font-weight: 600;">Squire</h3>
                    <p style="margin: 0; font-size: 12px; opacity: 0.9;">Always at your side</p>
                </div>
                <button onclick="window.rmrSidekick.closeChat()" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px;">✕</button>
            `;
            
            // Messages container
            this.messagesContainer = document.createElement('div');
            this.messagesContainer.className = 'rmr-chat-messages';
            
            // Input container
            const inputContainer = document.createElement('div');
            inputContainer.className = 'rmr-chat-input';
            
            this.textInput = document.createElement('input');
            this.textInput.className = 'rmr-text-input';
            this.textInput.type = 'text';
            this.textInput.placeholder = 'Type your question...';
            
            const sendButton = document.createElement('button');
            sendButton.className = 'rmr-send-button';
            sendButton.textContent = 'Send';
            sendButton.onclick = () => this.sendMessage();
            
            this.textInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendMessage();
                }
            });
            
            inputContainer.appendChild(this.textInput);
            inputContainer.appendChild(sendButton);
            
            this.chatWindow.appendChild(header);
            this.chatWindow.appendChild(this.messagesContainer);
            this.chatWindow.appendChild(inputContainer);
            
            this.container.insertBefore(this.chatWindow, this.chatButton);
            
            this.renderMessages();
        }
        
        renderMessages() {
            this.messagesContainer.innerHTML = '';
            
            this.messages.forEach(message => {
                const messageDiv = document.createElement('div');
                messageDiv.className = `rmr-message rmr-message-${message.sender}`;
                
                const textDiv = document.createElement('div');
                textDiv.style.whiteSpace = 'pre-wrap';
                textDiv.textContent = message.text;
                
                const timeDiv = document.createElement('div');
                timeDiv.style.fontSize = '10px';
                timeDiv.style.opacity = '0.7';
                timeDiv.style.marginTop = '4px';
                timeDiv.textContent = message.timestamp.toLocaleTimeString();
                
                messageDiv.appendChild(textDiv);
                messageDiv.appendChild(timeDiv);
                this.messagesContainer.appendChild(messageDiv);
            });
            
            // Quick actions
            if (this.showQuickActions && this.messages.length === 1) {
                const quickActionsDiv = document.createElement('div');
                quickActionsDiv.innerHTML = '<p style="font-size: 12px; color: #6b7280; text-align: center; margin: 8px 0;">Quick Actions:</p>';
                
                const actionsGrid = document.createElement('div');
                actionsGrid.className = 'rmr-quick-actions';
                
                this.quickActions.forEach(action => {
                    const actionButton = document.createElement('button');
                    actionButton.className = 'rmr-quick-action';
                    actionButton.innerHTML = `${action.icon} ${action.text}`;
                    actionButton.onclick = () => this.handleQuickAction(action.text);
                    actionsGrid.appendChild(actionButton);
                });
                
                quickActionsDiv.appendChild(actionsGrid);
                this.messagesContainer.appendChild(quickActionsDiv);
            }
            
            // Scroll to bottom
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
        
        handleQuickAction(action) {
            this.showQuickActions = false;
            this.sendMessage(action);
        }
        
        sendMessage(customMessage) {
            const messageText = customMessage || this.textInput.value;
            if (!messageText.trim()) return;
            
            const userMessage = {
                id: Date.now().toString(),
                text: messageText,
                sender: 'user',
                timestamp: new Date()
            };
            
            this.messages.push(userMessage);
            this.textInput.value = '';
            this.renderMessages();
            
            // Simulate response
            setTimeout(() => {
                const response = this.getResponse(messageText);
                const assistantMessage = {
                    id: (Date.now() + 1).toString(),
                    text: response,
                    sender: 'assistant',
                    timestamp: new Date()
                };
                this.messages.push(assistantMessage);
                this.renderMessages();
            }, 1000);
        }
        
        getResponse(message) {
            const lowerMessage = message.toLowerCase();
            
            if (lowerMessage.includes('password') || lowerMessage.includes('reset')) {
                return `To reset your password:
1. Go to https://reitmr.sharepoint.com/sites/rmrconnect
2. Click "Forgot Password" 
3. Enter your email address
4. Check your email for reset instructions
5. Follow the link and create a new password

Need immediate help? Call IT at extension 5555.`;
            }
            
            if (lowerMessage.includes('yardi')) {
                return `Yardi Approvals Process:
1. Log into Yardi Voyager
2. Go to Accounts Payable > Approval Queue
3. Review pending items
4. Click on item to view details
5. Select Approve/Reject with comments
6. Submit your decision

For approval routing questions, contact your department manager.`;
            }
            
            if (lowerMessage.includes('vpn')) {
                return `To connect to the RMR VPN:
1. Open the VPN client on your device
2. Enter your RMR credentials
3. Select the RMR server location
4. Click Connect

Trouble connecting? Contact IT at extension 5555`;
            }
            
            if (lowerMessage.includes('time off')) {
                return `To request time off:
1. Log into ADP Workforce Now
2. Click "Time Off" in the main menu
3. Select "Request Time Off"
4. Choose leave type (Vacation, Sick, Personal)
5. Select your dates
6. Submit for manager approval

Check your balance in ADP under "Time Off Summary".`;
            }
            
            return `I'm here to help with:

• Password reset and login issues
• Outlook setup and out of office messages  
• VPN connection troubleshooting
• Yardi approvals and workflows
• Time off requests in ADP
• Software installation requests
• Printer troubleshooting

For immediate assistance, call IT support at extension 5555.`;
        }
    }
    
    // Initialize when DOM is ready
    function initRMRSidekick() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                window.rmrSidekick = new RMRSidekick();
            });
        } else {
            window.rmrSidekick = new RMRSidekick();
        }
    }
    
    initRMRSidekick();
    
})();
