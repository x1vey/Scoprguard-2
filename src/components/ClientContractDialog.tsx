import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
    FileText,
    DollarSign,
    RefreshCw,
    CheckCircle,
    AlertTriangle,
    MessageSquare,
    FileEdit,
} from "lucide-react";
import { ProjectTerms } from "@/hooks/useProjectTerms";
import { useTermsDisputes } from "@/hooks/useTermsDisputes";
import { CounterProposalDialog } from "@/components/CounterProposalDialog";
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

interface ClientContractDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    terms: ProjectTerms;
    projectTitle: string;
    clientEmail: string;
    onAccept: () => void;
    onDispute: (message: string, proposedChanges?: Record<string, any>) => void;
    onCounterProposal: (data: {
        scope_description: string;
        completion_event: string;
        estimated_cost: number;
        cost_certainty: "subject_to_minor_change" | "ball_park" | "fixed";
        currency: string;
        free_revisions: number;
        custom_terms: string;
        proposal_message: string;
    }) => void;
    onSkip: () => void;
}

export function ClientContractDialog({
    open,
    onOpenChange,
    terms,
    projectTitle,
    clientEmail,
    onAccept,
    onDispute,
    onCounterProposal,
    onSkip,
}: ClientContractDialogProps) {
    const [showDisputeForm, setShowDisputeForm] = useState(false);
    const [disputeMessage, setDisputeMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [counterProposalOpen, setCounterProposalOpen] = useState(false);

    const { disputes } = useTermsDisputes(terms.id);
    const lastDispute = disputes[0];

    const getCostCertaintyLabel = (certainty: string) => {
        switch (certainty) {
            case "fixed":
                return "Fixed Price";
            case "subject_to_minor_change":
                return "Subject to Minor Change (±10%)";
            case "ball_park":
                return "Ball Park Estimate";
            default:
                return certainty;
        }
    };

    const currencySymbol = CURRENCY_SYMBOLS[terms.currency] || "$";

    const handleAccept = async () => {
        setIsSubmitting(true);
        try {
            await onAccept();
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDispute = async () => {
        if (!disputeMessage.trim()) return;
        setIsSubmitting(true);
        try {
            await onDispute(disputeMessage);
            setDisputeMessage("");
            setShowDisputeForm(false);
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSkip = () => {
        onSkip();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Project Contract
                    </DialogTitle>
                    <DialogDescription>
                        Review the terms for "{projectTitle}" before proceeding
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[55vh] pr-4">
                    <div className="space-y-6 py-4">
                        {/* Status Badge */}
                        {terms.status === "disputed" && lastDispute && (
                            <Card className="border-red-500/50 bg-red-500/10">
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="font-semibold text-red-700">Terms Disputed</p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Disputed by: <span className="font-medium">{lastDispute.raised_by === "client" ? clientEmail : "Project Owner"}</span>
                                            </p>
                                            <p className="text-sm font-medium mt-2">Reason:</p>
                                            <p className="text-sm mt-1 p-2 bg-background rounded border">
                                                {lastDispute.dispute_reason}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-2">
                                                Terms cannot be accepted while under dispute. The issue must be resolved first.
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Scope Description */}
                        <div className="space-y-2">
                            <Label className="text-base font-semibold">Scope of Work</Label>
                            <p className="text-sm p-3 bg-muted/50 rounded-lg">{terms.scope_description}</p>
                        </div>

                        {/* Completion Event */}
                        <div className="space-y-2">
                            <Label className="text-base font-semibold">Completion Milestone</Label>
                            <p className="text-sm p-3 bg-muted/50 rounded-lg">{terms.completion_event}</p>
                        </div>

                        {/* Financial Terms */}
                        <div className="grid grid-cols-2 gap-4">
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <DollarSign className="w-4 h-4 text-green-600" />
                                        <span className="font-semibold">Estimated Cost</span>
                                    </div>
                                    <p className="text-2xl font-bold">
                                        {currencySymbol}
                                        {terms.estimated_cost.toLocaleString()}
                                    </p>
                                    <Badge variant="secondary" className="mt-2">
                                        {getCostCertaintyLabel(terms.cost_certainty)}
                                    </Badge>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <RefreshCw className="w-4 h-4 text-blue-600" />
                                        <span className="font-semibold">Free Revisions</span>
                                    </div>
                                    <p className="text-2xl font-bold">{terms.free_revisions}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        included in this project
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Custom Terms */}
                        {terms.custom_terms && (
                            <div className="space-y-2">
                                <Label className="text-base font-semibold">Additional Terms & Conditions</Label>
                                <div className="text-sm p-3 bg-muted/50 rounded-lg whitespace-pre-wrap">
                                    {terms.custom_terms}
                                </div>
                            </div>
                        )}

                        <hr className="my-4" />

                        {/* Dispute Form */}
                        {showDisputeForm ? (
                            <div className="space-y-4 p-4 border rounded-lg border-yellow-500/50 bg-yellow-500/5">
                                <Label className="text-base font-semibold flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4" />
                                    Raise a Dispute
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                    Explain why you disagree with the current terms and propose any changes:
                                </p>
                                <Textarea
                                    value={disputeMessage}
                                    onChange={(e) => setDisputeMessage(e.target.value)}
                                    placeholder="I would like to propose the following changes..."
                                    rows={4}
                                />
                                <div className="flex gap-2 justify-end">
                                    <Button variant="outline" onClick={() => setShowDisputeForm(false)}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleDispute}
                                        disabled={!disputeMessage.trim() || isSubmitting}
                                        variant="destructive"
                                    >
                                        {isSubmitting ? "Submitting..." : "Submit Dispute"}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center">
                                By accepting, you agree to the terms outlined above.
                            </p>
                        )}
                    </div>
                </ScrollArea>

                {!showDisputeForm && terms.status !== "disputed" && (
                    <div className="flex justify-between gap-2 pt-4 border-t">
                        <Button variant="ghost" onClick={handleSkip}>
                            Review Later
                        </Button>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setShowDisputeForm(true)}
                                className="border-yellow-500 text-yellow-700 hover:bg-yellow-500/10"
                            >
                                <AlertTriangle className="w-4 h-4 mr-2" />
                                Dispute Terms
                            </Button>
                            <Button
                                onClick={handleAccept}
                                disabled={isSubmitting}
                                className={design.button.primaryGradient}
                            >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                {isSubmitting ? "Accepting..." : "Accept Terms"}
                            </Button>
                        </div>
                    </div>
                )}

                {terms.status === "disputed" && (
                    <div className="flex justify-between gap-2 pt-4 border-t">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>
                            Close
                        </Button>
                        <Button
                            onClick={() => setCounterProposalOpen(true)}
                            className={design.button.primaryGradient}
                        >
                            <FileEdit className="w-4 h-4 mr-2" />
                            Propose Counter-Agreement
                        </Button>
                    </div>
                )}
            </DialogContent>

            {/* Counter Proposal Dialog */}
            <CounterProposalDialog
                open={counterProposalOpen}
                onOpenChange={setCounterProposalOpen}
                currentTerms={terms}
                proposedBy="client"
                onSubmit={onCounterProposal}
            />
        </Dialog>
    );
}
