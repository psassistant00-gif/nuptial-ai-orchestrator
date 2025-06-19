import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import WeddingOverviewCards from "@/components/dashboard/wedding-overview-cards";
import EventTimeline from "@/components/dashboard/event-timeline";
import GuestManagement from "@/components/dashboard/guest-management";
import VendorDirectory from "@/components/dashboard/vendor-directory";
import TaskManagement from "@/components/dashboard/task-management";
import PinkPriorityView from "@/components/dashboard/pink-priority-view";
import DailyDigestCard from "@/components/dashboard/daily-digest-card";
import EventModal from "@/components/modals/event-modal";
import GuestModal from "@/components/modals/guest-modal";
import VendorModal from "@/components/modals/vendor-modal";
import TaskModal from "@/components/modals/task-modal";
import TelegramModal from "@/components/modals/telegram-modal";
import SmartTaskModal from "@/components/modals/smart-task-modal";
import BudgetTracker from "@/components/dashboard/budget-tracker";
import { Button } from "@/components/ui/button";
import { Download, MessageCircle, Wand2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import type { Wedding, Event } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showSmartTaskModal, setShowSmartTaskModal] = useState(false);
  const [showTelegramModal, setShowTelegramModal] = useState(false);


  // Get the first wedding (in a real app, user would select from multiple weddings)
  const { data: weddings } = useQuery({
    queryKey: ["/api/weddings"],
  });

  const wedding = (weddings as any)?.[0] as Wedding | undefined;

  if (!wedding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blush-50">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-semibold text-gray-800 mb-4">
            No Wedding Found
          </h2>
          <p className="text-gray-600">
            Please create a wedding to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-blush-50">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <header className="bg-white shadow-sm border-b border-blush-200 px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-serif font-semibold text-gray-800">
                Wedding Dashboard
              </h2>
              <p className="text-gray-600 mt-1">
                {wedding.groomName} & {wedding.brideName}'s Destination Wedding
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                className="bg-gold-100 border-gold-200 text-gray-700 hover:bg-gold-200"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
              <Button 
                onClick={() => setShowSmartTaskModal(true)}
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Smart Tasks
              </Button>
              <Button 
                onClick={() => setShowTelegramModal(true)}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Send Messages
              </Button>
            </div>
          </div>
        </header>

        <main className="p-8">
          <WeddingOverviewCards wedding={wedding} />
          
          {/* Priority Views for PS/AS/HS Roles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <PinkPriorityView wedding={wedding} />
            <DailyDigestCard wedding={wedding} userRole={user?.role || 'planner'} />
          </div>
          
          <EventTimeline 
            wedding={wedding} 
            onEventClick={setSelectedEvent}
          />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <GuestManagement 
              wedding={wedding}
              onAddGuest={() => setShowGuestModal(true)}
            />
            <VendorDirectory 
              wedding={wedding}
              onAddVendor={() => setShowVendorModal(true)}
            />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <TaskManagement 
              wedding={wedding}
              onAddTask={() => setShowTaskModal(true)}
            />
            <BudgetTracker 
              wedding={wedding}
              onAddBudgetItem={() => {/* Budget modal not implemented yet */}}
            />
          </div>
        </main>
      </div>

      {/* Modals */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          wedding={wedding}
          onClose={() => setSelectedEvent(null)}
        />
      )}
      
      {showGuestModal && (
        <GuestModal
          wedding={wedding}
          onClose={() => setShowGuestModal(false)}
        />
      )}
      
      {showVendorModal && (
        <VendorModal
          onClose={() => setShowVendorModal(false)}
        />
      )}
      
      {showTaskModal && (
        <TaskModal
          wedding={wedding}
          onClose={() => setShowTaskModal(false)}
        />
      )}
      
      {showSmartTaskModal && (
        <SmartTaskModal
          wedding={wedding}
          onClose={() => setShowSmartTaskModal(false)}
        />
      )}
      
      {showTelegramModal && (
        <TelegramModal
          wedding={wedding}
          onClose={() => setShowTelegramModal(false)}
        />
      )}
    </div>
  );
}
