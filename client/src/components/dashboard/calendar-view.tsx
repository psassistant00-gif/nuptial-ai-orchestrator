import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Calendar, Clock, Users, MapPin } from "lucide-react";
import type { Wedding, Event } from "@shared/schema";

interface CalendarViewProps {
  wedding: Wedding;
}

export default function CalendarView({ wedding }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { data: events = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/events`],
  }) as { data: Event[] };

  const { data: tasks = [] } = useQuery({
    queryKey: [`/api/weddings/${wedding.id}/tasks`],
  }) as { data: any[] };

  // Get current month calendar data
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDate = new Date(startOfMonth);
  startDate.setDate(startDate.getDate() - startDate.getDay());
  
  const weeks = [];
  const currentWeek = [];
  let date = new Date(startDate);
  
  for (let i = 0; i < 42; i++) {
    currentWeek.push(new Date(date));
    date.setDate(date.getDate() + 1);
    
    if (currentWeek.length === 7) {
      weeks.push([...currentWeek]);
      currentWeek.length = 0;
    }
  }

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
  };

  const isWeddingDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return dateStr === wedding.startDate || dateStr === wedding.endDate;
  };

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter((task: any) => task.dueDate === dateStr);
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card className="border-blush-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-serif font-semibold text-gray-800 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Wedding Calendar
            </CardTitle>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth(-1)}
                className="p-2"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="font-medium text-gray-800 min-w-[140px] text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth(1)}
                className="p-2"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Week headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="p-3 text-center text-sm font-medium text-gray-500">
                {day}
              </div>
            ))}
            
            {/* Calendar days */}
            {weeks.map((week, weekIndex) =>
              week.map((date, dayIndex) => {
                const tasksForDate = getTasksForDate(date);
                const isWedding = isWeddingDate(date);
                
                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    className={`
                      min-h-[120px] p-2 border border-blush-100 relative
                      ${!isCurrentMonth(date) ? 'bg-gray-50 text-gray-400' : 'bg-white'}
                      ${isToday(date) ? 'ring-2 ring-blue-500' : ''}
                      ${isWedding ? 'bg-rose-50 border-rose-200' : ''}
                    `}
                  >
                    <div className={`text-sm font-medium mb-1 ${isToday(date) ? 'text-blue-600' : ''}`}>
                      {date.getDate()}
                    </div>
                    
                    {/* Wedding indicator */}
                    {isWedding && (
                      <Badge className="text-xs bg-rose-200 text-rose-800 mb-1">
                        {date.toISOString().split('T')[0] === wedding.startDate ? 'Day 1' : 'Day 2'}
                      </Badge>
                    )}
                    
                    {/* Tasks */}
                    {tasksForDate.slice(0, 3).map((task: any) => (
                      <div
                        key={task.id}
                        className={`
                          text-xs p-1 rounded mb-1 truncate
                          ${task.priority === 'high' ? 'bg-red-100 text-red-700' : 
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 
                            'bg-green-100 text-green-700'}
                        `}
                        title={task.title}
                      >
                        {task.title}
                      </div>
                    ))}
                    
                    {tasksForDate.length > 3 && (
                      <div className="text-xs text-gray-500">
                        +{tasksForDate.length - 3} more
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Events & Tasks Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <Card className="border-blush-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif font-semibold text-gray-800">
              Wedding Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {events.slice(0, 4).map((event) => (
                <div key={event.id} className="flex items-start space-x-3 p-3 bg-blush-50 rounded-lg">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    event.day === 1 ? 'bg-gold-100 text-gold-700' : 'bg-rose-200 text-rose-700'
                  }`}>
                    {event.day}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-800">{event.name}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                      <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {event.startTime} - {event.endTime}
                      </div>
                      <div className="flex items-center">
                        <Users className="w-3 h-3 mr-1" />
                        {event.expectedGuests}
                      </div>
                    </div>
                    {event.decorTheme && (
                      <p className="text-xs text-gray-500 mt-1 truncate">{event.decorTheme}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Urgent Tasks */}
        <Card className="border-blush-200">
          <CardHeader>
            <CardTitle className="text-lg font-serif font-semibold text-gray-800">
              Priority Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {tasks
                .filter((task: any) => task.priority === 'high' || task.status === 'pending')
                .slice(0, 5)
                .map((task: any) => (
                  <div key={task.id} className="flex items-center space-x-3 p-2 border border-blush-200 rounded-lg">
                    <div className={`w-3 h-3 rounded-full ${
                      task.priority === 'high' ? 'bg-red-500' : 
                      task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{task.title}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        {task.dueDate && (
                          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                        )}
                        <Badge className={`text-xs ${
                          task.status === 'completed' ? 'bg-green-100 text-green-700' : 
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-700' : 
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}