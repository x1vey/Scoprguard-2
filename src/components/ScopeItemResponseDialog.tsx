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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
    CheckCircle,
    XCircle,
    DollarSign,
    AlertCircle,
} from "lucide-react";

interface ScopeItemResponseDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    scopeItem: {
        id: string;
        type: string;
        content: string;
        proposed_by: string | null;
    };
    currency: string;
    onAccept: (id: string) => void;
    onDecline: (id: string, reason?: string) => void;
    onCounterOffer: (id: string, amount: number, reason: string) => void;
    isRevisionItem?: boolean;
    freeRevisionsRemaining?: number;
}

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

export function ScopeItemResponseDialog({
    open,
    onOpenChange,
    scopeItem,
    currency,
    onAccept,
    onDecline,
    onCounterOffer,
    isRevisionItem = false,
    freeRevisionsRemaining = 0,
}: ScopeItemResponseDialogProps) {
    const [responseType, setResponseType] = useState<"accept" | "decline" | "counter" | null>(null);
    const [counterAmount, setCounterAmount] = useState("");
    const [counterReason, setCounterReason] = useState("");
    const [declineReason, setDeclineReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currencySymbol = CURRENCY_SYMBOLS[currency] || "$";

    const handleSubmit = async () => {
        if (!responseType) return;
        setIsSubmitting(true);

        try {
            if (responseType === "accept") {
                await onAccept(scopeItem.id);
            } else if (responseType === "decline") {
                await onDecline(scopeItem.id, declineReason);
            } else if (responseType === "counter") {
                await onCounterOffer(scopeItem.id, parseFloat(counterAmount), counterReason);
            }
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setResponseType(null);
        setCounterAmount("");
        setCounterReason("");
        setDeclineReason("");
    };

    const getTypeBadgeColor = (type: string) => {
        const colors: Record<string, string> = {
            feature: "bg-blue-500/10 text-blue-700",
            deliverable: "bg-green-500/10 text-green-700",
            revision: "bg-yellow-500/10 text-yellow-700",
            milestone: "bg-purple-500/10 text-purple-700",
        };
        return colors[type] || colors.feature;
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm();
            onOpenChange(isOpen);
        }}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Respond to Scope Request</DialogTitle>
                    <DialogDescription>
                        Review and respond to this scope item proposed by the client
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Scope Item Details */}
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <Badge className={getTypeBadgeColor(scopeItem.type)}>
                                    {scopeItem.type.charAt(0).toUpperCase() + scopeItem.type.slice(1)}
                                </Badge>
                                <div className="flex-1">
                                    <p className="text-sm">{scopeItem.content}</p>
                                    {scopeItem.proposed_by && (
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Proposed by: {scopeItem.proposed_by}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Warning for revisions */}
                    {isRevisionItem && freeRevisionsRemaining <= 0 && (
                        <div className="flex items-start gap-2 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                            <div>
                                <p className="text-sm font-medium text-yellow-700">
                                    Free Revisions Exceeded
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    All free revisions have been used. Consider offering an additional charge.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Response Options */}
                    {!responseType && (
                        <div className="grid grid-cols-3 gap-3">
                            <Button
                                variant="outline"
                                onClick={() => setResponseType("accept")}
                                className="h-auto py-4 flex flex-col items-center gap-2 border-green-500 text-green-700 hover:bg-green-500/10"
                            >
                                <CheckCircle className="w-6 h-6" />
                                <span>Accept</span>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setResponseType("decline")}
                                className="h-auto py-4 flex flex-col items-center gap-2 border-red-500 text-red-700 hover:bg-red-500/10"
                            >
                                <XCircle className="w-6 h-6" />
                                <span>Decline</span>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setResponseType("counter")}
                                className="h-auto py-4 flex flex-col items-center gap-2 border-blue-500 text-blue-700 hover:bg-blue-500/10"
                            >
                                <DollarSign className="w-6 h-6" />
                                <span>Counter Offer</span>
                            </Button>
                        </div>
                    )}

                    {/* Accept Confirmation */}
                    {responseType === "accept" && (
                        <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                            <p className="text-sm text-green-700">
                                You're about to accept this scope item. This will add it to the project
                                {scopeItem.type === "feature" && " and create an amendment to the contract"}.
                            </p>
                        </div>
                    )}

                    {/* Decline Form */}
                    {responseType === "decline" && (
                        <div className="space-y-3">
                            <Label>Reason for Declining (Optional)</Label>
                            <Textarea
                                value={declineReason}
                                onChange={(e) => setDeclineReason(e.target.value)}
                                placeholder="Explain why this scope item cannot be included..."
                                rows={3}
                            />
                        </div>
                    )}

                    {/* Counter Offer Form */}
                    {responseType === "counter" && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label>Additional Charge</Label>
                                <div className="flex gap-2">
                                    <div className="flex items-center px-3 bg-muted rounded-l-lg border border-r-0">
                                        {currencySymbol}
                                    </div>
                                    <Input
                                        type="number"
                                        value={counterAmount}
                                        onChange={(e) => setCounterAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="rounded-l-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Reason for Additional Charge</Label>
                                <Textarea
                                    value={counterReason}
                                    onChange={(e) => setCounterReason(e.target.value)}
                                    placeholder="Explain why an additional charge is required..."
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    {responseType ? (
                        <>
                            <Button variant="outline" onClick={resetForm}>
                                Back
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={
                                    isSubmitting ||
                                    (responseType === "counter" && (!counterAmount || !counterReason))
                                }
                                className={
                                    responseType === "accept"
                                        ? "bg-green-600 hover:bg-green-700"
                                        : responseType === "decline"
                                            ? "bg-red-600 hover:bg-red-700"
                                            : "bg-blue-600 hover:bg-blue-700"
                                }
                            >
                                {isSubmitting
                                    ? "Submitting..."
                                    : responseType === "accept"
                                        ? "Confirm Accept"
                                        : responseType === "decline"
                                            ? "Confirm Decline"
                                            : "Send Counter Offer"}
                            </Button>
                        </>
                    ) : (
                        <Button variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
