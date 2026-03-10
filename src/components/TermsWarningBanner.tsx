import { AlertTriangle, FileText, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ProjectTerms } from "@/hooks/useProjectTerms";

interface TermsWarningBannerProps {
    terms: ProjectTerms | null;
    isOwner?: boolean;
    onClick?: () => void;
}

export function TermsWarningBanner({
    terms,
    isOwner = false,
    onClick,
}: TermsWarningBannerProps) {
    if (!terms) {
        return (
            <div
                onClick={onClick}
                className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg border border-dashed cursor-pointer hover:bg-muted/70 transition-colors"
            >
                <FileText className="w-5 h-5 text-muted-foreground" />
                <div>
                    <p className="text-sm font-medium">No contract terms set</p>
                    <p className="text-xs text-muted-foreground">
                        {isOwner ? "Click to add project terms" : "Waiting for project owner"}
                    </p>
                </div>
            </div>
        );
    }

    if (terms.status === "accepted") {
        return (
            <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                    <p className="text-sm font-medium text-green-700">Terms Accepted</p>
                    <p className="text-xs text-muted-foreground">
                        Both parties have agreed to the project terms
                    </p>
                </div>
                <Badge variant="secondary" className="ml-auto bg-green-500/20 text-green-700">
                    Active Contract
                </Badge>
            </div>
        );
    }

    if (terms.status === "disputed") {
        return (
            <div
                onClick={onClick}
                className="flex items-center gap-2 p-3 bg-red-500/10 rounded-lg border border-red-500/30 cursor-pointer hover:bg-red-500/15 transition-colors"
            >
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <div className="flex-1">
                    <p className="text-sm font-medium text-red-700">Terms Disputed</p>
                    <p className="text-xs text-muted-foreground">
                        {isOwner
                            ? "Client has raised a dispute - click to review and respond"
                            : "You have raised a dispute - waiting for owner response"}
                    </p>
                </div>
                <Badge variant="destructive" className="ml-auto">
                    Disputed
                </Badge>
            </div>
        );
    }

    if (terms.status === "pending_client") {
        return (
            <div
                onClick={onClick}
                className="flex items-center gap-2 p-3 bg-orange-500/10 rounded-lg border border-orange-500/30 cursor-pointer hover:bg-orange-500/15 transition-colors"
            >
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <div>
                    <p className="text-sm font-medium text-orange-700">Terms Not Agreed</p>
                    <p className="text-xs text-muted-foreground">
                        {isOwner
                            ? "Waiting for client to accept or respond to terms"
                            : "Please review and accept the project terms to proceed"}
                    </p>
                </div>
                <Badge variant="outline" className="ml-auto border-orange-500 text-orange-700">
                    Pending
                </Badge>
            </div>
        );
    }

    if (terms.status === "amended") {
        return (
            <div
                onClick={onClick}
                className="flex items-center gap-2 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30 cursor-pointer hover:bg-blue-500/15 transition-colors"
            >
                <FileText className="w-5 h-5 text-blue-600" />
                <div>
                    <p className="text-sm font-medium text-blue-700">Terms Amended</p>
                    <p className="text-xs text-muted-foreground">
                        Contract has been modified with amendments
                    </p>
                </div>
                <Badge variant="secondary" className="ml-auto bg-blue-500/20 text-blue-700">
                    Amended
                </Badge>
            </div>
        );
    }

    return null;
}
