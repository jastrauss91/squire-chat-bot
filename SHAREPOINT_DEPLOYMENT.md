# Squire SharePoint Deployment Guide

## Overview
This guide provides multiple methods to embed the Squire chatbot into SharePoint pages, including the RMR Connect site.

## Method 1: Script Editor Web Part (Recommended for Testing)

### Steps:
1. **Navigate to your SharePoint page** (e.g., https://reitmr.sharepoint.com/sites/rmrconnect)
2. **Edit the page** by clicking "Edit" in the top right
3. **Add a web part**:
   - Click the "+" icon where you want to add the chatbot
   - Search for "Script Editor" or "Embed"
   - Select "Script Editor Web Part"
4. **Insert the chatbot code**:
   - Click "Edit snippet" in the Script Editor
   - Copy and paste the following code:

```html
<script src="https://your-domain.com/sharepoint-embed.js"></script>
```

Or for immediate testing, paste the entire contents of `sharepoint-embed.js` wrapped in `<script>` tags.

5. **Save and publish** the page

## Method 2: SharePoint Framework (SPFx) Extension (Production Recommended)

### Prerequisites:
- SharePoint Framework development environment
- Node.js 16 or 18
- SharePoint Online tenant admin access

### Steps:
1. **Create SPFx Application Customizer**:
```bash
yo @microsoft/sharepoint
# Choose: Extension > Application Customizer
# Name: RMRSidekick
```

2. **Implement the extension** (code provided in `spfx-extension/` folder)

3. **Deploy to SharePoint App Catalog**

4. **Activate tenant-wide** for automatic loading

## Method 3: Modern Page Custom Action

### Using PnP PowerShell:
```powershell
Connect-PnPOnline -Url "https://reitmr.sharepoint.com/sites/rmrconnect"

Add-PnPCustomAction -Name "RMRSidekick" -Location "ClientSideExtension.ApplicationCustomizer" -ClientSideComponentId "your-component-id"
```

## Method 4: HTML File with Embedded Chatbot

### For standalone testing:
1. Use the provided `embed.html` file
2. Host on a web server or SharePoint document library
3. Navigate to the URL to see the full page with embedded chatbot

## Configuration Options

### Customizing the Chatbot:
The chatbot can be customized by modifying the JavaScript variables:

```javascript
// Position
top: '24px',    // Distance from top
right: '24px',  // Distance from right

// Colors
headerColor: '#2563eb',  // Blue header
buttonColor: 'black',    // Black chat button

// Size
width: '288px',
height: '320px',

// Quick Actions
quickActions: [
    { text: 'Reset Password', icon: '🔐' },
    { text: 'Yardi Help', icon: '🏢' },
    { text: 'VPN Issues', icon: '🌐' },
    { text: 'Time Off Request', icon: '📅' }
]
```

## Security Considerations

### Content Security Policy (CSP):
If SharePoint has strict CSP, you may need to:
1. Host the script on the same domain
2. Add the script domain to allowed sources
3. Use inline scripts with proper nonces

### Permissions:
- The chatbot requires minimal permissions
- No data is stored or transmitted externally
- All responses are client-side generated

## Testing Checklist

### Pre-deployment:
- [ ] Test chatbot functionality locally
- [ ] Verify responsiveness on mobile devices
- [ ] Check compatibility with SharePoint themes
- [ ] Test quick actions and responses
- [ ] Validate accessibility features

### Post-deployment:
- [ ] Verify chatbot loads on SharePoint page
- [ ] Test all interactive features
- [ ] Check z-index doesn't conflict with SharePoint UI
- [ ] Validate on different browsers
- [ ] Test with different user permissions

## Troubleshooting

### Common Issues:

**Chatbot doesn't appear:**
- Check browser console for JavaScript errors
- Verify script is loading correctly
- Check if Content Security Policy is blocking execution

**Styling conflicts:**
- SharePoint CSS may override chatbot styles
- Use `!important` declarations in CSS
- Increase specificity of selectors

**Z-index issues:**
- SharePoint header has high z-index values
- Use z-index: 999999 or higher for chatbot
- Test with SharePoint navigation expanded

**Mobile responsiveness:**
- Test on actual mobile devices
- Check if SharePoint mobile view affects chatbot
- Adjust positioning for smaller screens

## Analytics and Monitoring

### Tracking Usage:
Add analytics to track chatbot usage:

```javascript
// Google Analytics example
gtag('event', 'chatbot_opened', {
    'event_category': 'engagement',
    'event_label': 'Squire'
});
```

### Error Monitoring:
Implement error tracking:

```javascript
window.addEventListener('error', function(e) {
    console.error('Squire Error:', e.error);
    // Send to monitoring service
});
```

## Production Deployment Recommendations

### Performance:
1. **Minify JavaScript** before deployment
2. **Use CDN** for faster loading
3. **Lazy load** chatbot after page load
4. **Cache responses** for common questions

### Maintenance:
1. **Version control** the chatbot code
2. **Staged deployment** (dev → test → prod)
3. **Regular updates** to FAQ responses
4. **Monitor user feedback** and usage patterns

### Scalability:
1. **API integration** for dynamic responses
2. **Database backend** for persistent conversations
3. **Admin panel** for content management
4. **Multi-language support** if needed

## Support and Documentation

### For IT Staff:
- Script location: `/public/sharepoint-embed.js`
- Configuration file: Update JavaScript variables
- Backup: Keep previous versions for rollback
- Updates: Test in dev environment first

### For End Users:
- Chatbot help: Available 24/7 via the chat widget
- Common issues: Documented in FAQ responses
- Escalation: Direct to IT helpdesk (extension 5555)

## Contact Information

**Technical Support:**
- IT Helpdesk: Extension 5555
- Email: it-support@rmr.com
- ServiceNow Portal: https://rmr.service-now.com

**Project Owner:**
- John Doe - IT Director
- Email: john.doe@rmr.com
- Phone: (617) 555-5555
