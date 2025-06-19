import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X, Send, MessageCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Wedding } from "@shared/schema";

interface TelegramModalProps {
  wedding: Wedding;
  onClose: () => void;
}

export default function TelegramModal({ wedding, onClose }: TelegramModalProps) {
  const [messageType, setMessageType] = useState("save_date");
  const [customMessage, setCustomMessage] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: templates = [] } = useQuery({
    queryKey: ["/api/telegram/templates"],
  }) as { data: any[] };

  const sendMessageMutation = useMutation({
    mutationFn: (data: { weddingId: number; messageType: string; customMessage?: string }) =>
      apiRequest("POST", "/api/telegram/send", data),
    onSuccess: async (response) => {
      const data = await response.json();
      toast({
        title: "Messages sent successfully",
        description: `Sent: ${data.sent}, Failed: ${data.failed}`,
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send messages.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    sendMessageMutation.mutate({
      weddingId: wedding.id,
      messageType,
      customMessage: customMessage || undefined,
    });
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = (templates as any[]).find((t: any) => t.id.toString() === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setMessageType(template.messageType);
      // Replace template variables with actual wedding data
      let message = template.template
        .replace(/{guest_name}/g, "[Guest Name]")
        .replace(/{groom_name}/g, wedding.groomName)
        .replace(/{bride_name}/g, wedding.brideName)
        .replace(/{wedding_dates}/g, `${wedding.startDate} - ${wedding.endDate}`)
        .replace(/{venue}/g, wedding.venue);
      setCustomMessage(message);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-serif font-semibold text-gray-800">
                  Send Telegram Messages
                </DialogTitle>
                <p className="text-gray-600 text-sm">
                  Send updates to all guests for {wedding.groomName} & {wedding.brideName}'s wedding
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Message Type Selection */}
          <div className="space-y-2">
            <Label>Message Type</Label>
            <Select value={messageType} onValueChange={setMessageType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="save_date">Save the Date</SelectItem>
                <SelectItem value="reminder">RSVP Reminder</SelectItem>
                <SelectItem value="confirmation">Confirmation</SelectItem>
                <SelectItem value="update">General Update</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Template Selection */}
          <div className="space-y-2">
            <Label>Use Template (Optional)</Label>
            <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a template..." />
              </SelectTrigger>
              <SelectContent>
                {(templates as any[]).map((template: any) => (
                  <SelectItem key={template.id} value={template.id.toString()}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Custom Message */}
          <div className="space-y-2">
            <Label>Custom Message</Label>
            <Textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={8}
              placeholder="Enter your custom message or select a template above..."
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-500">
              Leave empty to use default template for selected message type
            </p>
          </div>

          {/* Preview */}
          {customMessage && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Message Preview:</h4>
              <div className="bg-white rounded-lg p-3 text-sm border">
                {customMessage.split('\n').map((line, index) => (
                  <div key={index}>{line}</div>
                ))}
              </div>
            </div>
          )}

          {/* Guest Count Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Recipients:</span>
              <span className="font-medium text-gray-800">All {wedding.totalGuests} guests</span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Messages will be sent to all guests with valid contact information
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSend}
            disabled={sendMessageMutation.isPending}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            <Send className="w-4 h-4 mr-2" />
            {sendMessageMutation.isPending ? "Sending..." : "Send Messages"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}