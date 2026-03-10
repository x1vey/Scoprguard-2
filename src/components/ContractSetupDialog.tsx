import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useContracts, DEFAULT_CLAUSES } from "@/hooks/useContracts";

type Props = {
  projectId: string;
  ownerId: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCompleted?: () => void;
};

export function ContractSetupDialog({ projectId, ownerId, open, onOpenChange, onCompleted }: Props) {
  const { contract, initContract } = useContracts(projectId);
  const [clauses, setClauses] = useState<string[]>([...DEFAULT_CLAUSES]);
  const [newClause, setNewClause] = useState("");

  useEffect(() => {
    if (contract) {
      onOpenChange(false);
    }
  }, [contract]);

  const addClause = () => {
    if (!newClause.trim()) return;
    setClauses(prev => [...prev, newClause.trim()]);
    setNewClause("");
  };

  const removeClause = (idx: number) => {
    setClauses(prev => prev.filter((_, i) => i !== idx));
  };

  const handleCreate = () => {
    initContract({ projectId, ownerId, clauses });
    onCompleted?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Project Contract Setup</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Start with defaults and add any custom clauses. Your client will review these on first login.
          </p>
          <div className="space-y-2">
            <Label>Clauses</Label>
            <div className="space-y-2">
              {clauses.map((c, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Textarea value={c} onChange={e => setClauses(prev => prev.map((v, i) => i === idx ? e.target.value : v))} />
                  <Button variant="outline" onClick={() => removeClause(idx)}>Remove</Button>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-clause">Add Clause</Label>
            <Textarea id="new-clause" value={newClause} onChange={e => setNewClause(e.target.value)} placeholder="Type a new clause..." />
            <Button variant="secondary" onClick={addClause}>Add clause</Button>
          </div>
          <Button onClick={handleCreate} className="w-full">Save Contract</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}


