# RSVP Intelligence Agent - User Guide

## Overview
The RSVP Intelligence Agent is an AI-powered feature designed to assist RSVP coordinators during high-volume destination weddings (300-500 guests). It analyzes WhatsApp messages from guests and provides structured RSVP data, next-step recommendations, and automated follow-up tracking.

---

## Features

### 1. Message Analyzer
**Purpose**: Instantly extract structured RSVP information from guest WhatsApp messages.

**Extracted Fields:**
- Guest Name
- RSVP Status (Attending / Not Attending / Pending)
- Number of Guests
- Travel Details (Arrival Date, Time, Flight/Train Number)
- Hotel Accommodation Required (Yes/No/Unknown)
- Airport Pickup Required (Yes/No/Unknown)
- Special Requests (dietary, accessibility, etc.)

**Output Includes:**
1. **Structured Data** - All extracted fields in a clean format
2. **Google Sheets Format** - Tab-separated row ready to copy-paste
3. **RSVP Stage** - Current stage in the 8-stage RSVP process
4. **Missing Information** - List of data points to request from guest
5. **Recommended Action** - Specific next step for coordinator

**RSVP Stages:**
1. Introduction Message
2. Invite Sent
3. RSVP Follow-up
4. Travel Details Collection
5. Reminder
6. Final Confirmation
7. Arrival Message
8. Function Reminder

---

### 2. Guest Follow-Up Predictor
**Purpose**: Automatically identify guests requiring follow-up based on time elapsed and information completeness.

**Priority Levels:**
- **HIGH** (Red): No RSVP response for 3+ days
- **MEDIUM** (Yellow): Confirmed guests missing travel/hotel details (2+ days)
- **LOW**: All information complete

**Follow-Up Queue Shows:**
- Guest name and contact details
- Days since last update
- Reason for follow-up
- Suggested action
- Priority level

---

## How to Use

### Analyzing a WhatsApp Message

1. **Navigate to RSVP Assistant**
   - From Dashboard, click the **"RSVP"** button on any wedding card
   
2. **Paste Message**
   - Go to "Message Analyzer" tab
   - Paste the guest's WhatsApp message in the text box
   
3. **Link to Guest (Optional)**
   - Select an existing guest from dropdown to update their record
   - Or select "None - New Guest" to analyze without updating

4. **Click "Analyze Message"**
   - AI will process the message (takes 3-5 seconds)
   - Results appear in the right panel

5. **Review Results**
   - Check extracted information for accuracy
   - Note the recommended action
   - Copy Google Sheets format if needed

6. **Update Guest Record**
   - If guest was selected, click "Update Guest Record"
   - This automatically fills all extracted information into the guest database

---

### Using Follow-Up Tracker

1. **Navigate to "Follow-Up Tracker" Tab**
   - Click the second tab in RSVP Assistant

2. **Review Priority Dashboard**
   - See high/medium/total priority counts at top

3. **Process Follow-Ups**
   - Work through the list from top (highest priority) to bottom
   - Each card shows:
     - Guest details
     - Why follow-up is needed
     - Suggested action

4. **Refresh Regularly**
   - Click "Refresh" button to update follow-up list
   - Recommended: Check 2-3 times per day during RSVP peak

---

## Example Workflows

### Workflow 1: Processing RSVP Confirmations
```
Coordinator receives WhatsApp:
"Hi! This is Rahul Sharma. We'll be attending with my family (4 people). 
Flight AI 505 arrives Dec 18 at 2:30 PM. Need hotel and pickup. Wife is vegetarian."

Steps:
1. Paste message in analyzer
2. Select "Rahul Sharma" from guest dropdown
3. Click Analyze
4. Review: RSVP=Attending, 4 guests, Flight AI 505, Hotel=Yes, Pickup=Yes, Special=Vegetarian
5. Click "Update Guest Record"
6. Done! Guest record updated automatically
```

### Workflow 2: Following Up on Pending RSVPs
```
Day of wedding - 7 days:
1. Open Follow-Up Tracker
2. See 15 guests in HIGH priority (no RSVP for 3+ days)
3. Click on first guest "Priya Mehta"
4. Note suggested action: "Send RSVP reminder"
5. Send WhatsApp: "Hi Priya, just checking if you'll be able to join us for the wedding?"
6. Move to next guest
```

### Workflow 3: Travel Details Collection
```
Guest confirmed 5 days ago but no travel details:
1. Follow-Up Tracker shows MEDIUM priority
2. Reason: "Missing: travel details"
3. Suggested action: "Request travel details"
4. Send WhatsApp: "Hi! Could you share your arrival date/time so we can arrange pickup?"
5. When they reply, analyze their message to extract details
```

---

## Best Practices

### For Message Analysis
- ✅ Include full context in the message you paste
- ✅ Always select the correct guest from dropdown before updating
- ✅ Review AI extraction before clicking "Update Guest Record"
- ✅ Use the Google Sheets format for bulk updates to spreadsheets
- ❌ Don't analyze partial messages - include the full WhatsApp text

### For Follow-Ups
- ✅ Check follow-up tracker 2-3 times daily during RSVP peak
- ✅ Prioritize HIGH alerts first
- ✅ Use suggested actions as templates for your messages
- ✅ Refresh the list after sending reminders
- ❌ Don't spam guests - respect the suggested timing

### For Large Weddings (300-500 guests)
- **Week 1-2**: Focus on RSVP confirmations
- **Week 3-4**: Collect travel details from confirmed guests
- **Week 5-6**: Final reminders and confirmations
- **Week 7**: Arrival coordination and last-minute updates

---

## Technical Details

### AI Model
- Uses **GPT-4o** via Emergent LLM integration
- Trained to understand wedding context and Indian naming conventions
- Confidence scoring to flag uncertain extractions

### Data Storage
- All analyses stored in MongoDB for audit trail
- Analysis history can be reviewed later
- Guest records updated only when explicitly confirmed

### Privacy & Security
- Messages analyzed are stored securely
- No data shared with third parties
- All communication over encrypted HTTPS

---

## Troubleshooting

### "Analysis Failed"
- **Cause**: AI service temporarily unavailable
- **Solution**: Wait 30 seconds and try again

### "Guest Not Found"
- **Cause**: Selected guest doesn't belong to this wedding
- **Solution**: Verify you're in the correct wedding, or add guest first

### "No Follow-Ups"
- **Cause**: All guests are up to date!
- **Solution**: Nothing to do - this is good news

### Wrong Information Extracted
- **Cause**: Ambiguous or unclear message
- **Solution**: Manually edit guest record after analysis, or ask guest for clarification

---

## Tips for Coordinators

1. **Morning Routine**: Check follow-up tracker first thing
2. **Batch Processing**: Collect 10-15 messages, analyze in sequence
3. **Template Responses**: Save AI's recommended actions as WhatsApp templates
4. **Team Coordination**: Share follow-up list with team during daily standups
5. **Track Trends**: Notice which information guests commonly forget (usually pickup preferences)

---

## Support
For technical issues or feature requests, contact: support@pspl.com

**Version**: 1.0  
**Last Updated**: March 2026
