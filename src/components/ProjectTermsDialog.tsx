import { useState, useEffect } from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, DollarSign, Clock, RefreshCw } from "lucide-react";
import { useProjectTerms, useTermsPresets } from "@/hooks/useProjectTerms";
import { design } from "@/design/system";

const CURRENCIES = [
    { code: "USD", name: "US Dollar", symbol: "$" },
    { code: "EUR", name: "Euro", symbol: "€" },
    { code: "GBP", name: "British Pound", symbol: "£" },
    { code: "INR", name: "Indian Rupee", symbol: "₹" },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$" },
    { code: "AUD", name: "Australian Dollar", symbol: "A$" },
    { code: "JPY", name: "Japanese Yen", symbol: "¥" },
    { code: "CHF", name: "Swiss Franc", symbol: "CHF" },
];

interface ProjectTermsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
    projectTitle: string;
    clientName: string;
    userId?: string;
    onComplete?: () => void;
}

export function ProjectTermsDialog({
    open,
    onOpenChange,
    projectId,
    projectTitle,
    clientName,
    userId,
    onComplete,
}: ProjectTermsDialogProps) {
    const { createTerms, isCreating } = useProjectTerms(projectId);
    const { presets, createPreset } = useTermsPresets(userId);

    // Form state
    const [scopeDescription, setScopeDescription] = useState("");
    const [completionEvent, setCompletionEvent] = useState("");
    const [estimatedCost, setEstimatedCost] = useState("");
    const [costCertainty, setCostCertainty] = useState<
        "subject_to_minor_change" | "ball_park" | "fixed"
    >("subject_to_minor_change");
    const [currency, setCurrency] = useState("USD");
    const [freeRevisions, setFreeRevisions] = useState("2");
    const [customTerms, setCustomTerms] = useState("");
    const [selectedPreset, setSelectedPreset] = useState<string>("");
    const [saveAsPreset, setSaveAsPreset] = useState(false);
    const [presetName, setPresetName] = useState("");

    // Pre-fill template text
    useEffect(() => {
        if (open) {
            setScopeDescription(
                `The scope of work to be delivered for "${projectTitle}" includes all agreed-upon deliverables as outlined in the scope items below.`
            );
            setCompletionEvent(
                `Project completion will be marked when all scope items have been reviewed and approved by ${clientName}.`
            );
        }
    }, [open, projectTitle, clientName]);

    // Apply preset
    useEffect(() => {
        if (selectedPreset && selectedPreset !== "none") {
            const preset = presets.find((p) => p.id === selectedPreset);
            if (preset) {
                setCustomTerms(preset.terms_content);
            }
        }
    }, [selectedPreset, presets]);

    const handleSubmit = () => {
        if (!scopeDescription || !completionEvent || !estimatedCost) {
            return;
        }

        createTerms({
            project_id: projectId,
            scope_description: scopeDescription,
            completion_event: completionEvent,
            estimated_cost: parseFloat(estimatedCost),
            cost_certainty: costCertainty,
            currency,
            free_revisions: parseInt(freeRevisions),
            custom_terms: customTerms || undefined,
        });

        // Save as preset if requested
        if (saveAsPreset && presetName && customTerms) {
            createPreset({
                name: presetName,
                terms_content: customTerms,
            });
        }

        onOpenChange(false);
        onComplete?.();
    };

    const getCurrencySymbol = () => {
        return CURRENCIES.find((c) => c.code === currency)?.symbol || "$";
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        Terms of Project
                    </DialogTitle>
                    <DialogDescription>
                        Define the terms and conditions for this project. These will be shared with the client.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="max-h-[60vh] pr-4">
                    <div className="space-y-6 py-4">
                        {/* Scope Description */}
                        <div className="space-y-2">
                            <Label htmlFor="scope-description" className="text-base font-semibold">
                                Scope of Work
                            </Label>
                            <Textarea
                                id="scope-description"
                                value={scopeDescription}
                                onChange={(e) => setScopeDescription(e.target.value)}
                                placeholder="Describe the scope of work to be delivered..."
                                rows={3}
                                className="resize-none"
                            />
                        </div>

                        {/* Completion Event */}
                        <div className="space-y-2">
                            <Label htmlFor="completion-event" className="text-base font-semibold">
                                Completion/Checkpoint Event
                            </Label>
                            <Textarea
                                id="completion-event"
                                value={completionEvent}
                                onChange={(e) => setCompletionEvent(e.target.value)}
                                placeholder="Define what marks project completion..."
                                rows={2}
                                className="resize-none"
                            />
                        </div>

                        {/* Estimated Cost */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="estimated-cost" className="text-base font-semibold flex items-center gap-2">
                                    <DollarSign className="w-4 h-4" />
                                    Estimated Cost
                                </Label>
                                <div className="flex gap-2">
                                    <Select value={currency} onValueChange={setCurrency}>
                                        <SelectTrigger className="w-24">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CURRENCIES.map((c) => (
                                                <SelectItem key={c.code} value={c.code}>
                                                    {c.code}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Input
                                        id="estimated-cost"
                                        type="number"
                                        value={estimatedCost}
                                        onChange={(e) => setEstimatedCost(e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="free-revisions" className="text-base font-semibold flex items-center gap-2">
                                    <RefreshCw className="w-4 h-4" />
                                    Free Revisions
                                </Label>
                                <Select value={freeRevisions} onValueChange={setFreeRevisions}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                                            <SelectItem key={n} value={n.toString()}>
                                                {n} revision{n !== 1 ? "s" : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Cost Certainty */}
                        <div className="space-y-3">
                            <Label className="text-base font-semibold flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Cost Certainty
                            </Label>
                            <RadioGroup
                                value={costCertainty}
                                onValueChange={(v) => setCostCertainty(v as any)}
                                className="flex flex-col gap-2"
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="fixed" id="fixed" />
                                    <Label htmlFor="fixed" className="font-normal cursor-pointer">
                                        Fixed price - Not subject to change
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="subject_to_minor_change" id="minor" />
                                    <Label htmlFor="minor" className="font-normal cursor-pointer">
                                        Subject to minor change (±10%)
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="ball_park" id="ballpark" />
                                    <Label htmlFor="ballpark" className="font-normal cursor-pointer">
                                        Ball park estimate (may vary significantly)
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>

                        <hr className="my-4" />

                        {/* Preset Selector */}
                        {presets.length > 0 && (
                            <div className="space-y-2">
                                <Label htmlFor="preset" className="text-base font-semibold">
                                    Load Terms from Preset
                                </Label>
                                <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a preset..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None</SelectItem>
                                        {presets.map((preset) => (
                                            <SelectItem key={preset.id} value={preset.id}>
                                                {preset.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {/* Custom Terms */}
                        <div className="space-y-2">
                            <Label htmlFor="custom-terms" className="text-base font-semibold">
                                Additional Terms & Conditions
                            </Label>
                            <Textarea
                                id="custom-terms"
                                value={customTerms}
                                onChange={(e) => setCustomTerms(e.target.value)}
                                placeholder="Add any additional terms, payment schedules, cancellation policies, etc..."
                                rows={4}
                                className="resize-none"
                            />
                        </div>

                        {/* Save as Preset */}
                        {customTerms && (
                            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="save-preset"
                                        checked={saveAsPreset}
                                        onCheckedChange={(checked) => setSaveAsPreset(checked as boolean)}
                                    />
                                    <Label htmlFor="save-preset" className="cursor-pointer">
                                        Save these terms as a preset for future projects
                                    </Label>
                                </div>
                                {saveAsPreset && (
                                    <Input
                                        placeholder="Preset name..."
                                        value={presetName}
                                        onChange={(e) => setPresetName(e.target.value)}
                                        className="mt-2"
                                    />
                                )}
                            </div>
                        )}
                    </div>
                </ScrollArea>

                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Skip for Now
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!scopeDescription || !completionEvent || !estimatedCost || isCreating}
                        className={design.button.primaryGradient}
                    >
                        {isCreating ? "Creating..." : "Create Terms & Send to Client"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
