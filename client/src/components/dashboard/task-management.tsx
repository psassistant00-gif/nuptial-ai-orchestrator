import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Upload, Download, ExternalLink, Eye, FileText, Link as LinkIcon, Image } from "lucide-react";
import type { Wedding, Task, File as WeddingFile } from "@shared/schema";

interface TaskManagementProps {
  wedding: Wedding;
  onAddTask: () => void;
}

export default function TaskManagement({ wedding, onAddTask }: TaskManagementProps) {
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: [`/api/weddings/${wedding.id}/tasks`],
  });

  const { data: files = [] } = useQuery<WeddingFile[]>({
    queryKey: [`/api/weddings/${wedding.id}/files`],
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return "px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs";
      case "medium":
        return "px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs";
      case "low":
        return "px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs";
      default:
        return "px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs";
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes("pdf")) {
      return <FileText className="w-4 h-4 text-blue-600" />;
    } else if (fileType.includes("image")) {
      return <Image className="w-4 h-4 text-green-600" />;
    } else {
      return <LinkIcon className="w-4 h-4 text-purple-600" />;
    }
  };

  const getFileIconBg = (fileType: string) => {
    if (fileType.includes("pdf")) {
      return "bg-blue-100";
    } else if (fileType.includes("image")) {
      return "bg-green-100";
    } else {
      return "bg-purple-100";
    }
  };

  const recentFiles = files.slice(0, 3);

  return (
    <Card className="border-blush-200">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-serif font-semibold text-gray-800">
            Task Management & Files
          </CardTitle>
          <div className="flex space-x-3">
            <Button
              variant="outline"
              className="bg-blush-200 border-blush-300 text-gray-700 hover:bg-blush-300"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Files
            </Button>
            <Button
              onClick={onAddTask}
              className="bg-rose-200 text-gray-700 hover:bg-rose-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Task List */}
          <div>
            <h4 className="font-medium text-gray-700 mb-4">Upcoming Tasks</h4>
            <div className="space-y-3">
              {tasks.length > 0 ? (
                tasks.slice(0, 3).map((task: Task) => (
                  <div key={task.id} className="flex items-center space-x-3 p-3 border border-blush-200 rounded-lg">
                    <Checkbox
                      checked={task.status === "completed"}
                      className="text-rose-300"
                    />
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${
                        task.status === "completed" ? "text-gray-600 line-through" : "text-gray-800"
                      }`}>
                        {task.title}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                        <span>Due: {task.dueDate || "No due date"}</span>
                        <span className={getPriorityBadge(task.priority || "medium")}>
                          {task.priority || "medium"} Priority
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No tasks created yet</p>
                  <p className="text-sm">Click "Add Task" to get started</p>
                </div>
              )}
            </div>
          </div>

          {/* File Management */}
          <div>
            <h4 className="font-medium text-gray-700 mb-4">Recent Files</h4>
            
            {/* File upload area */}
            <div className="border-2 border-dashed border-blush-300 rounded-lg p-6 text-center mb-4">
              <Upload className="w-8 h-8 text-blush-300 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Drag files here or click to upload</p>
              <p className="text-xs text-gray-500 mt-1">Canva links, PDFs, photos supported</p>
            </div>

            <div className="space-y-3">
              {recentFiles.length > 0 ? recentFiles.map((file) => (
                <div key={file.id} className="flex items-center space-x-3 p-3 border border-blush-200 rounded-lg">
                  <div className={`w-8 h-8 ${getFileIconBg(file.fileType || "")} rounded flex items-center justify-center`}>
                    {getFileIcon(file.fileType || "")}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{file.fileName}</p>
                    <p className="text-xs text-gray-500">
                      {file.createdAt ? new Date(file.createdAt).toLocaleDateString() : "No upload date"}
                    </p>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    {file.fileType.includes("link") ? (
                      <ExternalLink className="w-4 h-4" />
                    ) : file.fileType.includes("image") ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )) : (
                <div className="text-center py-6 text-gray-500">
                  <p>No files uploaded yet</p>
                  <p className="text-sm">Use this panel once file upload storage is configured</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
