import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { UserCog } from "lucide-react";
import { Worker } from "@/hooks/useWorkers";

interface DelegateDialogProps {
  scopeItemId: string;
  workers: Worker[];
  onDelegate: (delegation: { scope_item_id: string; worker_id: string; notes?: string }) => void;
}

export const DelegateDialog = ({ scopeItemId, workers, onDelegate }: DelegateDialogProps) => {
  const [open, setOpen] = useState(false);
  const [workerId, setWorkerId] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerId) return;
    
    onDelegate({
      scope_item_id: scopeItemId,
      worker_id: workerId,
      notes: notes || undefined,
    });
    setWorkerId("");
    setNotes("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <UserCog className="w-4 h-4 mr-2" />
          Delegate
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delegate Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="worker">Select Worker</Label>
            <Select value={workerId} onValueChange={setWorkerId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a worker" />
              </SelectTrigger>
              <SelectContent>
                {workers.map((worker) => (
                  <SelectItem key={worker.id} value={worker.id}>
                    {worker.name} ({worker.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any instructions or notes..."
            />
          </div>
          <Button type="submit" className="w-full" disabled={!workerId}>
            Delegate Task
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
