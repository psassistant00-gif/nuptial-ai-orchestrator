import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

type AgentActionStatus = "pending" | "approved" | "rejected" | "executed" | "draft";
type AgentActionLevel =
  | "view_only"
  | "draft_only"
  | "suggest"
  | "execute_approval"
  | "auto_execute";

interface AgentAction {
  id: string;
  name: string;
  description: string | null;
  level: AgentActionLevel;
  riskScore: number;
  entityType: string;
  entityId: string;
  weddingId: number | null;
  status: AgentActionStatus;
  createdBy: number | null;
  approvedBy: number | null;
  executedAt: string | null;
  createdAt: string;
}

interface AgentActionPanelProps {
  filters?: {
    status?: string;
    entityType?: string;
    weddingId?: number;
  };
}

function getRiskColor(risk: number): string {
  if (risk <= 3) return "bg-green-100 text-green-800";
  if (risk <= 6) return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
}

function getLevelVariant(level: AgentActionLevel): "default" | "secondary" | "outline" | "destructive" {
  switch (level) {
    case "auto_execute": return "destructive";
    case "execute_approval": return "default";
    case "suggest": return "secondary";
    default: return "outline";
  }
}

function getStatusVariant(status: AgentActionStatus): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "executed": return "default";
    case "approved": return "secondary";
    case "rejected": return "destructive";
    case "pending": return "outline";
    default: return "outline";
  }
}

async function apiPatch(path: string) {
  const res = await fetch(path, { method: "PATCH" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function AgentActionPanel({ filters }: AgentActionPanelProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const canApprove = user ? hasPermission(user, "canApproveAgentActions") : false;
  const canExecute = user ? hasPermission(user, "canExecuteAgentActions") : false;

  const queryParams = new URLSearchParams();
  if (filters?.status) queryParams.set("status", filters.status);
  if (filters?.entityType) queryParams.set("entityType", filters.entityType);
  if (filters?.weddingId !== undefined) queryParams.set("weddingId", String(filters.weddingId));

  const { data: actions = [], isLoading, error } = useQuery<AgentAction[]>({
    queryKey: ["agent-actions", filters],
    queryFn: async () => {
      const res = await fetch(`/api/agent-actions?${queryParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch agent actions");
      return res.json();
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["agent-actions"] });

  const approveMutation = useMutation({
    mutationFn: (id: string) => apiPatch(`/api/agent-actions/${id}/approve`),
    onSuccess: invalidate,
  });

  const rejectMutation = useMutation({
    mutationFn: (id: string) => apiPatch(`/api/agent-actions/${id}/reject`),
    onSuccess: invalidate,
  });

  const executeMutation = useMutation({
    mutationFn: (id: string) => apiPatch(`/api/agent-actions/${id}/execute`),
    onSuccess: invalidate,
  });

  if (isLoading) {
    return <div className="p-4 text-muted-foreground">Loading agent actions...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Failed to load agent actions.</div>;
  }

  if (actions.length === 0) {
    return <div className="p-4 text-muted-foreground">No agent actions found.</div>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Level</TableHead>
            <TableHead>Risk</TableHead>
            <TableHead>Entity</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {actions.map((action) => (
            <TableRow key={action.id}>
              <TableCell>
                <div className="font-medium">{action.name}</div>
                {action.description && (
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={getLevelVariant(action.level)}>
                  {action.level.replace(/_/g, " ")}
                </Badge>
              </TableCell>
              <TableCell>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${getRiskColor(action.riskScore)}`}
                >
                  {action.riskScore}/10
                </span>
              </TableCell>
              <TableCell>
                <div className="text-sm">{action.entityType}</div>
                <div className="text-xs text-muted-foreground">{action.entityId}</div>
              </TableCell>
              <TableCell>
                <Badge variant={getStatusVariant(action.status)}>
                  {action.status}
                </Badge>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {new Date(action.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <div className="flex gap-2">
                  {canApprove && action.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => approveMutation.mutate(action.id)}
                        disabled={approveMutation.isPending}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => rejectMutation.mutate(action.id)}
                        disabled={rejectMutation.isPending}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {canExecute && action.status === "approved" && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => executeMutation.mutate(action.id)}
                      disabled={executeMutation.isPending}
                    >
                      Mark Executed
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
