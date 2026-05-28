import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Clock, TrendingDown, Phone, Mail, Calendar } from 'lucide-react';
import { detectColdLeads, generateColdLeadSuggestions, getColdLeadAlertColor, type ColdLead } from '@/utils/coldLeadUtils';
import type { Lead } from '@shared/schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface ColdLeadAlertProps {
  leads: Lead[];
  onLeadUpdate?: (leadId: string, updates: Partial<Lead>) => void;
}

export function ColdLeadAlert({ leads, onLeadUpdate }: ColdLeadAlertProps) {
  const queryClient = useQueryClient();
  const coldLeads = detectColdLeads(leads);

  const updateLeadMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Lead> }) =>
      apiRequest(`/api/leads/${id}`, 'PATCH', updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/leads'] });
    },
  });

  const handleMarkAsLost = (leadId: string) => {
    const updates: Partial<Lead> = { currentStage: 'Lost', status: 'lost' };
    updateLeadMutation.mutate({ id: leadId, updates });
    onLeadUpdate?.(leadId, updates);
  };

  const handleMoveToFollowUp = (leadId: string) => {
    const updates: Partial<Lead> = { currentStage: 'Follow-Up', updatedAt: new Date() };
    updateLeadMutation.mutate({ id: leadId, updates });
    onLeadUpdate?.(leadId, updates);
  };

  if (coldLeads.length === 0) {
    return null;
  }

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-orange-800">
          <AlertTriangle className="w-5 h-5" />
          Cold Lead Detection ({coldLeads.length})
        </CardTitle>
        <CardDescription className="text-orange-700">
          These leads need immediate attention to prevent pipeline stagnation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {coldLeads.slice(0, 5).map((coldLead) => (
          <ColdLeadCard 
            key={coldLead.id} 
            coldLead={coldLead} 
            onMarkAsLost={handleMarkAsLost}
            onMoveToFollowUp={handleMoveToFollowUp}
            isUpdating={updateLeadMutation.isPending}
          />
        ))}
        
        {coldLeads.length > 5 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              And {coldLeads.length - 5} more cold leads require attention. 
              Check the full leads pipeline for complete analysis.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function ColdLeadCard({ 
  coldLead, 
  onMarkAsLost, 
  onMoveToFollowUp, 
  isUpdating 
}: { 
  coldLead: ColdLead; 
  onMarkAsLost: (id: string) => void;
  onMoveToFollowUp: (id: string) => void;
  isUpdating: boolean;
}) {
  const suggestions = generateColdLeadSuggestions(coldLead);
  
  return (
    <div className={`p-4 rounded-lg border ${getColdLeadAlertColor(coldLead.priority)}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-semibold">{coldLead.clientName}</h4>
          <p className="text-sm opacity-75">
            {coldLead.eventType} • ₹{Number(coldLead.budgetEstimate).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={`text-xs ${getColdLeadAlertColor(coldLead.priority)}`}>
            {coldLead.priority} priority
          </Badge>
          <Badge variant="secondary" className="text-xs">
            <Clock className="w-3 h-3 mr-1" />
            {coldLead.daysSinceLastUpdate}d ago
          </Badge>
        </div>
      </div>

      <Alert className="mb-3 py-2">
        <TrendingDown className="h-4 w-4" />
        <AlertDescription className="text-sm">
          {coldLead.reason}
        </AlertDescription>
      </Alert>

      <div className="mb-3">
        <p className="text-xs font-medium mb-2">Suggested Actions:</p>
        <ul className="text-xs space-y-1">
          {suggestions.slice(0, 2).map((suggestion, index) => (
            <li key={index} className="flex items-center gap-1">
              <span className="w-1 h-1 bg-current rounded-full" />
              {suggestion}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-2">
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => onMoveToFollowUp(coldLead.id)}
          disabled={isUpdating}
          className="text-xs"
        >
          <Phone className="w-3 h-3 mr-1" />
          Follow Up
        </Button>
        
        {coldLead.priority === 'high' && coldLead.daysSinceLastUpdate > 14 && (
          <Button 
            size="sm" 
            variant="destructive" 
            onClick={() => onMarkAsLost(coldLead.id)}
            disabled={isUpdating}
            className="text-xs"
          >
            Mark as Lost
          </Button>
        )}
      </div>
    </div>
  );
}
