import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Brain, Sparkles, MessageSquare, Target, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface AISuggestion {
  id: string;
  type: 'text-enhancement' | 'follow-up' | 'negotiation' | 'strategy' | 'response';
  content: string;
  confidence: number;
  context: string;
  originalText?: string;
}

interface AISuggestionEngineProps {
  inputText: string;
  onSuggestionApply: (suggestion: string) => void;
  context?: 'email' | 'whatsapp' | 'proposal' | 'notes' | 'general';
  clientData?: {
    name: string;
    budget: string;
    stage: string;
    preferences?: string[];
  };
}

export function AISuggestionEngine({ 
  inputText, 
  onSuggestionApply, 
  context = 'general',
  clientData 
}: AISuggestionEngineProps) {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoMode, setAutoMode] = useState(false);

  const generateContextualSuggestions = async () => {
    setIsGenerating(true);
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const contextualSuggestions: AISuggestion[] = [];
    
    // Text Enhancement Suggestions
    if (inputText.length > 10) {
      if (context === 'email' || context === 'whatsapp') {
        contextualSuggestions.push({
          id: 'enhance_' + Date.now(),
          type: 'text-enhancement',
          content: enhanceForCommunication(inputText, context),
          confidence: 89,
          context: `Enhanced for ${context} communication`,
          originalText: inputText
        });
      }
      
      if (context === 'proposal') {
        contextualSuggestions.push({
          id: 'proposal_' + Date.now(),
          type: 'text-enhancement',
          content: enhanceForProposal(inputText, clientData),
          confidence: 92,
          context: 'Luxury wedding proposal optimization',
          originalText: inputText
        });
      }
    }
    
    // Strategic Suggestions based on client data
    if (clientData) {
      contextualSuggestions.push({
        id: 'strategy_' + Date.now(),
        type: 'strategy',
        content: generateStrategicAdvice(clientData),
        confidence: 85,
        context: `Strategic advice for ${clientData.stage} stage client`
      });
      
      // Follow-up suggestions
      if (clientData.stage === 'proposal-sent' || clientData.stage === 'follow-up') {
        contextualSuggestions.push({
          id: 'followup_' + Date.now(),
          type: 'follow-up',
          content: generateFollowUpMessage(clientData),
          confidence: 88,
          context: 'Personalized follow-up based on client profile'
        });
      }
      
      // Negotiation suggestions
      if (clientData.stage === 'negotiation' || inputText.toLowerCase().includes('budget')) {
        contextualSuggestions.push({
          id: 'negotiation_' + Date.now(),
          type: 'negotiation',
          content: generateNegotiationStrategy(clientData),
          confidence: 83,
          context: 'Negotiation strategy based on client budget and preferences'
        });
      }
    }
    
    // Response suggestions for common scenarios
    if (inputText.toLowerCase().includes('thank you') || inputText.toLowerCase().includes('interested')) {
      contextualSuggestions.push({
        id: 'response_' + Date.now(),
        type: 'response',
        content: "Thank you for your interest! I'd love to schedule a quick 15-minute call to understand your vision better. When would be convenient for you this week?",
        confidence: 90,
        context: 'Professional response to client interest'
      });
    }
    
    setSuggestions(contextualSuggestions);
    setIsGenerating(false);
  };

  const enhanceForCommunication = (text: string, channel: 'email' | 'whatsapp') => {
    if (channel === 'whatsapp') {
      return `Hi! ${text} 

Would love to hear your thoughts! 😊

Best regards,
PSPL Weddings Team`;
    } else {
      return `Dear Client,

${text}

I would be delighted to discuss this further at your convenience. Please feel free to reach out if you have any questions.

Warm regards,
PSPL Weddings
Luxury Destination Wedding Specialists`;
    }
  };

  const enhanceForProposal = (text: string, client?: any) => {
    const clientName = client?.name || 'esteemed client';
    return `Dear ${clientName},

We are thrilled to present this bespoke proposal for your destination wedding celebration.

${text}

Our team at PSPL Weddings understands that your special day deserves nothing less than perfection. With our expertise in luxury destination weddings and attention to cultural traditions, we ensure every moment becomes a cherished memory.

We look forward to creating magic together.

With warm regards,
PSPL Weddings Team`;
  };

  const generateStrategicAdvice = (client: any) => {
    const budget = parseInt(client.budget.replace(/[^\d]/g, ''));
    
    if (budget > 3000000) {
      return `Premium client strategy: Focus on exclusive venues and personalized experiences. Mention our platinum package with dedicated wedding manager. Emphasize luxury amenities and VIP treatment.`;
    } else if (budget > 1500000) {
      return `Mid-tier strategy: Highlight value proposition with elegant venues and comprehensive planning. Offer payment plans and suggest seasonal discounts for off-peak dates.`;
    } else {
      return `Budget-conscious strategy: Present starter packages and modular options. Focus on essential services first, then upsell additional elements. Emphasize quality within budget.`;
    }
  };

  const generateFollowUpMessage = (client: any) => {
    return `Hi ${client.name.split(' ')[0]},

Hope you're doing well! I wanted to follow up on the proposal we sent for your ${getSeasonalContext()} wedding.

I noticed you had specific interest in ${client.preferences?.join(' and ') || 'traditional ceremonies'} - we have some exciting new ideas that might enhance your celebration.

Would you be available for a quick 15-minute call this week to discuss?

Looking forward to hearing from you!

Best,
PSPL Team`;
  };

  const generateNegotiationStrategy = (client: any) => {
    return `Negotiation approach for ${client.name}:

1. Acknowledge their budget considerations
2. Offer modular packages starting with core ceremonies
3. Highlight our value: "Investment in memories that last a lifetime"
4. Suggest payment timeline: 30% booking, 40% 2 months before, 30% post-wedding
5. Mention limited-time seasonal discount for quick decisions

Frame as partnership, not just service provision.`;
  };

  const getSeasonalContext = () => {
    const month = new Date().getMonth();
    if (month >= 10 || month <= 2) return 'winter';
    if (month >= 3 && month <= 5) return 'spring';
    if (month >= 6 && month <= 8) return 'monsoon';
    return 'post-monsoon';
  };

  useEffect(() => {
    if (autoMode && inputText.length > 20) {
      const timer = setTimeout(() => {
        generateContextualSuggestions();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [inputText, autoMode]);

  return (
    <div className="space-y-4">
      {/* Control Panel */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-600" />
          <span className="font-medium">AI Assistant</span>
          <Badge variant={autoMode ? "default" : "outline"}>
            {autoMode ? "Auto" : "Manual"}
          </Badge>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoMode(!autoMode)}
          >
            {autoMode ? "Disable Auto" : "Enable Auto"}
          </Button>
          <Button
            onClick={generateContextualSuggestions}
            disabled={isGenerating}
            size="sm"
            className="bg-purple-600 text-white"
          >
            {isGenerating ? (
              <>
                <Clock className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Generate Suggestions
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Suggestions Display */}
      {suggestions.length > 0 && (
        <div className="space-y-3">
          {suggestions.map((suggestion) => (
            <Card key={suggestion.id} className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {suggestion.type === 'text-enhancement' && <MessageSquare className="w-4 h-4" />}
                    {suggestion.type === 'strategy' && <Target className="w-4 h-4" />}
                    {suggestion.type === 'follow-up' && <Clock className="w-4 h-4" />}
                    {suggestion.type === 'negotiation' && <TrendingUp className="w-4 h-4" />}
                    {suggestion.type === 'response' && <CheckCircle className="w-4 h-4" />}
                    
                    <Badge variant={
                      suggestion.type === 'text-enhancement' ? 'default' :
                      suggestion.type === 'strategy' ? 'secondary' :
                      suggestion.type === 'follow-up' ? 'outline' :
                      suggestion.type === 'negotiation' ? 'destructive' : 'default'
                    }>
                      {suggestion.type.replace('-', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  
                  <Badge variant="outline" className="text-xs">
                    {suggestion.confidence}% confidence
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {suggestion.context}
                  </p>
                  
                  <div className="bg-gray-50 p-3 rounded border">
                    <pre className="text-sm whitespace-pre-wrap font-sans">
                      {suggestion.content}
                    </pre>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm"
                      onClick={() => onSuggestionApply(suggestion.content)}
                      className="bg-purple-600 text-white"
                    >
                      Apply Suggestion
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        const enhanced = suggestion.content + "\n\n[Modified by AI Assistant]";
                        onSuggestionApply(enhanced);
                      }}
                    >
                      Apply & Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(suggestion.content);
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Auto-mode explanation */}
      {autoMode && (
        <Alert>
          <Sparkles className="h-4 w-4" />
          <AlertDescription>
            Auto-mode enabled: AI will generate suggestions automatically as you type (after 2 seconds of inactivity).
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}