import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Lock, Clock, AlertCircle } from "lucide-react";

interface ScopeItemAcceptanceStatusProps {
  item: {
    accepted?: boolean;
    opposite_party_accepted?: boolean;
    is_locked?: boolean;
    created_by?: string | null;
    created_by_role?: string;
  };
  userRole: "client" | "owner";
  userEmail: string;
  onAccept?: () => void;
  showAcceptButton?: boolean;
}

export function ScopeItemAcceptanceStatus({
  item,
  userRole,
  userEmail,
  onAccept,
  showAcceptButton = true,
}: ScopeItemAcceptanceStatusProps) {
  const isLocked = item.is_locked || false;
  const clientAccepted = item.accepted || false;
  const ownerAccepted = item.opposite_party_accepted || false;
  const isCreator = item.created_by === userEmail;

  // Determine current user's acceptance status
  const currentUserAccepted = userRole === "client" ? clientAccepted : ownerAccepted;
  const otherPartyAccepted = userRole === "client" ? ownerAccepted : clientAccepted;

  if (isLocked) {
    return (
      <div className="flex items-center gap-2">
        <Badge className="bg-green-600/10 text-green-800 border-green-600/20">
          <Lock className="w-3 h-3 mr-1" />
          Locked & Finalized
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Current user's status */}
      {currentUserAccepted && (
        <Badge className="bg-purple-500/10 text-purple-700 border-purple-500/20">
          <Check className="w-3 h-3 mr-1" />
          You Accepted
        </Badge>
      )}

      {/* Other party's status */}
      {otherPartyAccepted && (
        <Badge className="bg-blue-500/10 text-blue-700 border-blue-500/20">
          <Check className="w-3 h-3 mr-1" />
          {userRole === "client" ? "Owner" : "Client"} Accepted
        </Badge>
      )}

      {/* Waiting status */}
      {currentUserAccepted && !otherPartyAccepted && (
        <Badge variant="outline" className="border-orange-500/50 text-orange-700">
          <Clock className="w-3 h-3 mr-1" />
          Waiting for {userRole === "client" ? "Owner" : "Client"}
        </Badge>
      )}

      {/* Creator badge */}
      {isCreator && !isLocked && (
        <Badge variant="outline" className="border-blue-500/50 text-blue-700">
          Created by you
        </Badge>
      )}

      {/* Accept button */}
      {showAcceptButton && !currentUserAccepted && !isCreator && !isLocked && onAccept && (
        <Button
          variant="outline"
          size="sm"
          onClick={onAccept}
          className="border-green-500 text-green-700 hover:bg-green-500/10"
          title={otherPartyAccepted 
            ? "Accept to lock this scope item (other party has already accepted)" 
            : "Accept this scope item (will lock when both parties accept)"}
        >
          <Check className="w-4 h-4 mr-1" />
          Accept {otherPartyAccepted && "& Lock"}
        </Button>
      )}

      {/* Info about locking */}
      {!isLocked && (currentUserAccepted || otherPartyAccepted) && (
        <span className="text-xs text-muted-foreground flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {currentUserAccepted && otherPartyAccepted 
            ? "Both accepted - will lock on next update"
            : "Locks when both parties accept"}
        </span>
      )}
    </div>
  );
}
