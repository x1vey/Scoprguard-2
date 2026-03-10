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
    AlertTriangle,
    CheckCircle,
    MessageSquare,
} from "lucide-react";
import { ProjectTerms } from "@/hooks/useProjectTerms";
import { useTermsDisputes } from "@/hooks/useTermsDisputes";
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

interface OwnerTermsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    terms: ProjectTerms;
    projectTitle: string;
    clientEmail: string;
    onResolveDispute?: (disputeId: string) => void;
}

export function OwnerTermsDialog({
    open,
    onOpenChange,
    terms,
    projectTitle,
    clientEmail,
    onResolveDispute,
}: OwnerTermsDialogProps) {
    const [responseMessage, setResponseMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { disputes, resolveDispute } = useTermsDisputes(terms.id);
    const unresolvedDisputes = disputes.filter((d) => !d.resolved);
    const lastDispute = unresolvedDisputes[0];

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

    const handleResolveDispute = async () => {
        if (!lastDispute) return;
        setIsSubmitting(true);
        try {
            await resolveDispute(lastDispute.id);
            if (onResolveDispute) {
                onResolveDispute(lastDispute.id);
            }
            setResponseMessage("");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Project Terms
                    </DialogTitle>
                    <DialogDescription>
                        Review terms for "{projectTitle}"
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
                                            <p className="font-semibold text-red-700">Terms Disputed by Client</p>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Disputed by: <span className="font-medium">{clientEmail}</span>
                                            </p>
                                            <p className="text-sm font-medium mt-2">Reason:</p>
                                            <p className="text-sm mt-1 p-2 bg-background rounded border">
                                                {lastDispute.dispute_reason}
                                            </p>
                                            {lastDispute.proposed_changes && (
                                                <>
                                                    <p className="text-sm font-medium mt-2">Proposed Changes:</p>
                                                    <pre className="text-xs mt-1 p-2 bg-background rounded border overflow-auto">
                                                        {JSON.stringify(lastDispute.proposed_changes, null, 2)}
                                                    </pre>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {terms.status === "accepted" && (
                            <Card className="border-green-500/50 bg-green-500/10">
                                <CardContent className="p-4">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                        <div>
                                            <p className="font-semibold text-green-700">Terms Accepted</p>
                                            <p className="text-sm text-muted-foreground">
                                                Both parties have agreed to these terms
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

                        {/* Response Form for Disputes */}
                        {terms.status === "disputed" && lastDispute && (
                            <>
                                <hr className="my-4" />
                                <div className="space-y-4 p-4 border rounded-lg border-blue-500/50 bg-blue-500/5">
                                    <Label className="text-base font-semibold flex items-center gap-2">
                                        <MessageSquare className="w-4 h-4" />
                                        Respond to Dispute
                                    </Label>
                                    <p className="text-sm text-muted-foreground">
                                        You can resolve this dispute by discussing with the client and updating the terms, or mark it as resolved if you've reached an agreement.
                                    </p>
                                    <Textarea
                                        value={responseMessage}
                                        onChange={(e) => setResponseMessage(e.target.value)}
                                        placeholder="Add a response or note about how this was resolved..."
                                        rows={3}
                                    />
                                    <div className="flex gap-2 justify-end">
                                        <Button
                                            onClick={handleResolveDispute}
                                            disabled={isSubmitting}
                                            className={design.button.primaryGradient}
                                        >
                                            <CheckCircle className="w-4 h-4 mr-2" />
                                            {isSubmitting ? "Resolving..." : "Mark as Resolved"}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Note: You may need to update the terms and resend them to the client after resolving the dispute.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </ScrollArea>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Close
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
