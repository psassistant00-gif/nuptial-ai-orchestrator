# WhatsApp Bot AI Webhook Integration Guide

## Overview
The unified WhatsApp Bot AI system now includes real webhook processing for live message handling. The system supports three distinct bot contexts with advanced natural language processing.

## Webhook Configuration

### Endpoint URLs
- **Webhook URL**: `https://your-domain.com/api/whatsapp/webhook`
- **Verification Token**: Set in environment variable `WHATSAPP_VERIFY_TOKEN`
- **Health Check**: `https://your-domain.com/api/whatsapp/ping`
- **Status Monitor**: `https://your-domain.com/api/whatsapp/status`

### Environment Variables Required
```bash
WHATSAPP_API_KEY=your_business_api_key
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_BUSINESS_PHONE=your_business_phone
WHATSAPP_VERIFY_TOKEN=pspl_webhook_token_2025
WHATSAPP_PS_PERSONAL_PHONE=ceo_personal_number
WHATSAPP_TEAM_GROUP_ID=team_group_id
```

## Bot Contexts

### 1. Personal Assistant (CEO 1:1 Chat)
**Phone Number**: Set via `WHATSAPP_PS_PERSONAL_PHONE`

**Available Commands**:
- `"Remind me to [task] at [time]"` - Sets personal reminders
- `"Mark [task] as done"` - Completes tasks
- `"What's pending today?"` - Shows pending tasks
- `"Brief me"` - Morning/daily brief with insights
- `"Sync with Calendar"` - Google Calendar integration
- `"/moodboard"` - Wedding moodboard generator
- `"/deck"` - Presentation deck builder
- `"/aiidea"` - AI wedding idea generator

**Features**:
- Natural language task creation
- Automatic deadline estimation
- Morning ritual reminders
- Strategic business insights
- Voice input processing

### 2. Team Bot (PSPL Internal Group)
**Group ID**: Set via `WHATSAPP_TEAM_GROUP_ID`

**Available Commands**:
- `"@AI brief"` - Team status and metrics
- `"@AI assign task [task] to [member]"` - Task assignment
- `"@AI status"` - Current team overview
- `"@AI deadline for [task] is [date]"` - Set deadlines
- `"@AI standup"` - Daily standup summary
- `"@AI weekly review"` - Weekly performance review

**Features**:
- Team task management
- CRM synchronization
- Google Sheets integration
- Performance tracking
- Automated notifications

### 3. Client Bot (Customer-Facing Groups)
**Context**: Any group not matching Personal or Team

**Available Features**:
- Automated RSVP status reports
- Venue and vendor information
- Payment reminders and invoices
- Template-based messaging
- Smart query forwarding to planners

## Webhook Message Processing

### Message Structure
```json
{
  "messages": [
    {
      "from": "+919876543210",
      "text": {
        "body": "Brief me"
      },
      "id": "message_id_123",
      "timestamp": 1643723400,
      "context": {
        "group_id": "group_123" // Optional for group messages
      }
    }
  ]
}
```

### Processing Flow
1. **Message Reception**: Webhook receives message from WhatsApp
2. **Context Detection**: Determines if Personal/Team/Client context
3. **Command Parsing**: Natural language processing for intent
4. **Action Execution**: Performs requested actions (reminders, tasks, etc.)
5. **Response Generation**: Sends appropriate response via WhatsApp API
6. **Logging**: Stores conversation logs for admin review

## Integration Commands

### Personal Assistant Examples
```
User: "Remind me to call the florist tomorrow at 3 PM"
Bot: "✅ Reminder Set - Task: call the florist - Time: Tomorrow 3:00 PM"

User: "Brief me"
Bot: "🌅 Personal Brief - Today's Overview: 7 pending tasks, 2 urgent items..."

User: "/moodboard"
Bot: "🎨 Moodboard Generator - Describe your vision: color palette, theme..."
```

### Team Bot Examples
```
User: "@AI assign task review vendor contracts to Riya"
Bot: "📋 Task Assigned - review vendor contracts assigned to @Riya"

User: "@AI brief"
Bot: "📊 PSPL Team Brief - Active Weddings: 8, Pending Tasks: 23..."
```

### Client Bot Examples
```
User: "When is the venue confirmation due?"
Bot: "🏰 Venue Details - Location: Royal Heritage Palace, Date: Dec 15..."

Auto-trigger: "📊 RSVP Status Update - Confirmed: 89 guests, Pending: 12..."
```

## Admin Panel Integration

### WhatsApp Bot Manager Features
- **Three-Tab Interface**: Personal/Team/Client management
- **Conversation Logs**: Real-time message monitoring
- **Manual Messaging**: Direct message sending capability
- **Status Monitoring**: Bot health and configuration checks
- **Command Reference**: Built-in documentation

### API Endpoints
- `GET /api/whatsapp-bot/conversations` - Conversation logs
- `POST /api/whatsapp-bot/manual-message` - Send manual messages
- `POST /api/whatsapp-bot/process-message` - Process messages programmatically

## Testing & Monitoring

### Health Checks
```bash
# Basic connectivity
curl https://your-domain.com/api/whatsapp/ping

# Detailed status
curl https://your-domain.com/api/whatsapp/status

# Webhook verification
curl "https://your-domain.com/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=pspl_webhook_token_2025&hub.challenge=test"
```

### Message Testing
```bash
# Test personal message
curl -X POST https://your-domain.com/api/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"from":"CEO_PHONE","text":{"body":"Brief me"},"id":"test_123","timestamp":1643723400}]}'

# Test team message
curl -X POST https://your-domain.com/api/whatsapp/webhook \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"from":"TEAM_MEMBER","text":{"body":"@AI brief"},"id":"test_456","timestamp":1643723400,"context":{"group_id":"TEAM_GROUP_ID"}}]}'
```

## Security & Best Practices

### Authentication
- Webhook verification token validation
- WhatsApp Business API authentication
- Rate limiting for message processing
- Secure environment variable handling

### Error Handling
- Graceful fallback for API failures
- Message logging for debugging
- Automatic retry mechanisms
- Admin notifications for critical errors

### Privacy & Compliance
- No storage of sensitive personal data
- Encrypted message transmission
- GDPR-compliant data handling
- Audit trail for all interactions

## Troubleshooting

### Common Issues
1. **Webhook Verification Fails**: Check `WHATSAPP_VERIFY_TOKEN`
2. **Messages Not Processing**: Verify `WHATSAPP_API_KEY`
3. **Context Detection Wrong**: Check phone numbers/group IDs
4. **Commands Not Working**: Review natural language parsing

### Debug Mode
Enable detailed logging by setting `DEBUG_WHATSAPP_BOT=true`

### Support
For technical issues or configuration help, contact the development team or review the Admin Panel logs.