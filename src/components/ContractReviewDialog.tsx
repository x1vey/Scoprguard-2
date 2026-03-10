import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useContracts } from "@/hooks/useContracts";

type Props = {
  projectId: string;
  userId: string;
  party: "owner" | "client";
  open: boolean;
  onOpenChange: (v: boolean) => void;
};

export function ContractReviewDialog({ projectId, userId, party, open, onOpenChange }: Props) {
  const { contract, version, clauses, decisions, recordDecision, requestAmendment } = useContracts(projectId);
  const [remarks, setRemarks] = useState("");
  const [amendText, setAmendText] = useState("");

  const needsDecision = useMemo(() => {
    if (!contract || !version) return false;
    if (contract.status === "active") return false;
    const myDecision = decisions.find(d => d.party === party);
    return !myDecision;
  }, [contract, version, decisions, party]);

  const handleAccept = () => {
    if (!version) return;
    recordDecision({ versionId: version.id, party, decision: "accepted", remarks, userId });
    onOpenChange(false);
  };

  const handleReject = () => {
    if (!version) return;
    recordDecision({ versionId: version.id, party, decision: "rejected", remarks, userId });
    onOpenChange(false);
  };

  const handleRequestAmend = () => {
    if (!contract) return;
    requestAmendment({ contractId: contract.id, requesterRole: party, requesterId: userId, remarks, additionalClauses: amendText ? [amendText] : [] });
    onOpenChange(false);
  };

  if (!contract || !version) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Project Contract</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            {clauses.map((c, idx) => (
              <div key={c.id} className="p-3 border rounded-md text-sm">
                <div className="text-muted-foreground mb-1">Clause {idx + 1}</div>
                <div>{c.clause_text}</div>
              </div>
            ))}
          </div>
          <Textarea placeholder="Remarks (optional)" value={remarks} onChange={e => setRemarks(e.target.value)} />
          {party && (
            <div className="space-y-2">
              <Textarea placeholder="Propose an additional clause (optional)" value={amendText} onChange={e => setAmendText(e.target.value)} />
            </div>
          )}
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" onClick={handleRequestAmend}>Request Amend</Button>
            <Button variant="outline" onClick={handleReject}>Deny</Button>
            <Button onClick={handleAccept}>Accept</Button>
          </div>
          {!needsDecision && (
            <div className="text-xs text-muted-foreground">
              You have already recorded a decision on this version.
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


