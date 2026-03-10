import { useState } from "react";
import { useWorkers } from "@/hooks/useWorkers";
import { useDelegations } from "@/hooks/useDelegations";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Users } from "lucide-react";

interface DelegationDialogProps {
  scopeItemId: string;
  userId: string;
}

export const DelegationDialog = ({ scopeItemId, userId }: DelegationDialogProps) => {
  const { workers } = useWorkers(userId);
  const { createDelegation } = useDelegations(scopeItemId);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorker) return;

    createDelegation({
      scope_item_id: scopeItemId,
      worker_id: selectedWorker,
      notes: notes || undefined,
    });
    setSelectedWorker("");
    setNotes("");
    setIsOpen(false);
  };

  if (workers.length === 0) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Users className="mr-2 h-4 w-4" />
          Delegate
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delegate Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="worker">Assign to</Label>
            <Select value={selectedWorker} onValueChange={setSelectedWorker}>
              <SelectTrigger>
                <SelectValue placeholder="Select a team member" />
              </SelectTrigger>
              <SelectContent>
                {workers.map((worker) => (
                  <SelectItem key={worker.id} value={worker.id}>
                    {worker.name} ({worker.role || worker.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any special instructions..."
              rows={3}
            />
          </div>
          <Button type="submit" className="w-full" disabled={!selectedWorker}>
            Delegate Task
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
