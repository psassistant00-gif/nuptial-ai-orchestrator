import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import type { Wedding, Event } from "@shared/schema";

interface EventTimelineProps {
  wedding: Wedding;
  onEventClick: (event: Event) => void;
}

export default function EventTimeline({ wedding, onEventClick }: EventTimelineProps) {
  const { data: events = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/events`],
  });

  const day1Events = (events as Event[]).filter((event: Event) => event.day === 1);
  const day2Events = (events as Event[]).filter((event: Event) => event.day === 2);

  const getEventBorderColor = (index: number, day: number) => {
    if (day === 1) {
      const colors = ["border-rose-200", "border-gold-200", "border-purple-200", "border-indigo-200"];
      return colors[index % colors.length];
    } else {
      const colors = ["border-yellow-200", "border-green-200", "border-blue-200", "border-rose-300"];
      return colors[index % colors.length];
    }
  };

  const getEventTextColor = (index: number, day: number) => {
    if (day === 1) {
      const colors = ["text-rose-300", "text-gold-300", "text-purple-400", "text-indigo-400"];
      return colors[index % colors.length];
    } else {
      const colors = ["text-yellow-500", "text-green-500", "text-blue-500", "text-rose-400"];
      return colors[index % colors.length];
    }
  };

  const getEventTypeColor = (eventName: string) => {
    const name = eventName.toLowerCase();
    if (name.includes('haldi')) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    if (name.includes('mehendi') || name.includes('mehndi')) return 'bg-green-100 text-green-800 border-green-200';
    if (name.includes('sangeet')) return 'bg-purple-100 text-purple-800 border-purple-200';
    if (name.includes('wedding') || name.includes('gala')) return 'bg-red-100 text-red-800 border-red-200';
    if (name.includes('lunch')) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (name.includes('tea')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (name.includes('cocktail')) return 'bg-pink-100 text-pink-800 border-pink-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getEventIcon = (eventName: string) => {
    const name = eventName.toLowerCase();
    if (name.includes('haldi')) return '🌻';
    if (name.includes('mehendi') || name.includes('mehndi')) return '🌿';
    if (name.includes('sangeet')) return '🎵';
    if (name.includes('wedding') || name.includes('gala')) return '💍';
    if (name.includes('lunch')) return '🍽️';
    if (name.includes('tea')) return '☕';
    if (name.includes('cocktail')) return '🍸';
    return '🎉';
  };

  const EventCard = ({ event, index, day }: { event: Event; index: number; day: number }) => (
    <div className={`bg-white rounded-lg p-4 border-l-4 shadow-sm hover:shadow-md transition-shadow ${getEventBorderColor(index, day)}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="text-lg">{getEventIcon(event.name)}</span>
          <h5 className="font-medium text-gray-800">{event.name}</h5>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full border ${getEventTypeColor(event.name)}`}>
          {event.name.split(' ')[0]}
        </span>
      </div>
      
      <p className="text-sm text-gray-600 mt-1">
        {event.startTime} - {event.endTime}
      </p>
      <p className="text-xs text-gray-500 mt-2">
        {event.expectedGuests} guests expected
      </p>
      <button
        onClick={() => onEventClick(event)}
        className={`mt-3 text-xs hover:underline ${getEventTextColor(index, day)}`}
      >
        View Details →
      </button>
    </div>
  );

  return (
    <Card className="border-blush-200 mb-8">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-serif font-semibold text-gray-800">
            Wedding Timeline
          </CardTitle>
          <Button
            variant="outline"
            className="bg-blush-200 border-blush-300 text-gray-700 hover:bg-blush-300"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Timeline
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-8">
          {/* Day 1 Events */}
          <div>
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-gold-100 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm font-semibold text-gold-300">1</span>
              </div>
              <h4 className="text-lg font-serif font-medium text-gray-800">
                Day 1 - {new Date(wedding.startDate).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h4>
            </div>
            
            <div className="ml-11 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {day1Events.map((event: any, index: number) => (
                <EventCard key={event.id} event={event} index={index} day={1} />
              ))}
            </div>
          </div>

          {/* Day 2 Events */}
          <div>
            <div className="flex items-center mb-4">
              <div className="w-8 h-8 bg-rose-200 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm font-semibold text-white">2</span>
              </div>
              <h4 className="text-lg font-serif font-medium text-gray-800">
                Day 2 - {new Date(wedding.endDate).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h4>
            </div>
            
            <div className="ml-11 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {day2Events.map((event: any, index: number) => (
                <EventCard key={event.id} event={event} index={index} day={2} />
              ))}
              
              {/* Special styling for main wedding event */}
              {day2Events.length > 0 && day2Events[day2Events.length - 1].name.includes("Gala") && (
                <div className="bg-gradient-to-r from-rose-50 to-gold-50 rounded-lg p-4 border-l-4 border-rose-300">
                  <span className="inline-block mb-2 px-2 py-1 bg-rose-200 text-xs text-gray-700 rounded-full">
                    Main Event
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
