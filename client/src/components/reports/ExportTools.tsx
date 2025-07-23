import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, FileText, MessageSquare, Mail, Printer } from 'lucide-react';
import { useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Lead, PnlEntry } from '@shared/schema';
import { generateDailySummary, formatWhatsAppSummary, formatTelegramSummary } from '@/utils/generateDailySummary';

interface ExportToolsProps {
  leads: Lead[];
  pnlEntries: PnlEntry[];
  type: 'leads' | 'pnl' | 'summary';
}

export function ExportTools({ leads, pnlEntries, type }: ExportToolsProps) {
  const [exportFormat, setExportFormat] = useState<'pdf' | 'whatsapp' | 'telegram' | 'csv'>('pdf');
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yPosition = 20;

      // Add header
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Nuptial AI Orchestrator', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      const today = new Date().toLocaleDateString('en-IN', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      pdf.text(`Report Generated: ${today}`, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      if (type === 'leads') {
        await generateLeadsPDF(pdf, leads, yPosition);
      } else if (type === 'pnl') {
        await generatePnLPDF(pdf, pnlEntries, yPosition);
      } else if (type === 'summary') {
        await generateSummaryPDF(pdf, leads, pnlEntries, yPosition);
      }

      pdf.save(`nuptial-${type}-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportWhatsApp = () => {
    const summary = generateDailySummary(leads, pnlEntries);
    const message = formatWhatsAppSummary(summary);
    
    // Copy to clipboard and show WhatsApp link
    navigator.clipboard.writeText(message);
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleExportTelegram = () => {
    const summary = generateDailySummary(leads, pnlEntries);
    const message = formatTelegramSummary(summary);
    
    // Copy to clipboard and show Telegram link
    navigator.clipboard.writeText(message);
    const telegramUrl = `https://t.me/share/url?text=${encodeURIComponent(message)}`;
    window.open(telegramUrl, '_blank');
  };

  const handleExportCSV = () => {
    let csvContent = '';
    let filename = '';

    if (type === 'leads') {
      csvContent = generateLeadsCSV(leads);
      filename = 'leads-export';
    } else if (type === 'pnl') {
      csvContent = generatePnLCSV(pnlEntries);
      filename = 'pnl-export';
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = () => {
    switch (exportFormat) {
      case 'pdf':
        handleExportPDF();
        break;
      case 'whatsapp':
        handleExportWhatsApp();
        break;
      case 'telegram':
        handleExportTelegram();
        break;
      case 'csv':
        handleExportCSV();
        break;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export & Share
        </CardTitle>
        <CardDescription>
          Generate reports and share summaries with your team
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Select value={exportFormat} onValueChange={(value: any) => setExportFormat(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  PDF Report
                </div>
              </SelectItem>
              <SelectItem value="whatsapp">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  WhatsApp
                </div>
              </SelectItem>
              <SelectItem value="telegram">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Telegram
                </div>
              </SelectItem>
              {type !== 'summary' && (
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <Printer className="w-4 h-4" />
                    CSV Data
                  </div>
                </SelectItem>
              )}
            </SelectContent>
          </Select>

          <Button 
            onClick={handleExport} 
            disabled={isExporting}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>
        </div>

        <div className="text-sm text-gray-600">
          {exportFormat === 'pdf' && `Generate a comprehensive ${type} report as PDF`}
          {exportFormat === 'whatsapp' && 'Share daily summary via WhatsApp message'}
          {exportFormat === 'telegram' && 'Send daily summary to Telegram channel'}
          {exportFormat === 'csv' && `Export ${type} data for spreadsheet analysis`}
        </div>
      </CardContent>
    </Card>
  );
}

// Helper functions for PDF generation
async function generateLeadsPDF(pdf: jsPDF, leads: Lead[], startY: number) {
  let yPosition = startY;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Leads Pipeline Report', 20, yPosition);
  yPosition += 15;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');

  leads.forEach((lead, index) => {
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.text(`${index + 1}. ${lead.clientName}`, 20, yPosition);
    yPosition += 5;

    pdf.setFont('helvetica', 'normal');
    pdf.text(`Stage: ${lead.currentStage} | Budget: ₹${Number(lead.budgetEstimate).toLocaleString()}`, 25, yPosition);
    yPosition += 5;
    
    if (lead.eventDate) {
      pdf.text(`Event Date: ${new Date(lead.eventDate).toLocaleDateString()}`, 25, yPosition);
      yPosition += 5;
    }

    if (lead.notes) {
      const notes = lead.notes.substring(0, 100) + (lead.notes.length > 100 ? '...' : '');
      pdf.text(`Notes: ${notes}`, 25, yPosition);
      yPosition += 5;
    }

    yPosition += 5;
  });
}

async function generatePnLPDF(pdf: jsPDF, pnlEntries: PnlEntry[], startY: number) {
  let yPosition = startY;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Profit & Loss Report', 20, yPosition);
  yPosition += 15;

  // Summary
  const totals = pnlEntries.reduce((acc, entry) => ({
    revenue: acc.revenue + (Number(entry.revenue) || 0),
    expenses: acc.expenses + (Number(entry.expenses) || 0),
    profit: acc.profit + (Number(entry.netProfit) || 0)
  }), { revenue: 0, expenses: 0, profit: 0 });

  pdf.setFontSize(12);
  pdf.text(`Total Revenue: ₹${totals.revenue.toLocaleString()}`, 20, yPosition);
  yPosition += 7;
  pdf.text(`Total Expenses: ₹${totals.expenses.toLocaleString()}`, 20, yPosition);
  yPosition += 7;
  pdf.text(`Net Profit: ₹${totals.profit.toLocaleString()}`, 20, yPosition);
  yPosition += 15;

  // Details
  pdf.setFontSize(10);
  pnlEntries.forEach((entry, index) => {
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFont('helvetica', 'bold');
    pdf.text(`${index + 1}. Event: ${entry.eventName || 'Unnamed Event'}`, 20, yPosition);
    yPosition += 5;

    pdf.setFont('helvetica', 'normal');
    pdf.text(`Revenue: ₹${Number(entry.revenue).toLocaleString()}`, 25, yPosition);
    yPosition += 5;
    pdf.text(`Expenses: ₹${Number(entry.expenses).toLocaleString()}`, 25, yPosition);
    yPosition += 5;
    pdf.text(`Profit: ₹${Number(entry.netProfit).toLocaleString()}`, 25, yPosition);
    yPosition += 10;
  });
}

async function generateSummaryPDF(pdf: jsPDF, leads: Lead[], pnlEntries: PnlEntry[], startY: number) {
  const summary = generateDailySummary(leads, pnlEntries);
  let yPosition = startY;
  
  pdf.setFontSize(16);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Daily Business Summary', 20, yPosition);
  yPosition += 15;

  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Pipeline: ${summary.totalLeads} active leads`, 20, yPosition);
  yPosition += 7;
  pdf.text(`Hot Leads: ${summary.hotLeads.length}`, 20, yPosition);
  yPosition += 7;
  pdf.text(`Cold Leads: ${summary.coldLeads}`, 20, yPosition);
  yPosition += 7;
  pdf.text(`Pipeline Value: ₹${Math.round(summary.pipelineValue / 100000)}L`, 20, yPosition);
  yPosition += 15;

  pdf.text('Monthly P&L:', 20, yPosition);
  yPosition += 7;
  pdf.text(`Revenue: ₹${Math.round(summary.monthlyPnL.revenue / 100000)}L`, 25, yPosition);
  yPosition += 5;
  pdf.text(`Expenses: ₹${Math.round(summary.monthlyPnL.expenses / 100000)}L`, 25, yPosition);
  yPosition += 5;
  pdf.text(`Profit: ₹${Math.round(summary.monthlyPnL.profit / 100000)}L`, 25, yPosition);
  yPosition += 15;

  if (summary.topPriorities.length > 0) {
    pdf.text('Top Priorities:', 20, yPosition);
    yPosition += 7;
    summary.topPriorities.forEach(priority => {
      pdf.text(`• ${priority}`, 25, yPosition);
      yPosition += 5;
    });
  }
}

function generateLeadsCSV(leads: Lead[]): string {
  const headers = [
    'Client Name', 'Email', 'Phone', 'Event Type', 'Event Date', 
    'Budget Estimate', 'Current Stage', 'Status', 'Probability', 
    'Source', 'Created At', 'Updated At', 'Notes'
  ];
  
  const rows = leads.map(lead => [
    lead.clientName,
    lead.contactEmail || '',
    lead.contactPhone || '',
    lead.eventType || '',
    lead.eventDate || '',
    lead.budgetEstimate || '',
    lead.currentStage,
    lead.status,
    lead.probability || '',
    lead.source || '',
    lead.createdAt,
    lead.updatedAt,
    (lead.notes || '').replace(/,/g, ';') // Replace commas to avoid CSV issues
  ]);

  return [headers, ...rows].map(row => row.join(',')).join('\n');
}

function generatePnLCSV(pnlEntries: PnlEntry[]): string {
  const headers = [
    'Event Name', 'Lead ID', 'Revenue', 'Expenses', 'Net Profit', 
    'Profit Margin', 'Created At', 'Updated At'
  ];
  
  const rows = pnlEntries.map(entry => [
    entry.eventName || '',
    entry.leadId || '',
    entry.revenue || '',
    entry.expenses || '',
    entry.netProfit || '',
    entry.profitMargin || '',
    entry.createdAt,
    entry.updatedAt
  ]);

  return [headers, ...rows].map(row => row.join(',')).join('\n');
}