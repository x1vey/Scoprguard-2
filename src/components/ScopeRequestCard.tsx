import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X } from "lucide-react";
import { ScopeItem } from "@/hooks/useScopeItems";
import { design } from "@/design/system";

interface ScopeRequestCardProps {
  item: ScopeItem;
  index: number;
  onAccept: (itemId: string) => void;
  onReject: (itemId: string) => void;
}

export function ScopeRequestCard({ item, index, onAccept, onReject }: ScopeRequestCardProps) {
  const getTypeBadgeColor = (type: string) => {
    const colors = {
      feature: "bg-blue-500/10 text-blue-700",
      deliverable: "bg-green-500/10 text-green-700",
      revision: "bg-yellow-500/10 text-yellow-700",
      milestone: "bg-purple-500/10 text-purple-700",
    };
    return colors[type as keyof typeof colors] || colors.feature;
  };

  const getStatusBadge = () => {
    if (item.worker_status === "accepted") {
      return <Badge className="bg-green-500/10 text-green-700">Accepted</Badge>;
    }
    if (item.worker_status === "rejected") {
      return <Badge variant="destructive">Rejected</Badge>;
    }
    return <Badge variant="secondary">Pending</Badge>;
  };

  return (
    <Card className="border-primary/20" style={design.style.cardShadow}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={getTypeBadgeColor(item.type)}>
                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
              </Badge>
              {getStatusBadge()}
            </div>
            <p className="text-sm">{item.content}</p>
            {item.worker_status === "pending" && (
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-500 text-green-700 hover:bg-green-500/10"
                  onClick={() => onAccept(item.id)}
                >
                  <Check className="w-4 h-4 mr-1" />
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-500 text-red-700 hover:bg-red-500/10"
                  onClick={() => onReject(item.id)}
                >
                  <X className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
