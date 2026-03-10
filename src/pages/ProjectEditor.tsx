import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowLeft, Plus, Trash2, Copy, ExternalLink, CheckCircle, Tag, Eye, EyeOff, Send, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CommentSection } from "@/components/CommentSection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useProjects } from "@/hooks/useProjects";
import { useScopeItems, ScopeItem } from "@/hooks/useScopeItems";
import { useCustomTypes } from "@/hooks/useCustomTypes";
import { useAssignments } from "@/hooks/useAssignments";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useProjectTerms } from "@/hooks/useProjectTerms";
import { useTermsDisputes, useScopeAmendments } from "@/hooks/useTermsDisputes";
import { DelegationDialog } from "@/components/DelegationDialog";
import { AssignmentTabs } from "@/components/AssignmentTabs";
import { ScopeRequestCard } from "@/components/ScopeRequestCard";
import { TermsWarningBanner } from "@/components/TermsWarningBanner";
import { ProjectTermsDialog } from "@/components/ProjectTermsDialog";
import { OwnerTermsDialog } from "@/components/OwnerTermsDialog";
import { ScopeItemResponseDialog } from "@/components/ScopeItemResponseDialog";
import { AddScopeItemDialog } from "@/components/AddScopeItemDialog";
import { ScopeRejectionDialog } from "@/components/ScopeRejectionDialog";
import { ScopeItemCard } from "@/components/ScopeItemCard";
import { supabase } from "@/integrations/supabase/client";
import { useContracts } from "@/hooks/useContracts";
import { ContractReviewDialog } from "@/components/ContractReviewDialog";
import { TEST_MODE, TEST_USER } from "@/hooks/useMockUser";
import { design } from "@/design/system";

const ProjectEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  // Use mock user in test mode, otherwise use auth user
  const user = TEST_MODE ? { id: TEST_USER.id, email: TEST_USER.primaryEmailAddress.emailAddress } : authUser;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { projects, completeProject } = useProjects(user?.id);
  const { scopeItems, createScopeItem, updateScopeItem, deleteScopeItem, acceptAsOppositeParty, rejectScopeItem } = useScopeItems(id);
  const { customTypes, createCustomType, deleteCustomType } = useCustomTypes(id);
  const { assignments, createAssignment, deleteAssignment } = useAssignments(id);

  const project = projects.find(p => p.id === id);
  const { contract, version, decisions } = useContracts(id);

  // Terms-related hooks
  const { terms, createTerms } = useProjectTerms(id);
  const { disputes, unresolvedDisputes, createDispute, resolveDispute } = useTermsDisputes(terms?.id);
  const { amendments, createAmendment } = useScopeAmendments(terms?.id);

  const [ownerReviewOpen, setOwnerReviewOpen] = useState(false);
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);
  const [selectedClientScopeItem, setSelectedClientScopeItem] = useState<ScopeItem | null>(null);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [addScopeDialogOpen, setAddScopeDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [scopeToReject, setScopeToReject] = useState<ScopeItem | null>(null);

  const [projectTitle, setProjectTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [category, setCategory] = useState("");
  const [localScopeItems, setLocalScopeItems] = useState<Array<{
    id: string;
    type: string;
    content: string;
    accepted?: boolean;
    custom_type_id?: string | null;
    created_by_role?: string;
    visible_to_client?: boolean;
    proposed_by?: string | null;
    assignment_id?: string | null;
    worker_status?: "pending" | "accepted" | "rejected";
  }>>([]);

  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");

  // Assignment state
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [newAssignmentName, setNewAssignmentName] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState<string | null>(null);

  // Worker subproject state
  const [availableAssignmentTypes, setAvailableAssignmentTypes] = useState<Array<{ id: string; name: string; subproject_id: string }>>([]);
  const [scopeRequests, setScopeRequests] = useState<Array<ScopeItem & { original_project_id: string }>>([]);

  useEffect(() => {
    if (project) {
      setProjectTitle(project.title);
      setClientName(project.client_name || "");
      setClientEmail(project.client_email);
      setCategory(project.category || "");
    }
  }, [project?.id, project?.title, project?.client_name, project?.client_email, project?.category]);

  useEffect(() => {
    if (!contract || !version || !user?.id) return;
    const ownerDecision = decisions.find(d => d.party === 'owner');
    if (contract.status !== 'active' && !ownerDecision) {
      setOwnerReviewOpen(true);
    }
  }, [contract, version, decisions, user?.id]);

  const [projectData, setProjectData] = useState<any>(null);

  // Fetch project directly from database
  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        console.error('Error fetching project:', error);
        return;
      }

      if (data) {
        // Ensure project has shareable_url
        if (!data.shareable_url) {
          const newShareableUrl = `share-${Date.now()}-${Math.random().toString(36).substring(7)}`;
          const { error: updateError } = await supabase
            .from('projects')
            .update({ shareable_url: newShareableUrl })
            .eq('id', id);

          if (updateError) {
            console.error('Failed to generate shareable URL:', updateError);
            toast({
              title: "Failed to generate shareable URL",
              description: updateError.message,
              variant: "destructive"
            });
          } else {
            // Update data with new shareable_url
            data.shareable_url = newShareableUrl;
            // Invalidate projects query to refresh the list
            queryClient.invalidateQueries({ queryKey: ["projects", user?.id] });
            toast({
              title: "Shareable URL generated",
              description: "The shareable URL has been created successfully."
            });
          }
        }

        setProjectData(data);
        setProjectTitle(data.title);
        setClientName(data.client_name || "");
        setClientEmail(data.client_email);
        setCategory(data.category || "");
      }
    };
    fetchProject();
  }, [id, queryClient, user?.id, toast]);

  useEffect(() => {
    if (scopeItems && scopeItems.length > 0) {
      console.log('🔄 Syncing scope items to local state:', scopeItems.length, 'items');
      console.log('📊 Scope items breakdown:', {
        total: scopeItems.length,
        clientCreated: scopeItems.filter(i => i.created_by_role === 'client').length,
        ownerCreated: scopeItems.filter(i => i.created_by_role !== 'client').length,
      });
      setLocalScopeItems(scopeItems.map(item => ({
        id: item.id,
        type: item.type,
        content: item.content,
        accepted: item.accepted,
        custom_type_id: item.custom_type_id,
        created_by_role: item.created_by_role,
        visible_to_client: item.visible_to_client,
        proposed_by: item.proposed_by,
        assignment_id: item.assignment_id,
        worker_status: item.worker_status,
      })));
    }
  }, [id, scopeItems]); // Also sync when scopeItems updates

  // Fetch available assignment types from client subprojects
  useEffect(() => {
    const fetchAssignmentTypes = async () => {
      if (project?.project_type === "worker_subproject" && project?.parent_project_id) {
        const clientSubprojects = projects.filter(
          p => p.parent_project_id === project.parent_project_id && p.project_type === "client_subproject"
        );

        const assignmentPromises = clientSubprojects.map(async (subproject) => {
          const { data } = await supabase
            .from("assignments")
            .select("*")
            .eq("subproject_id", subproject.id);
          return (data || []).map(a => ({ ...a, subproject_id: subproject.id }));
        });

        const allAssignments = (await Promise.all(assignmentPromises)).flat();
        setAvailableAssignmentTypes(allAssignments);
      }
    };

    fetchAssignmentTypes();
  }, [project?.id, project?.project_type, project?.parent_project_id, projects.length]);

  // Fetch scope requests for worker subprojects
  useEffect(() => {
    const fetchScopeRequests = async () => {
      if (project?.project_type === "worker_subproject" && project?.assignment_type_id && project?.parent_project_id) {
        const clientSubprojects = projects.filter(
          p => p.parent_project_id === project.parent_project_id && p.project_type === "client_subproject"
        );

        const scopePromises = clientSubprojects.map(async (subproject) => {
          const { data } = await supabase
            .from("scope_items")
            .select("*")
            .eq("project_id", subproject.id)
            .eq("assignment_id", project.assignment_type_id)
            .is("deleted_at", null)
            .is("worker_status", null);
          return (data || []).map(item => ({ ...item, original_project_id: subproject.id }));
        });

        const allScopes = (await Promise.all(scopePromises)).flat();
        setScopeRequests(allScopes);
      } else {
        setScopeRequests([]);
      }
    };

    if (project?.project_type === "worker_subproject" && project?.assignment_type_id) {
      fetchScopeRequests();
    } else {
      setScopeRequests([]);
    }
  }, [project?.id, project?.project_type, project?.assignment_type_id, project?.parent_project_id, projects.length]);

  const handleAddCustomType = () => {
    if (!newTypeName.trim() || !id) return;
    createCustomType({ projectId: id, name: newTypeName });
    setNewTypeName("");
    setTypeDialogOpen(false);
  };

  const handleAddAssignment = () => {
    if (!newAssignmentName.trim() || !id || !user?.id) return;
    createAssignment({ subprojectId: id, name: newAssignmentName, createdBy: user.id });
    setNewAssignmentName("");
    setAssignmentDialogOpen(false);
  };

  const handleAddScopeItem = (data: {
    type: "feature" | "deliverable" | "revision" | "milestone";
    content: string;
    suggestedPriceIncrease?: number;
    priceIncreaseReason?: string;
  }) => {
    createScopeItem({
      type: data.type,
      content: data.content,
      assignment_id: selectedAssignment || undefined,
      created_by: user?.email || user?.id || null,
    });
  };

  const handleUpdateScopeItem = (itemId: string, field: string, value: any) => {
    setLocalScopeItems(prev => prev.map(item => item.id === itemId ? { ...item, [field]: value } : item));
  };

  const handleSave = async () => {
    if (!project || !id) return;

    try {
      // Update project details
      await supabase
        .from("projects")
        .update({
          title: projectTitle,
          client_name: clientName,
          category: category
        })
        .eq("id", id);

      // Update scope items
      for (const item of localScopeItems) {
        updateScopeItem({
          id: item.id,
          type: item.type as "deliverable" | "feature" | "milestone" | "revision",
          content: item.content,
          visible_to_client: item.visible_to_client,
          assignment_id: item.assignment_id,
        });
      }

      toast({ title: "Project saved successfully!" });
    } catch (error) {
      toast({ title: "Failed to save project", variant: "destructive" });
    }
  };

  const handleCopyLink = () => {
    const currentProject = projectData || project;
    if (!currentProject?.shareable_url) {
      toast({
        title: "Shareable URL not available",
        description: "Generating shareable URL... Please wait a moment and try again.",
        variant: "destructive"
      });
      return;
    }
    const shareableUrl = `${window.location.origin}/client/${currentProject.shareable_url}`;
    navigator.clipboard.writeText(shareableUrl);
    toast({ title: "Link copied to clipboard!" });
  };

  // Handle worker scope requests
  const handleAcceptScope = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("scope_items")
        .update({
          worker_status: "accepted",
          accepted: true,
          accepted_at: new Date().toISOString(),
          accepted_by: user?.email || user?.id || null,
        })
        .eq("id", itemId);

      if (error) throw error;

      // Create a copy in the worker subproject
      const request = scopeRequests.find(r => r.id === itemId);
      if (request && id) {
        await supabase
          .from("scope_items")
          .insert({
            project_id: id,
            content: request.content,
            type: request.type,
            assignment_id: request.assignment_id,
            worker_status: "accepted",
            accepted: true,
            accepted_at: new Date().toISOString(),
            accepted_by: user?.email || user?.id || null,
            created_by_role: "worker",
          });
      }

      // Refresh scope requests and invalidate queries
      setScopeRequests(prev => prev.filter(r => r.id !== itemId));

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["scope-items", id] });
      queryClient.invalidateQueries({ queryKey: ["projects", user?.id] });

      toast({ title: "Scope accepted and locked!" });
    } catch (error: any) {
      toast({ title: "Failed to accept scope", description: error.message, variant: "destructive" });
    }
  };

  const handleRejectScope = async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("scope_items")
        .update({
          worker_status: "rejected",
          worker_rejected_at: new Date().toISOString(),
        })
        .eq("id", itemId);

      if (error) throw error;

      // Refresh scope requests - remove from pending list
      setScopeRequests(prev => prev.filter(r => r.id !== itemId));

      toast({ title: "Scope rejected." });
    } catch (error: any) {
      toast({ title: "Failed to reject scope", description: error.message, variant: "destructive" });
    }
  };

  // Use projectData if available (has latest shareable_url), otherwise fall back to project
  const currentProject = projectData || project;
  const shareableUrl = currentProject?.shareable_url
    ? `${window.location.origin}/client/${currentProject.shareable_url}`
    : "Generating shareable URL...";

  // Filter scope items by selected assignment (for client subprojects)
  // Use scopeItems from hook (full data) instead of localScopeItems (limited fields)
  const filteredScopeItems = project?.project_type === "client_subproject"
    ? (selectedAssignment
      ? scopeItems.filter(item => item.assignment_id === selectedAssignment)
      : scopeItems.filter(item => !item.assignment_id))
    : project?.project_type === "worker_subproject"
      ? scopeItems.filter(item => item.worker_status === "accepted" || !item.worker_status)
      : scopeItems; // Normal projects: show ALL scope items

  console.log('🎯 Filtered scope items for display:', {
    projectType: project?.project_type,
    totalScopeItems: scopeItems.length,
    filtered: filteredScopeItems.length,
    clientCreated: filteredScopeItems.filter(i => i.created_by_role === 'client').length,
    ownerCreated: filteredScopeItems.filter(i => i.created_by_role !== 'client').length,
  });

  // Helper to check if current user (owner) created a scope item
  const isCreatedByCurrentUser = (item: any) => {
    // Owner created it if:
    // 1. created_by_role is 'freelancer' OR
    // 2. created_by matches current user email/id OR
    // 3. created_by_role is NOT 'client' (default is owner)
    // BUT we need to be careful - if created_by_role is explicitly 'client', then client created it
    if (item.created_by_role === 'client') {
      return false; // Client created it, not owner
    }
    // Otherwise, owner created it (freelancer role, or no role set, or matches user)
    return true;
  };

  // Calculate scope counts by assignment (for client subprojects)
  const scopeCounts = {
    general: localScopeItems.filter(item => !item.assignment_id).length,
    ...Object.fromEntries(
      assignments.map(a => [a.id, localScopeItems.filter(item => item.assignment_id === a.id).length])
    ),
  };

  return (
    <div className={design.page()}>
      {/* Header */}
      <header className={design.header()}>
        <div className={design.container("default", "py-4 flex items-center justify-between")}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <span className={design.brandText()}>{design.brandName}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!project?.completed && (
              <Button
                variant="outline"
                onClick={() => {
                  if (id && user?.email) {
                    completeProject({ projectId: id, completedBy: user.email });
                  }
                }}
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Complete Project
              </Button>
            )}
            {contract && contract.status === 'active' && (
              <Button variant="outline" onClick={() => setOwnerReviewOpen(true)}>
                Review/Amend Contract
              </Button>
            )}
            <Button variant="outline" onClick={handleCopyLink}>
              <Copy className="w-4 h-4 mr-2" />
              Copy Link
            </Button>
            <Button onClick={handleSave} className={design.button.primaryGradient}>
              Save Project
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className={design.container("contentEditor")}>
        {user?.id && id && (
          <ContractReviewDialog
            projectId={id}
            userId={user.id}
            party="owner"
            open={ownerReviewOpen}
            onOpenChange={setOwnerReviewOpen}
          />
        )}

        {/* Owner Terms Dialog */}
        {terms && project && (
          <OwnerTermsDialog
            open={termsDialogOpen}
            onOpenChange={setTermsDialogOpen}
            terms={terms}
            projectTitle={project.title}
            clientEmail={project.client_email}
          />
        )}

        {/* Add Scope Item Dialog */}
        <AddScopeItemDialog
          open={addScopeDialogOpen}
          onOpenChange={setAddScopeDialogOpen}
          currency={terms?.currency || "USD"}
          onAdd={handleAddScopeItem}
        />

        {/* Terms Warning Banner */}
        <div className="mb-6">
          <TermsWarningBanner
            terms={terms}
            isOwner={true}
            onClick={() => setTermsDialogOpen(true)}
          />
        </div>

        {/* Worker Subproject Assignment Type Selector */}
        {project?.project_type === "worker_subproject" && (
          <Card style={design.style.cardShadow}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Assignment Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="assignment-type">Select Assignment Type</Label>
                  <Select
                    value={project.assignment_type_id || ""}
                    onValueChange={async (value) => {
                      if (id && value) {
                        const { error } = await supabase
                          .from("projects")
                          .update({ assignment_type_id: value })
                          .eq("id", id);
                        if (error) {
                          toast({ title: "Failed to update assignment type", variant: "destructive" });
                        } else {
                          toast({ title: "Assignment type updated" });
                          // Refresh project data
                          queryClient.invalidateQueries({ queryKey: ["projects", user?.id] });
                        }
                      }
                    }}
                  >
                    <SelectTrigger id="assignment-type">
                      <SelectValue placeholder="Select an assignment type" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableAssignmentTypes.map((assignment) => (
                        <SelectItem key={assignment.id} value={assignment.id}>
                          {assignment.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAssignmentDialogOpen(true)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add New Assignment Type
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    Select an assignment type to receive scope requests from client subprojects
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Scope Requests Section (Worker Subprojects Only) */}
        {project?.project_type === "worker_subproject" && project?.assignment_type_id && scopeRequests.length > 0 && (
          <Card className="border-orange-500/50 bg-orange-500/5" style={design.style.cardShadow}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Pending Scope Requests ({scopeRequests.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {scopeRequests.map((item, index) => (
                <ScopeRequestCard
                  key={item.id}
                  item={item as any}
                  index={index}
                  onAccept={handleAcceptScope}
                  onReject={handleRejectScope}
                />
              ))}
            </CardContent>
          </Card>
        )}

        {/* Project Details */}
        <Card className="mb-6" style={design.style.cardShadow}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Project Details</CardTitle>
              {project?.completed && (
                <Badge variant="secondary" className="bg-green-500/10 text-green-700 border-green-500/20">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Completed
                </Badge>
              )}
              {project?.project_type && (
                <Badge variant="outline">
                  {project.project_type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Project Title</Label>
              <Input
                id="title"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g., Website Redesign"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-name">Client Name</Label>
              <Input
                id="client-name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g., Acme Corp"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Client Email</Label>
              <Input
                id="email"
                type="email"
                value={clientEmail}
                disabled
                className="bg-muted cursor-not-allowed"
                placeholder="client@example.com"
              />
              <p className="text-xs text-muted-foreground">Client email cannot be changed after project creation</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g., Web Development, Design"
              />
            </div>
          </CardContent>
        </Card>

        {/* Shareable Link */}
        <Card className="mb-6 border-primary/20 bg-primary/5" style={design.style.cardShadow}>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-primary flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium mb-1">Shareable Link</p>
                <code className="text-xs text-muted-foreground break-all">{shareableUrl}</code>
              </div>
              <Button size="sm" variant="outline" onClick={handleCopyLink}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Assignment Tabs (Client Subprojects Only) - Above Scope Items */}
        {project?.project_type === "client_subproject" && (
          <Card style={design.style.cardShadow}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5" />
                Filter by Assignment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <AssignmentTabs
                assignments={assignments}
                selectedAssignment={selectedAssignment}
                onSelectAssignment={setSelectedAssignment}
                onAddAssignment={() => setAssignmentDialogOpen(true)}
                onDeleteAssignment={(assignmentId) => deleteAssignment(assignmentId)}
                scopeCounts={scopeCounts}
              />
            </CardContent>
          </Card>
        )}

        {/* Add Assignment Dialog */}
        <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {project?.project_type === "worker_subproject" ? "Create New Assignment Type" : "Create Assignment"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="assignment-name">Assignment Name</Label>
                <Input
                  id="assignment-name"
                  value={newAssignmentName}
                  onChange={(e) => setNewAssignmentName(e.target.value)}
                  placeholder="e.g., Phase 1, Frontend Tasks"
                />
              </div>
              {project?.project_type === "worker_subproject" && project?.parent_project_id && (
                <div>
                  <Label htmlFor="source-subproject">Create in Client Subproject</Label>
                  <Select
                    value=""
                    onValueChange={async (clientSubprojectId) => {
                      if (newAssignmentName.trim() && clientSubprojectId && user?.id) {
                        await createAssignment({
                          subprojectId: clientSubprojectId,
                          name: newAssignmentName,
                          createdBy: user.id
                        });
                        setNewAssignmentName("");
                        setAssignmentDialogOpen(false);
                      }
                    }}
                  >
                    <SelectTrigger id="source-subproject">
                      <SelectValue placeholder="Select client subproject" />
                    </SelectTrigger>
                    <SelectContent>
                      {projects
                        .filter(p => p.parent_project_id === project.parent_project_id && p.project_type === "client_subproject")
                        .map((subproject) => (
                          <SelectItem key={subproject.id} value={subproject.id}>
                            {subproject.title}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            {project?.project_type === "client_subproject" && (
              <Button onClick={handleAddAssignment} className="w-full">
                Create Assignment
              </Button>
            )}
          </DialogContent>
        </Dialog>

        {/* Scope Items */}
        <Card style={design.style.cardShadow}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {project?.project_type === "worker_subproject" ? "Accepted Scope Items" : "Scope Items"}
              </CardTitle>
              {project?.project_type !== "worker_subproject" && (
                <Button onClick={() => setAddScopeDialogOpen(true)} size="sm" className={design.button.primaryGradient}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredScopeItems.map((item, index) => (
              <ScopeItemCard
                key={item.id}
                item={item}
                index={index}
                userEmail={user?.email || ''}
                userRole="owner"
                onAccept={(itemId) => {
                  if (user?.email) {
                    acceptAsOppositeParty({ id: itemId, acceptedBy: user.email });
                  }
                }}
                onReject={(item) => {
                  setScopeToReject(item);
                  setRejectDialogOpen(true);
                }}
              />
            ))}

            {filteredScopeItems.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No scope items yet. Click "Add Item" to get started.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rejection Dialog */}
        {scopeToReject && (
          <ScopeRejectionDialog
            open={rejectDialogOpen}
            onOpenChange={setRejectDialogOpen}
            scopeContent={scopeToReject.content}
            onReject={(reason) => {
              if (user?.email && scopeToReject) {
                rejectScopeItem({
                  id: scopeToReject.id,
                  rejectedBy: user.email,
                  reason,
                });
                setScopeToReject(null);
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default ProjectEditor;
