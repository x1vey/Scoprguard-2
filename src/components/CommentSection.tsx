import { useState } from "react";
import { useComments } from "@/hooks/useComments";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, ThumbsUp } from "lucide-react";
import { format } from "date-fns";

interface CommentSectionProps {
  scopeItemId: string;
  currentUserEmail?: string;
}

export const CommentSection = ({ scopeItemId, currentUserEmail }: CommentSectionProps) => {
  const { comments, createComment, secondComment } = useComments(scopeItemId);
  const [newComment, setNewComment] = useState("");
  const [showComments, setShowComments] = useState(false);

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    createComment({ text: newComment, author: "user" });
    setNewComment("");
  };

  return (
    <div className="mt-4 space-y-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowComments(!showComments)}
        className="w-full"
      >
        <MessageSquare className="w-4 h-4 mr-2" />
        {showComments ? "Hide" : "Show"} Comments ({comments.length})
      </Button>

      {showComments && (
        <div className="space-y-3">
          {comments.map((comment) => (
            <Card key={comment.id} className="border-muted">
              <CardContent className="p-3">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">
                      {comment.author === "client" ? "Client" : "You"}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(comment.created_at), "MMM d, yyyy 'at' h:mm a")}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (currentUserEmail) {
                        secondComment({ commentId: comment.id, userEmail: currentUserEmail });
                      }
                    }}
                    className="h-6 px-2"
                  >
                    <ThumbsUp className={`w-3 h-3 mr-1 ${comment.seconded_by?.includes(currentUserEmail || "") ? "fill-primary" : ""}`} />
                    <span className="text-xs">{comment.seconded_by?.length || 0}</span>
                  </Button>
                </div>
                <p className="text-sm text-foreground">{comment.text}</p>
              </CardContent>
            </Card>
          ))}

          <div className="space-y-2">
            <Textarea
              placeholder="Add a note or comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[60px]"
            />
            <Button onClick={handleAddComment} size="sm" className="w-full">
              Add Comment
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
