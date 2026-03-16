# RSVP Control Tower - Operations Guide

## Overview
The RSVP Control Tower is a comprehensive operations command center designed for managing 300-500 guests at luxury destination weddings. It provides real-time visibility, AI-powered insights, and operational intelligence for RSVP coordinators.

---

## Dashboard Layout

### 1. Top Section: Wedding Overview (7 Metrics)
Real-time statistics displayed in card format:

- **Total Guests**: Number of guests invited
- **RSVP Confirmed**: Guests who confirmed attendance (Green)
- **Awaiting Response**: Guests who haven't responded yet (Yellow)
- **Not Attending**: Guests who declined (Red)
- **Travel Pending**: Confirmed guests missing travel details (Blue)
- **Pickups Required**: Number of airport pickups needed (Purple)
- **Total People**: Sum of all guest counts (Primary)

### 2. Operational Alerts Panel
Displays critical alerts requiring immediate attention:
- 🔴 **High Priority**: No RSVP response for 3+ days
- 🟡 **Medium Priority**: Confirmed guests missing travel details
- 📋 **Info**: General operational notifications

**Auto-updates**: Every 2 minutes when "Live" indicator is active

### 3. Four-Tab Interface

#### Tab 1: Message Queue (Kanban Board)
Four-column workflow visualization:

**Column 1: New Messages**
- Recent RSVP invitations sent (< 24 hours)
- Status: "New"
- Background: Blue tint

**Column 2: Awaiting Reply**
- Guests invited 1-3 days ago
- Status: "Pending"
- Background: Yellow tint

**Column 3: Follow-Ups Required**
- Guests with no response for 3+ days
- Status: "Urgent"
- Background: Red tint
- Generates operational alert

**Column 4: Travel Details Missing**
- Confirmed guests without arrival/flight info
- Status: "Action Required"
- Background: Purple tint

**Each card shows:**
- Guest name
- Phone number
- Last message/status
- Timestamp
- Priority badge

#### Tab 2: Guest Operations Table
Comprehensive data table with all guest information:

**Columns:**
1. Guest Name
2. Phone Number
3. RSVP Status (Badge: Confirmed/Pending/Declined)
4. Guest Count (Number of people)
5. Arrival Date & Time
6. Flight/Train Details
7. Hotel Requirement
8. Pickup Requirement
9. **Next Action** (AI-generated)

**AI Next Actions:**
- 🔴 "Send urgent RSVP reminder" (3+ days no response)
- 🟡 "Follow up on RSVP" (1-3 days pending)
- ⏳ "Wait for response" (< 1 day)
- 📋 "Request: arrival date, flight details" (Confirmed, missing info)
- ✅ "All details complete" (Ready)
- ❌ "Not attending" (Declined)

**Features:**
- Sortable columns
- Horizontal scroll for large datasets
- Hover highlighting
- Responsive design

#### Tab 3: Arrival Timeline
Visual timeline of guest arrivals organized by date:

**Display Format:**
```
December 18, 2026 ───────────────── 12 arrivals
  ├─ 09:30 AM - Rahul Sharma (AI 505) - 4 guests - Pickup
  ├─ 02:45 PM - Priya Mehta (6E 234) - 2 guests
  └─ 05:20 PM - Arjun Kumar (SG 456) - 3 guests - Pickup
```

**Information Per Arrival:**
- Guest name
- Arrival time
- Flight/train details
- Number of guests
- Pickup required badge

**Benefits:**
- Coordinate airport pickups efficiently
- Identify peak arrival times
- Plan hotel check-ins
- Allocate resources

#### Tab 4: AI Risk Detection
Advanced risk assessment powered by operational intelligence:

**Risk Summary Cards:**
- Total At Risk
- High Risk (Red) - Urgent intervention needed
- Medium Risk (Yellow) - Monitor closely
- Low Risk (Green) - Stable

**Risk Assessment Details:**
Each at-risk guest shows:
- **Guest Name**
- **Risk Level**: High/Medium/Low
- **Confidence Score**: 0-100%
- **Risk Factors**: Specific issues identified
  - "No RSVP response for X days"
  - "Travel details missing"
  - "No contact information"
  - "Has special requirements - needs attention"
- **Recommended Intervention**: Specific action to take
  - "Urgent: Call guest directly"
  - "Send reminder message"
  - "Request travel information"
  - "Obtain contact details urgently"

---

## Features

### Auto-Refresh
- **Live Mode**: Auto-refreshes every 2 minutes
- **Manual Refresh**: Click refresh button anytime
- **Status Indicator**: Green pulsing dot = Live, Gray = Paused

### Real-Time Intelligence
- Message categorization happens automatically
- Next actions generated based on elapsed time and completeness
- Risk detection runs on every refresh
- Alerts prioritized by severity

### Scalability
- Handles 300-500 guests efficiently
- Performance optimized for large datasets
- Responsive design works on tablets

---

## Workflows

### Morning Operations Routine
```
1. Open Control Tower
2. Check Operational Alerts (top banner)
3. Review "Follow-Ups Required" column in Message Queue
4. Work through high-priority alerts first
5. Check Risk Detection tab for critical guests
6. Review Arrival Timeline for today's arrivals
```

### Guest Communication Workflow
```
Scenario: Guest in "Follow-Ups Required" column

1. Note guest name and phone from card
2. Check Guest Operations table for full details
3. Review "Next Action" column for guidance
4. Send WhatsApp/call based on recommendation
5. Wait for response to appear in "New Messages"
6. When they reply, use RSVP Assistant to analyze message
7. Update guest record
8. Guest moves to appropriate column automatically
```

### Pre-Wedding Day Checklist
```
7 Days Before:
- All guests should be out of "Awaiting Reply"
- "Follow-Ups Required" should be empty
- High-risk guests should be addressed

3 Days Before:
- "Travel Details Missing" should be < 10%
- Arrival Timeline should be 90%+ complete
- No high-risk guests remaining

1 Day Before:
- Review Arrival Timeline
- Confirm all pickup requirements
- Check for last-minute changes in Risk Detection
```

---

## Integration with Other Features

### With RSVP Assistant
1. Control Tower identifies guest needing follow-up
2. Coordinator sends WhatsApp
3. Guest replies
4. Use RSVP Assistant to analyze reply
5. Update guest record
6. Control Tower reflects changes on next refresh

### With Guest Intelligence
- Control Tower shows high-level overview
- Click guest → Navigate to Guest Intelligence for detailed editing
- Changes sync back to Control Tower

### With Risk Detection
- Control Tower shows operational view
- Risk Detection provides predictive intelligence
- Together they enable proactive coordination

---

## Best Practices

### For 300-Guest Weddings
- Check Control Tower 3x daily (morning, afternoon, evening)
- Address all high-risk guests within 4 hours
- Keep "Follow-Ups Required" under 10 guests
- Maintain 80%+ RSVP confirmation rate

### For 500-Guest Weddings
- Assign 2 coordinators to monitor Control Tower
- Check every 2 hours during peak RSVP period
- Use Message Queue as task distribution system
- Prioritize by column: Follow-Ups → Travel Missing → Awaiting → New

### Communication Efficiency
- Batch process messages by column
- Use templated responses for common scenarios
- Track response rates to optimize messaging timing
- Escalate high-risk guests to senior coordinator

### Data Quality
- Update guest records within 30 minutes of receiving information
- Verify travel details before marking complete
- Add notes for special requirements
- Keep phone numbers current

---

## Alerts Explanation

### Auto-Generated Alerts

**"No RSVP response for X days"**
- **Trigger**: Guest invited X days ago with no response
- **Priority**: High (3+ days), Medium (1-3 days)
- **Action**: Send reminder via WhatsApp/call

**"Confirmed but missing travel details"**
- **Trigger**: Confirmed guest, no arrival date/flight after 2 days
- **Priority**: Medium
- **Action**: Request travel information

**"Messages unanswered for 30+ minutes"**
- **Trigger**: Guest sent message, no coordinator reply
- **Priority**: High
- **Action**: Respond immediately

---

## Technical Details

### Data Refresh
- **Automatic**: Every 120 seconds when Live mode enabled
- **Manual**: Click refresh button
- **On-Demand**: Switches tabs also refresh data

### Performance
- Optimized for 500+ guest records
- Lazy loading for large tables
- Cached calculations for speed

### Accuracy
- Next Actions: Rule-based (100% consistent)
- Risk Detection: Heuristic-based (85% confidence)
- Timeline: Based on confirmed data only

---

## Troubleshooting

### "No data showing"
- **Cause**: No guests added yet
- **Solution**: Add guests via Guest Intelligence first

### "Alerts not updating"
- **Cause**: Auto-refresh paused or slow network
- **Solution**: Click manual refresh button

### "Risk Detection empty"
- **Cause**: All guests are properly managed (good news!)
- **Solution**: Nothing to do - system is healthy

### "Timeline shows incorrect dates"
- **Cause**: Guest arrival dates not in correct format
- **Solution**: Edit guest record, use date picker

---

## Metrics to Track

### Daily KPIs
- RSVP Confirmation Rate: Target 80%+
- Response Time: < 30 minutes average
- Follow-Up Queue Size: < 10 guests
- High-Risk Guests: 0 ideal, < 5 acceptable

### Weekly KPIs
- Travel Details Completion: Target 90%+
- Pickup Coordination: 100% confirmed
- Alert Resolution Rate: Target 95%+
- Guest Satisfaction: Track via feedback

---

## Support & Training

### For New Coordinators
1. **Day 1**: Learn Message Queue workflow
2. **Day 2**: Practice using Guest Operations table
3. **Day 3**: Master Risk Detection interpretation
4. **Day 4**: Full autonomous operation

### Advanced Features
- Export data (coming soon)
- Bulk messaging (coming soon)
- Analytics dashboard (coming soon)

---

## Quick Reference

### Status Color Codes
- 🟢 Green = Confirmed, Complete
- 🟡 Yellow = Pending, In Progress
- 🔴 Red = Urgent, Missing Info
- 🔵 Blue = Travel Related
- 🟣 Purple = Pickup Related

### Priority Levels
- **Critical**: Act within 1 hour
- **High**: Act within 4 hours
- **Medium**: Act within 24 hours
- **Low**: Monitor, no immediate action

---

**Version**: 2.0  
**Last Updated**: March 2026  
**Optimized For**: 300-500 guest destination weddings
