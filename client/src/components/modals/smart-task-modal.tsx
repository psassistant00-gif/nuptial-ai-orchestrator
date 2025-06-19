import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Mic, 
  MicOff, 
  MessageCircle, 
  Wand2, 
  Clock, 
  User,
  CheckCircle,
  AlertTriangle,
  X
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Wedding } from "@shared/schema";

interface SmartTaskModalProps {
  wedding: Wedding;
  onClose: () => void;
}

export default function SmartTaskModal({ wedding, onClose }: SmartTaskModalProps) {
  const [isListening, setIsListening] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [textInput, setTextInput] = useState("");
  const [parsedTasks, setParsedTasks] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const queryClient = useQueryClient();

  // Simulate voice recognition (in real app, would use Web Speech API)
  const startListening = () => {
    setIsListening(true);
    
    // Simulate voice input after 3 seconds
    setTimeout(() => {
      const sampleVoiceInput = "Create task to confirm catering menu with Royal Caterers by tomorrow. Also add task to finalize flower arrangements for mehendi ceremony due next Friday. And remind to collect advance payment from the Sharma family.";
      setVoiceInput(sampleVoiceInput);
      setTextInput(sampleVoiceInput);
      setIsListening(false);
      parseVoiceInput(sampleVoiceInput);
    }, 3000);
  };

  const stopListening = () => {
    setIsListening(false);
  };

  const parseVoiceInput = async (input: string) => {
    setIsProcessing(true);
    
    // AI-powered task parsing simulation
    setTimeout(() => {
      const tasks = [
        {
          title: "Confirm catering menu",
          description: "Follow up with Royal Caterers on final menu selection",
          assignedTo: "vendor_coordinator",
          priority: "high",
          dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // tomorrow
          category: "catering",
          estimatedHours: 1
        },
        {
          title: "Finalize flower arrangements",
          description: "Complete flower arrangement planning for mehendi ceremony",
          assignedTo: "decoration_team",
          priority: "medium",
          dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0], // next Friday
          category: "decoration",
          estimatedHours: 3
        },
        {
          title: "Collect advance payment",
          description: "Follow up with Sharma family for pending advance payment",
          assignedTo: "accounts_team",
          priority: "high",
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], // day after tomorrow
          category: "finance",
          estimatedHours: 0.5
        }
      ];
      
      setParsedTasks(tasks);
      setIsProcessing(false);
    }, 2000);
  };

  const createTasksMutation = useMutation({
    mutationFn: async (tasks: any[]) => {
      const results = [];
      for (const task of tasks) {
        const result = await apiRequest(`/api/weddings/${wedding.id}/tasks`, {
          method: "POST",
          body: JSON.stringify(task),
        });
        results.push(result);
      }
      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/weddings/${wedding.id}/tasks`] });
      onClose();
    },
  });

  const handleCreateTasks = () => {
    createTasksMutation.mutate(parsedTasks);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'catering': return '🍽️';
      case 'decoration': return '💐';
      case 'finance': return '💰';
      case 'photography': return '📸';
      case 'music': return '🎵';
      default: return '📋';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <Card className="border-0">
          <CardHeader className="border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-xl font-serif font-semibold text-gray-800">
                    Smart Task Creation
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Create tasks using voice input or Telegram/WhatsApp messages
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {/* Voice Input Section */}
            <div className="mb-8">
              <h3 className="text-lg font-medium text-gray-800 mb-4">Voice Input</h3>
              
              <div className="bg-gray-50 rounded-lg p-6 mb-4">
                <div className="flex items-center justify-center mb-4">
                  <div className={`w-20 h-20 rounded-full flex items-center justify-center ${
                    isListening ? 'bg-red-100 animate-pulse' : 'bg-blue-100'
                  }`}>
                    {isListening ? (
                      <Mic className="w-8 h-8 text-red-600" />
                    ) : (
                      <MicOff className="w-8 h-8 text-blue-600" />
                    )}
                  </div>
                </div>
                
                <div className="text-center">
                  {isListening ? (
                    <>
                      <p className="text-red-600 font-medium mb-2">Listening...</p>
                      <Button onClick={stopListening} variant="outline" className="text-red-600">
                        Stop Recording
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-gray-600 mb-2">Click to start voice input</p>
                      <Button onClick={startListening} className="bg-blue-600 text-white hover:bg-blue-700">
                        <Mic className="w-4 h-4 mr-2" />
                        Start Recording
                      </Button>
                    </>
                  )}
                </div>
                
                {voiceInput && (
                  <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>Transcribed:</strong> {voiceInput}
                    </p>
                  </div>
                )}
              </div>

              {/* Text Input Alternative */}
              <div className="space-y-4">
                <Label htmlFor="textInput">Or type your task description:</Label>
                <Textarea
                  id="textInput"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Describe multiple tasks in natural language..."
                  className="min-h-[100px]"
                />
                <Button 
                  onClick={() => parseVoiceInput(textInput)}
                  disabled={!textInput || isProcessing}
                  className="bg-purple-600 text-white hover:bg-purple-700"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  {isProcessing ? "Processing..." : "Parse Tasks"}
                </Button>
              </div>
            </div>

            {/* Processing State */}
            {isProcessing && (
              <Alert className="mb-6 border-blue-200 bg-blue-50">
                <AlertTriangle className="w-4 h-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  AI is analyzing your input and creating structured tasks...
                </AlertDescription>
              </Alert>
            )}

            {/* Parsed Tasks */}
            {parsedTasks.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-800 mb-4">
                  Parsed Tasks ({parsedTasks.length})
                </h3>
                
                <div className="space-y-4">
                  {parsedTasks.map((task, index) => (
                    <Card key={index} className="border border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg">{getCategoryIcon(task.category)}</span>
                            <h4 className="font-medium text-gray-800">{task.title}</h4>
                          </div>
                          <div className="flex space-x-2">
                            <Badge className={`${getPriorityColor(task.priority)}`}>
                              {task.priority.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">
                              {task.category}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center space-x-1">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{task.assignedTo.replace('_', ' ')}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{task.dueDate}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{task.estimatedHours}h estimated</span>
                          </div>
                          <div className="text-gray-500">
                            Auto-generated
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="mt-6 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    Review the parsed tasks and create them in your wedding project
                  </div>
                  <div className="flex space-x-3">
                    <Button variant="outline" onClick={() => setParsedTasks([])}>
                      Clear Tasks
                    </Button>
                    <Button 
                      onClick={handleCreateTasks}
                      disabled={createTasksMutation.isPending}
                      className="bg-green-600 text-white hover:bg-green-700"
                    >
                      {createTasksMutation.isPending ? "Creating..." : "Create All Tasks"}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Integration Info */}
            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="font-medium text-purple-800 mb-2">Integration Features</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-4 h-4 text-purple-600" />
                  <span className="text-purple-700">Telegram voice messages</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Wand2 className="w-4 h-4 text-purple-600" />
                  <span className="text-purple-700">AI-powered task parsing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-purple-600" />
                  <span className="text-purple-700">Auto team assignment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span className="text-purple-700">Smart deadline detection</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}