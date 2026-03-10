import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, MessageSquare, Send, Check, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useScopeItems } from "@/hooks/useScopeItems";
import { useComments } from "@/hooks/useComments";
import { useToast } from "@/hooks/use-toast";
import { ClientProposalForm } from "@/components/ClientProposalForm";
import { ClientContractDialog } from "@/components/ClientContractDialog";
import { TermsWarningBanner } from "@/components/TermsWarningBanner";
import { ScopeRejectionDialog } from "@/components/ScopeRejectionDialog";
import { useProjectTerms } from "@/hooks/useProjectTerms";
import { useTermsDisputes } from "@/hooks/useTermsDisputes";
import { ClientOTPVerification } from "@/components/ClientOTPVerification";
import { design } from "@/design/system";

interface Project {
  id: string;
  title: string;
  client_email: string;
  client_name?: string;
  shareable_url: string;
}

const ClientView = () => {
  const { shareableUrl } = useParams();
  const { toast } = useToast();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  // Always require OTP verification for security - no bypass
  const [isVerified, setIsVerified] = useState(false);
  const { scopeItems, acceptScopeItem, rejectScopeItem } = useScopeItems(project?.id);
  const { terms, acceptTerms } = useProjectTerms(project?.id);
  const { createDispute } = useTermsDisputes(terms?.id);

  const [activeCommentItem, setActiveCommentItem] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [hasSeenContract, setHasSeenContract] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [scopeToReject, setScopeToReject] = useState<any | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      if (!shareableUrl) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .eq("shareable_url", shareableUrl)
          .is("deleted_at", null)
          .single();

        if (error) {
          console.error('Error fetching project:', error);
          console.error('Error details:', {
            code: error.code,
            message: error.message,
            details: error.details,
            hint: error.hint
          });

          // PGRST116 = no rows returned
          if (error.code === "PGRST116") {
            setProject(null);
          } else {
            // For other errors, show a more helpful message
            toast({
              title: "Error loading project",
              description: error.message || "Unable to access this project. Please check the link.",
              variant: "destructive",
            });
            setProject(null);
          }
        } else if (data) {
          setProject(data as Project);

          // Check if already verified in this session
          const verified = sessionStorage.getItem(`client_verified_${data.id}`);
          const storedEmail = sessionStorage.getItem(`client_email_${data.id}`);
          if (verified === 'true' && storedEmail === data.client_email) {
            setIsVerified(true);
          }
        } else {
          setProject(null);
        }
      } catch (err: any) {
        console.error('Unexpected error fetching project:', err);
        toast({
          title: "Error loading project",
          description: "An unexpected error occurred. Please try again.",
          variant: "destructive",
        });
        setProject(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [shareableUrl, toast]);

  // Auto-show contract dialog when terms exist and not yet accepted
  useEffect(() => {
    if (terms && !hasSeenContract && terms.status !== "accepted") {
      setContractDialogOpen(true);
      setHasSeenContract(true);
    }
  }, [terms, hasSeenContract]);

  const handleAcceptTerms = () => {
    if (terms) {
      acceptTerms({ termsId: terms.id, party: "client" });
      toast({ title: "Terms accepted! Thank you." });
    }
  };

  const handleDisputeTerms = (message: string, proposedChanges?: Record<string, any>) => {
    if (terms) {
      createDispute({
        terms_id: terms.id,
        raised_by: "client",
        dispute_reason: message,
        proposed_changes: proposedChanges,
      });
      toast({
        title: "Dispute submitted",
        description: "The project owner will be notified."
      });
    }
  };

  const handleSkipContract = () => {
    toast({
      title: "Terms not accepted",
      description: "You can review and accept the terms at any time.",
      variant: "destructive",
    });
  };

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      feature: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20",
      deliverable: "bg-green-500/10 text-green-700 hover:bg-green-500/20",
      revision: "bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20",
      milestone: "bg-purple-500/10 text-purple-700 hover:bg-purple-500/20",
    };
    return colors[type as keyof typeof colors] || colors.feature;
  };

  if (loading) {
    return (
      <div className={design.pageCenter()}>
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className={design.pageCenter()}>
        <Card className="max-w-md w-full mx-4" style={design.style.cardShadow}>
          <CardContent className="p-6 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold mb-2">Project Not Found</h2>
            <p className="text-muted-foreground">
              The project link you're trying to access doesn't exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show OTP verification if not verified
  if (!isVerified) {
    return (
      <ClientOTPVerification
        projectId={project.id}
        clientEmail={project.client_email}
        onVerified={() => setIsVerified(true)}
      />
    );
  }

  return (
    <div className={design.page()}>
      <header className={design.header("default", "static")}>
        <div className={design.container("default", "py-6")}>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-primary" />
            <span className={design.brandText("sm")}>{design.brandName}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{project.title}</h1>
          <p className="text-muted-foreground">Client: {project.client_name || project.client_email}</p>
        </div>
      </header>

      <div className={design.container("contentClient")}>
        {/* Terms Warning Banner */}
        <div className="mb-6">
          <TermsWarningBanner
            terms={terms}
            isOwner={false}
            onClick={() => setContractDialogOpen(true)}
          />
        </div>

        <Card className="mb-8 border-primary/20 bg-primary/5" style={design.style.cardShadow}>
          <CardContent className="p-6">
            <h2 className="font-semibold mb-2">Welcome! 👋</h2>
            <p className="text-sm text-muted-foreground">
              This document outlines the scope of work for your project. Please review each item carefully
              and feel free to ask questions using the comment feature. You can also approve scope items
              by clicking the approve button.
            </p>
          </CardContent>
        </Card>

        {/* Client Proposal Form */}
        <div className="mb-8">
          <ClientProposalForm projectId={project.id} />
        </div>

        <div className="space-y-4">
          {/* Filter scope items to only show those visible to client */}
          {(() => {
            const visibleItems = scopeItems.filter(item => item.visible_to_client !== false);
            return visibleItems.length === 0 ? (
              <Card className="text-center py-12" style={design.style.cardShadow}>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground">No scope items have been added yet.</p>
                </CardContent>
              </Card>
            ) : (
              visibleItems.map((item, index) => (
                <ScopeItemCard
                  key={item.id}
                  item={item}
                  index={index}
                  userEmail={project.client_email}
                  activeCommentItem={activeCommentItem}
                  commentText={commentText}
                  setActiveCommentItem={setActiveCommentItem}
                  setCommentText={setCommentText}
                  getTypeBadgeColor={getTypeBadgeColor}
                  acceptScopeItem={acceptScopeItem}
                  onReject={(item) => {
                    setScopeToReject(item);
                    setRejectDialogOpen(true);
                  }}
                />
              ))
            );
          })()}
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>
            Powered by{" "}
            <span className={design.brandText("lg", "text-sm font-semibold")}>{design.brandName}</span>
          </p>
        </div>
      </div>

      {/* Contract Dialog */}
      {terms && (
        <ClientContractDialog
          open={contractDialogOpen}
          onOpenChange={setContractDialogOpen}
          terms={terms}
          projectTitle={project.title}
          clientEmail={project.client_email}
          onAccept={handleAcceptTerms}
          onDispute={handleDisputeTerms}
          onCounterProposal={() => {}} // TODO: Implement counter proposal
          onSkip={handleSkipContract}
        />
      )}
      
      {/* Rejection Dialog */}
      {scopeToReject && (
        <ScopeRejectionDialog
          open={rejectDialogOpen}
          onOpenChange={setRejectDialogOpen}
          scopeContent={scopeToReject.content}
          onReject={(reason) => {
            if (scopeToReject) {
              rejectScopeItem({
                id: scopeToReject.id,
                rejectedBy: project.client_email,
                reason,
              });
              setScopeToReject(null);
            }
          }}
        />
      )}
    </div>
  );
};

interface ScopeItemCardProps {
  item: any;
  index: number;
  userEmail: string;
  activeCommentItem: string | null;
  commentText: string;
  setActiveCommentItem: (id: string | null) => void;
  setCommentText: (text: string) => void;
  getTypeBadgeColor: (type: string) => string;
  acceptScopeItem: (params: { id: string; clientEmail: string; sendEmail?: boolean }) => void;
  onReject: (item: any) => void;
}

const ScopeItemCard = ({
  item,
  index,
  userEmail,
  activeCommentItem,
  commentText,
  setActiveCommentItem,
  setCommentText,
  getTypeBadgeColor,
  acceptScopeItem,
  onReject,
}: ScopeItemCardProps) => {
  const { comments, createComment, secondComment } = useComments(item.id);

  // Safe checks for all fields
  const isCreator = item?.created_by_role === 'client' || item?.created_by === userEmail;
  const isLocked = item?.is_locked || false;
  const isOwnerAccepted = item?.owner_accepted || item?.opposite_party_accepted || false;
  const hasClientAccepted = item?.client_accepted || item?.accepted || false;
  const isRejected = item?.rejected_at !== null && item?.rejected_at !== undefined;

  const handleAccept = () => {
    acceptScopeItem({ id: item.id, clientEmail: userEmail, sendEmail: true });
  };

  const handleReject = () => {
    onReject(item);
  };

  const handleSubmitComment = () => {
    if (!commentText.trim()) return;
    createComment({ text: commentText, author: userEmail });
    setCommentText("");
    setActiveCommentItem(null);
  };

  const handleSecondComment = (commentId: string) => {
    secondComment({ commentId, userEmail });
  };

  return (
    <Card
      className={`hover:border-primary/30 transition-colors ${isLocked ? 'border-green-500/50 bg-green-500/5' : ''} ${isOwnerAccepted ? 'border-blue-500/50 bg-blue-500/5' : ''}`}
      style={design.style.cardShadow}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-3 mb-3">
          <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
          <div className="flex-1">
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
                  You Accepted
                </Badge>
              )}
              {isCreator && (
                <Badge className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20">
                  Created by you
                </Badge>
              )}
              {!isCreator && item.created_by_role !== 'client' && (
                <Badge className="bg-purple-500/10 text-purple-700 hover:bg-purple-500/20">
                  Created by Owner
                </Badge>
              )}
              {isRejected && (
                <Badge className="bg-red-500/10 text-red-700 hover:bg-red-500/20">
                  Rejected by {item.rejected_by === userEmail ? 'You' : 'Owner'}
                </Badge>
              )}
              {item.amendment_number && (
                <Badge className="bg-orange-500/10 text-orange-700">
                  Amendment {item.amendment_number}
                </Badge>
              )}
              {item.suggested_price_increase && (
                <Badge className="bg-green-500/10 text-green-700">
                  +${item.suggested_price_increase}
                </Badge>
              )}
            </div>
            <p className="text-foreground leading-relaxed">{item.content || <span className="text-muted-foreground italic">No content yet</span>}</p>
            {item.price_increase_reason && (
              <p className="text-sm text-muted-foreground mt-2 italic">
                Price reason: {item.price_increase_reason}
              </p>
            )}
            
            {/* Activity Timeline */}
            {item.created_at && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p>Created: {new Date(item.created_at).toLocaleString()}</p>
                {(item.client_accepted_at || item.accepted_at) && hasClientAccepted && (
                  <p className="text-green-600">✓ Client accepted: {new Date(item.client_accepted_at || item.accepted_at).toLocaleString()}</p>
                )}
                {(item.owner_accepted_at || item.opposite_party_accepted_at) && isOwnerAccepted && (
                  <p className="text-blue-600">✓ Owner accepted: {new Date(item.owner_accepted_at || item.opposite_party_accepted_at).toLocaleString()}</p>
                )}
                {item.locked_at && (
                  <p className="text-green-700 font-semibold">🔒 Locked: {new Date(item.locked_at).toLocaleString()}</p>
                )}
                {item.rejected_at && (
                  <p className="text-red-600">✗ Rejected: {new Date(item.rejected_at).toLocaleString()}</p>
                )}
              </div>
            )}
            
            {/* Show rejection reason - with proper attribution */}
            {isRejected && item.rejection_reason && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-sm font-semibold text-red-700 mb-1">
                  Rejected by {item.rejected_by === userEmail ? 'You' : 'Owner'}:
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
          {/* Accept/Reject buttons - only for owner-created scopes that client hasn't created */}
          {!isCreator && !isLocked && !isRejected && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleReject}
                disabled={hasClientAccepted}
                className="border-red-500 text-red-700 hover:bg-red-500/10"
                title="Reject this scope item"
              >
                <XCircle className="w-4 h-4 mr-1" />
                Reject
              </Button>
              <Button
                variant={hasClientAccepted ? "default" : "outline"}
                size="sm"
                onClick={handleAccept}
                disabled={hasClientAccepted}
                className={hasClientAccepted ? "bg-green-600 hover:bg-green-700" : "border-green-500 text-green-700 hover:bg-green-500/10"}
                title={hasClientAccepted ? "You've accepted this item" : "Accept to lock in (requires owner acceptance too)"}
              >
                <Check className="w-4 h-4 mr-1" />
                {hasClientAccepted ? "Accepted" : "Accept"}
              </Button>
            </div>
          )}
          {isLocked && (
            <div className="flex items-center gap-2 text-green-600">
              <Check className="w-5 h-5" />
              <span className="text-sm font-semibold">Approved & Locked</span>
            </div>
          )}
        </div>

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

        {activeCommentItem === item.id ? (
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
                <Button variant="outline" size="sm" onClick={() => setActiveCommentItem(null)}>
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
            onClick={() => setActiveCommentItem(item.id)}
            className="mt-4"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            Add Comment
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default ClientView;
