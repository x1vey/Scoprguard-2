import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Check, XCircle, CheckCircle } from "lucide-react";
import { useComments } from "@/hooks/useComments";
import { design } from "@/design/system";

interface ScopeItemCardProps {
  item: any;
  index: number;
  userEmail: string;
  userRole: "owner" | "client";
  onAccept: (itemId: string) => void;
  onReject: (item: any) => void;
}

export function ScopeItemCard({
  item,
  index,
  userEmail,
  userRole,
  onAccept,
  onReject,
}: ScopeItemCardProps) {
  const { comments, createComment, secondComment } = useComments(item.id);
  const [activeComment, setActiveComment] = useState(false);
  const [commentText, setCommentText] = useState("");

  // Safe checks for all fields - SAME LOGIC AS CLIENTVIEW
  // For client: isCreator when created_by_role === 'client'
  // For owner: isCreator when created_by_role !== 'client'
  const isCreator = userRole === 'client'
    ? (item?.created_by_role === 'client' || item?.created_by === userEmail)
    : (item?.created_by_role !== 'client');

  const isLocked = item?.is_locked || false;

  // Acceptance states - same names as ClientView
  const isOwnerAccepted = item?.owner_accepted || item?.opposite_party_accepted || false;
  const hasClientAccepted = item?.client_accepted || item?.accepted || false;
  const isRejected = item?.rejected_at !== null && item?.rejected_at !== undefined;

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      feature: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20",
      deliverable: "bg-green-500/10 text-green-700 hover:bg-green-500/20",
      revision: "bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20",
      milestone: "bg-purple-500/10 text-purple-700 hover:bg-purple-500/20",
    };
    return colors[type as keyof typeof colors] || colors.feature;
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    createComment({ text: commentText, author: userEmail });
    setCommentText("");
    setActiveComment(false);
  };

  const handleSecondComment = (commentId: string) => {
    secondComment({ commentId, userEmail });
  };

  return (
    <Card
      className={`hover:border-primary/30 transition-colors ${isLocked ? 'border-green-500/50 bg-green-500/5' : ''
        } ${isOwnerAccepted ? 'border-blue-500/50 bg-blue-500/5' : ''}`}
      style={design.style.cardShadow}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-3 mb-3">
          <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
          <div className="flex-1">
            {/* Badges - MATCHING CLIENTVIEW EXACTLY */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge className={getTypeBadgeColor(item?.type || 'feature')}>
                {((item?.type || 'feature').charAt(0).toUpperCase() + (item?.type || 'feature').slice(1))}
              </Badge>

              {isLocked && (
                <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20">
                  <Check className="w-3 h-3 mr-1" />
                  Locked
                </Badge>
              )}

              {isOwnerAccepted && !isLocked && (
                <Badge className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20">
                  Owner Accepted
                </Badge>
              )}

              {hasClientAccepted && !isLocked && (
                <Badge className="bg-purple-500/10 text-purple-700 hover:bg-purple-500/20">
                  {userRole === 'client' ? 'You Accepted' : 'Client Accepted'}
                </Badge>
              )}

              {isCreator && (
                <Badge className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20">
                  Created by you
                </Badge>
              )}

              {!isCreator && item?.created_by_role !== 'client' && userRole === 'client' && (
                <Badge className="bg-purple-500/10 text-purple-700 hover:bg-purple-500/20">
                  Created by Owner
                </Badge>
              )}

              {!isCreator && item?.created_by_role === 'client' && userRole === 'owner' && (
                <Badge className="bg-purple-500/10 text-purple-700 hover:bg-purple-500/20">
                  Created by Client
                </Badge>
              )}

              {isRejected && (
                <Badge className="bg-red-500/10 text-red-700 hover:bg-red-500/20">
                  Rejected by {item.rejected_by === userEmail ? 'You' : (userRole === 'client' ? 'Owner' : 'Client')}
                </Badge>
              )}

              {item?.amendment_number && (
                <Badge className="bg-orange-500/10 text-orange-700">
                  Amendment {item.amendment_number}
                </Badge>
              )}

              {item?.suggested_price_increase && (
                <Badge className="bg-green-500/10 text-green-700">
                  +${item.suggested_price_increase}
                </Badge>
              )}
            </div>

            {/* Content */}
            <p className="text-foreground leading-relaxed">
              {item?.content || <span className="text-muted-foreground italic">No content yet</span>}
            </p>

            {item?.price_increase_reason && (
              <p className="text-sm text-muted-foreground mt-2 italic">
                Price reason: {item.price_increase_reason}
              </p>
            )}

            {/* Activity Timeline - MATCHING CLIENTVIEW EXACTLY */}
            {item?.created_at && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Created: {new Date(item.created_at).toLocaleString()}</p>
                {(item.client_accepted_at || item.accepted_at) && hasClientAccepted && (
                  <p className="text-green-600">
                    ✓ Client accepted: {new Date(item.client_accepted_at || item.accepted_at).toLocaleString()}
                  </p>
                )}
                {(item.owner_accepted_at || item.opposite_party_accepted_at) && isOwnerAccepted && (
                  <p className="text-blue-600">
                    ✓ Owner accepted: {new Date(item.owner_accepted_at || item.opposite_party_accepted_at).toLocaleString()}
                  </p>
                )}
                {item.locked_at && (
                  <p className="text-green-700 font-semibold">
                    🔒 Locked: {new Date(item.locked_at).toLocaleString()}
                  </p>
                )}
                {item.rejected_at && (
                  <p className="text-red-600">
                    ✗ Rejected: {new Date(item.rejected_at).toLocaleString()}
                  </p>
                )}
              </div>
            )}

            {/* Rejection Reason - MATCHING CLIENTVIEW EXACTLY */}
            {isRejected && item?.rejection_reason && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm font-semibold text-red-700 mb-1">
                  Rejected by {item.rejected_by === userEmail ? 'You' : (userRole === 'client' ? 'Owner' : 'Client')}:
                </p>
                <p className="text-sm text-red-600">{item.rejection_reason}</p>
                {item.rejected_by !== userEmail && (
                  <p className="text-xs text-muted-foreground mt-2">
                    You can edit this scope and resubmit, or create a new one.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Accept/Reject Buttons - Only show for scopes NOT created by current user */}
          {!isCreator && !isLocked && !isRejected && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onReject(item)}
                disabled={userRole === 'client' ? hasClientAccepted : isOwnerAccepted}
                className="border-red-500 text-red-700 hover:bg-red-500/10"
                title="Reject this scope item"
              >
                <XCircle className="w-4 h-4 mr-1" />
                Reject
              </Button>
              <Button
                variant={(userRole === 'client' ? hasClientAccepted : isOwnerAccepted) ? "default" : "outline"}
                size="sm"
                onClick={() => onAccept(item.id)}
                disabled={userRole === 'client' ? hasClientAccepted : isOwnerAccepted}
                className={(userRole === 'client' ? hasClientAccepted : isOwnerAccepted) ? "bg-green-600 hover:bg-green-700" : "border-green-500 text-green-700 hover:bg-green-500/10"}
                title={(userRole === 'client' ? hasClientAccepted : isOwnerAccepted) ? "You've accepted this item" : "Accept to lock in (requires both parties)"}
              >
                <Check className="w-4 h-4 mr-1" />
                {(userRole === 'client' ? hasClientAccepted : isOwnerAccepted) ? "Accepted" : "Accept"}
              </Button>
            </div>
          )}

          {isLocked && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-semibold">Approved & Locked</span>
            </div>
          )}
        </div>

        {/* Comments Section */}
        {comments.length > 0 && (
          <div className="mt-4 pt-4 border-t space-y-3">
            <h4 className="text-sm font-semibold text-muted-foreground">Comments ({comments.length})</h4>
            {comments.map((comment) => {
              const secondCount = comment.seconded_by?.length || 0;
              const hasSeconded = comment.seconded_by?.includes(userEmail);

              return (
                <div key={comment.id} className="bg-muted/50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{comment.author}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.created_at).toLocaleString()}
                      </span>
                      <Button
                        variant={hasSeconded ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleSecondComment(comment.id)}
                        className="h-7 px-2"
                        title={hasSeconded ? "Remove second" : "Second this comment"}
                      >
                        <Check className="w-3 h-3 mr-1" />
                        {secondCount > 0 && <span className="text-xs">{secondCount}</span>}
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm">{comment.text}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Add Comment */}
        {activeComment ? (
          <div className="mt-4 space-y-2">
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Ask a question or leave a comment..."
              className="min-h-[100px]"
              maxLength={500}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{commentText.length}/500</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setActiveComment(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleSubmitComment}
                  className={design.button.primaryGradient}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Send
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveComment(true)}
            className="mt-4"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Add Comment
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
