import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { FileEdit, DollarSign, RefreshCw } from "lucide-react";
import { ProjectTerms } from "@/hooks/useProjectTerms";
import { design } from "@/design/system";

const CURRENCY_SYMBOLS: Record<string, string> = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
    CAD: "C$",
    AUD: "A$",
    JPY: "¥",
    CHF: "CHF",
};

interface CounterProposalDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentTerms: ProjectTerms;
    proposedBy: "owner" | "client";
    onSubmit: (data: {
        scope_description: string;
        completion_event: string;
        estimated_cost: number;
        cost_certainty: "subject_to_minor_change" | "ball_park" | "fixed";
        currency: string;
        free_revisions: number;
        custom_terms: string;
        proposal_message: string;
    }) => void;
}

export function CounterProposalDialog({
    open,
    onOpenChange,
    currentTerms,
    proposedBy,
    onSubmit,
}: CounterProposalDialogProps) {
    const [scopeDescription, setScopeDescription] = useState(currentTerms.scope_description);
    const [completionEvent, setCompletionEvent] = useState(currentTerms.completion_event);
    const [estimatedCost, setEstimatedCost] = useState(currentTerms.estimated_cost.toString());
    const [costCertainty, setCostCertainty] = useState<"subject_to_minor_change" | "ball_park" | "fixed">(
        currentTerms.cost_certainty
    );
    const [currency, setCurrency] = useState(currentTerms.currency);
    const [freeRevisions, setFreeRevisions] = useState(currentTerms.free_revisions.toString());
    const [customTerms, setCustomTerms] = useState(currentTerms.custom_terms || "");
    const [proposalMessage, setProposalMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currencySymbol = CURRENCY_SYMBOLS[currency] || "$";

    const handleSubmit = async () => {
        if (!proposalMessage.trim() || !scopeDescription.trim() || !completionEvent.trim()) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({
                scope_description: scopeDescription.trim(),
                completion_event: completionEvent.trim(),
                estimated_cost: parseFloat(estimatedCost),
                cost_certainty: costCertainty,
                currency,
                free_revisions: parseInt(freeRevisions),
                custom_terms: customTerms.trim(),
                proposal_message: proposalMessage.trim(),
            });
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileEdit className="w-5 h-5" />
                        Propose Counter-Agreement
                    </DialogTitle>
                    <DialogDescription>
                        Edit the terms below and explain your proposed changes
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-6 py-4">
                        {/* Scope Description */}
                        <div className="space-y-2">
                            <Label>Scope of Work *</Label>
                            <Textarea
                                value={scopeDescription}
                                onChange={(e) => setScopeDescription(e.target.value)}
                                placeholder="Describe the scope of work..."
                                rows={4}
                            />
                        </div>

                        {/* Completion Event */}
                        <div className="space-y-2">
                            <Label>Completion Milestone *</Label>
                            <Textarea
                                value={completionEvent}
                                onChange={(e) => setCompletionEvent(e.target.value)}
                                placeholder="What defines project completion..."
                                rows={3}
                            />
                        </div>

                        {/* Financial Terms */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <DollarSign className="w-4 h-4" />
                                    Estimated Cost *
                                </Label>
                                <div className="flex gap-2">
                                    <Select value={currency} onValueChange={setCurrency}>
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="USD">USD</SelectItem>
                                            <SelectItem value="EUR">EUR</SelectItem>
                                            <SelectItem value="GBP">GBP</SelectItem>
                                            <SelectItem value="INR">INR</SelectItem>
                                            <SelectItem value="CAD">CAD</SelectItem>
                                            <SelectItem value="AUD">AUD</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Input
                                        type="number"
                                        value={estimatedCost}
                                        onChange={(e) => setEstimatedCost(e.target.value)}
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Cost Certainty</Label>
                                <Select value={costCertainty} onValueChange={(v: any) => setCostCertainty(v)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="fixed">Fixed Price</SelectItem>
                                        <SelectItem value="subject_to_minor_change">±10% Variance</SelectItem>
                                        <SelectItem value="ball_park">Ball Park</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Free Revisions */}
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4" />
                                Free Revisions
                            </Label>
                            <Input
                                type="number"
                                value={freeRevisions}
                                onChange={(e) => setFreeRevisions(e.target.value)}
                                min="0"
                            />
                        </div>

                        {/* Custom Terms */}
                        <div className="space-y-2">
                            <Label>Additional Terms & Conditions</Label>
                            <Textarea
                                value={customTerms}
                                onChange={(e) => setCustomTerms(e.target.value)}
                                placeholder="Any additional terms..."
                                rows={4}
                            />
                        </div>

                        <hr className="my-4" />

                        {/* Proposal Message */}
                        <div className="space-y-2 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                            <Label className="text-base font-semibold">
                                Explanation of Changes *
                            </Label>
                            <p className="text-sm text-muted-foreground">
                                Explain why you're proposing these changes
                            </p>
                            <Textarea
                                value={proposalMessage}
                                onChange={(e) => setProposalMessage(e.target.value)}
                                placeholder="I'm proposing these changes because..."
                                rows={4}
                            />
                        </div>
                    </div>
                </ScrollArea>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={
                            !scopeDescription.trim() ||
                            !completionEvent.trim() ||
                            !proposalMessage.trim() ||
                            !estimatedCost ||
                            isSubmitting
                        }
                        className={design.button.primaryGradient}
                    >
                        {isSubmitting ? "Submitting..." : "Submit Counter-Proposal"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
