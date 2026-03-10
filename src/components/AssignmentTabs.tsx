import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AssignmentTabsProps {
  assignments: Array<{ id: string; name: string }>;
  selectedAssignment: string | null;
  onSelectAssignment: (assignmentId: string | null) => void;
  onAddAssignment: () => void;
  onDeleteAssignment?: (assignmentId: string) => void;
  scopeCounts?: Record<string, number>;
}

export function AssignmentTabs({ 
  assignments, 
  selectedAssignment, 
  onSelectAssignment,
  onAddAssignment,
  onDeleteAssignment,
  scopeCounts = {}
}: AssignmentTabsProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Tabs value={selectedAssignment || "general"} onValueChange={(val) => onSelectAssignment(val === "general" ? null : val)}>
        <TabsList className="bg-muted">
          <TabsTrigger value="general" className="relative">
            General
            {scopeCounts["general"] !== undefined && scopeCounts["general"] > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1 text-xs">
                {scopeCounts["general"]}
              </Badge>
            )}
          </TabsTrigger>
          {assignments.map((assignment) => (
            <TabsTrigger key={assignment.id} value={assignment.id} className="relative group">
              {assignment.name}
              {scopeCounts[assignment.id] !== undefined && scopeCounts[assignment.id] > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1 text-xs">
                  {scopeCounts[assignment.id]}
                </Badge>
              )}
              {onDeleteAssignment && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-2 h-4 w-4 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteAssignment(assignment.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <Button size="sm" variant="outline" onClick={onAddAssignment}>
        <Plus className="w-4 h-4 mr-1" />
        Add Assignment
      </Button>
    </div>
  );
}
