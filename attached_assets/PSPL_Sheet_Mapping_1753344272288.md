# 📘 PSPL Sheet to Sol AI Mapping Guide

This document outlines how your live Google Sheets are mapped to your Nuptial AI Orchestrator.

---

## 📗 Client Sheet Mapping
Google Sheet URL: https://docs.google.com/spreadsheets/d/1lSwueQo8PR7yzi5tf81-_rStaY6ceKnrg0an0yvBCcM/edit

| Column Name        | Sol Field                  | Purpose                        |
|--------------------|----------------------------|--------------------------------|
| Client Name        | client.name                | Identifies the lead/client     |
| Function Count     | client.functions_count     | Complexity of project          |
| City               | client.city                | Region filtering               |
| Lead Source        | client.source              | Analytics for marketing        |
| Client Number      | client.contact_number      | For WhatsApp/Telegram sync     |
| Coordinator Assigned | client.assigned_to       | Planner allocation             |
| Status             | lead.status                | Lead stage (Hot/Warm/Cold)     |
| Conversion Probability | lead.score             | Forecasting & Sol alerts       |

---

## 📘 Project Management Sheet Mapping
Google Sheet URL: https://docs.google.com/spreadsheets/d/1Fg0LsQLElf48klFBgLPNdDY_UdscWfse/edit

| Column Name        | Sol Field                  | Purpose                        |
|--------------------|----------------------------|--------------------------------|
| Client Name        | event.client_name          | Event identifier               |
| Event Dates        | event.timeline             | Full schedule/timeline         |
| Venue              | event.venue                | Location insights              |
| Task / Deliverable | event.tasks.title          | Project checklist              |
| Team Assigned      | event.tasks.owner          | Task allocation                |
| Status             | event.tasks.status         | Status for triggers/reminders  |
| Due Date           | event.tasks.due            | Deadline tracking              |