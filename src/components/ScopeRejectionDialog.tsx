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
import { XCircle } from "lucide-react";

interface ScopeRejectionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    scopeContent: string;
    onReject: (reason: string) => void;
}

export function ScopeRejectionDialog({
    open,
    onOpenChange,
    scopeContent,
    onReject,
}: ScopeRejectionDialogProps) {
    const [reason, setReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!reason.trim()) return;
        
        setIsSubmitting(true);
        try {
            await onReject(reason.trim());
            setReason("");
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <XCircle className="w-5 h-5" />
                        Reject Scope Item
                    </DialogTitle>
                    <DialogDescription>
                        Please provide a reason for rejecting this scope item
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Show scope content */}
                    <div className="space-y-2">
                        <Label>Scope Item</Label>
                        <div className="p-3 bg-muted/50 rounded-lg text-sm">
                            {scopeContent}
                        </div>
                    </div>

                    {/* Rejection reason */}
                    <div className="space-y-2">
                        <Label>Reason for Rejection *</Label>
                        <Textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Explain why you're rejecting this scope item..."
                            rows={4}
                            className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                            This reason will be visible to the other party
                        </p>
                    </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!reason.trim() || isSubmitting}
                        variant="destructive"
                    >
                        {isSubmitting ? "Rejecting..." : "Reject Scope Item"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
