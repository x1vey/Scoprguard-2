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
import { Switch } from "@/components/ui/switch";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DollarSign, Plus } from "lucide-react";
import { design } from "@/design/system";

interface AddScopeItemDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currency: string;
    onAdd: (data: {
        type: "feature" | "deliverable" | "revision" | "milestone";
        content: string;
        suggestedPriceIncrease?: number;
        priceIncreaseReason?: string;
    }) => void;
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

export function AddScopeItemDialog({
    open,
    onOpenChange,
    currency,
    onAdd,
}: AddScopeItemDialogProps) {
    const [type, setType] = useState<"feature" | "deliverable" | "revision" | "milestone">("feature");
    const [content, setContent] = useState("");
    const [includePriceIncrease, setIncludePriceIncrease] = useState(false);
    const [priceIncrease, setPriceIncrease] = useState("");
    const [priceReason, setPriceReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currencySymbol = CURRENCY_SYMBOLS[currency] || "$";

    const resetForm = () => {
        setType("feature");
        setContent("");
        setIncludePriceIncrease(false);
        setPriceIncrease("");
        setPriceReason("");
    };

    const handleSubmit = async () => {
        if (!content.trim()) return;
        setIsSubmitting(true);

        try {
            await onAdd({
                type,
                content: content.trim(),
                suggestedPriceIncrease: includePriceIncrease ? parseFloat(priceIncrease) : undefined,
                priceIncreaseReason: includePriceIncrease ? priceReason : undefined,
            });
            resetForm();
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => {
            if (!isOpen) resetForm();
            onOpenChange(isOpen);
        }}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Add Scope Item
                    </DialogTitle>
                    <DialogDescription>
                        Add a new scope item to the project. Optionally include a price adjustment.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Type Selection */}
                    <div className="space-y-2">
                        <Label>Type</Label>
                        <Select value={type} onValueChange={(v) => setType(v as any)}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="feature">Feature</SelectItem>
                                <SelectItem value="deliverable">Deliverable</SelectItem>
                                <SelectItem value="revision">Revision</SelectItem>
                                <SelectItem value="milestone">Milestone</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Describe the scope item..."
                            rows={4}
                        />
                    </div>

                    <hr className="my-2" />

                    {/* Price Increase Toggle */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Label htmlFor="price-toggle" className="cursor-pointer">
                                Add with Price Increase
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                Suggest an additional charge for this scope item
                            </p>
                        </div>
                        <Switch
                            id="price-toggle"
                            checked={includePriceIncrease}
                            onCheckedChange={setIncludePriceIncrease}
                        />
                    </div>

                    {/* Price Increase Form */}
                    {includePriceIncrease && (
                        <div className="space-y-4 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    <DollarSign className="w-4 h-4" />
                                    Additional Amount
                                </Label>
                                <div className="flex gap-2">
                                    <div className="flex items-center px-3 bg-muted rounded-l-lg border border-r-0">
                                        {currencySymbol}
                                    </div>
                                    <Input
                                        type="number"
                                        value={priceIncrease}
                                        onChange={(e) => setPriceIncrease(e.target.value)}
                                        placeholder="0.00"
                                        className="rounded-l-none"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Reason for Price Increase</Label>
                                <Textarea
                                    value={priceReason}
                                    onChange={(e) => setPriceReason(e.target.value)}
                                    placeholder="Explain why this scope item requires additional budget..."
                                    rows={2}
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={
                            !content.trim() ||
                            isSubmitting ||
                            (includePriceIncrease && (!priceIncrease || !priceReason))
                        }
                        className={design.button.primaryGradient}
                    >
                        {isSubmitting ? "Adding..." : "Add Scope Item"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
