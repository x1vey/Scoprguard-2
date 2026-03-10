import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ScopeItem {
  id: string;
  project_id: string;
  content: string;
  type: "feature" | "deliverable" | "revision" | "milestone";
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  created_by_role?: string;
  custom_type_id: string | null;
  visible_to_client?: boolean;
  proposed_by?: string | null;
  assignment_id?: string | null;
  worker_status?: "pending" | "accepted" | "rejected";
  worker_rejected_at?: string | null;
  
  // Lifecycle tracking
  scope_lifecycle_stage?: "draft" | "proposed" | "accepted" | "locked" | "rejected" | "in_pipeline";
  original_project_id?: string | null;
  current_project_id?: string | null;
  
  // Two-party acceptance (unified)
  client_accepted?: boolean;
  client_accepted_at?: string | null;
  client_accepted_by?: string | null;
  owner_accepted?: boolean;
  owner_accepted_at?: string | null;
  owner_accepted_by?: string | null;
  is_locked?: boolean;
  locked_at?: string | null;
  
  // Legacy fields (for backward compatibility)
  accepted?: boolean;
  accepted_at?: string | null;
  accepted_by?: string | null;
  opposite_party_accepted?: boolean;
  opposite_party_accepted_at?: string | null;
  opposite_party_accepted_by?: string | null;
  
  // Rejection tracking
  rejected_by?: string | null;
  rejected_at?: string | null;
  rejection_reason?: string | null;
  
  // Amendment/proposal tracking
  amendment_number?: number | null;
  suggested_price_increase?: number | null;
  price_increase_reason?: string | null;
  
  // Pipeline tracking
  pipeline_id?: string | null;
  transferred_from_project_id?: string | null;
  transferred_at?: string | null;
  transfer_history?: Array<{
    from_project_id: string;
    to_project_id: string;
    transferred_at: string;
    transferred_by: string;
  }>;
}

export const useScopeItems = (projectId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: scopeItems, isLoading } = useQuery({
    queryKey: ["scope-items", projectId],
    queryFn: async () => {
      console.log('🔍 Fetching scope items for project:', projectId);
      const { data, error } = await supabase
        .from("scope_items")
        .select("*")
        .eq("project_id", projectId)
        .is("deleted_at", null)
        .order("created_at", { ascending: true });

      if (error) {
        console.error('❌ Error fetching scope items:', error);
        throw error;
      }
      console.log('✅ Fetched scope items:', data?.length, 'items');
      console.log('📋 Scope items:', data);
      return data as ScopeItem[];
    },
    enabled: !!projectId,
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });

  const createScopeItem = useMutation({
    mutationFn: async (item: {
      content: string;
      type: string;
      custom_type_id?: string;
      created_by_role?: string;
      visible_to_client?: boolean;
      proposed_by?: string;
      assignment_id?: string;
      created_by?: string;
    }) => {
      if (!projectId) throw new Error("Project ID is required");

      const { data, error } = await supabase
        .from("scope_items")
        .insert({
          project_id: projectId,
          content: item.content,
          type: item.type,
          custom_type_id: item.custom_type_id || null,
          created_by_role: item.created_by_role || 'freelancer',
          visible_to_client: item.visible_to_client !== undefined ? item.visible_to_client : true,
          proposed_by: item.proposed_by || null,
          assignment_id: item.assignment_id || null,
          created_by: item.created_by || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({ title: "Scope item created!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create scope item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateScopeItem = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ScopeItem> & { id: string }) => {
      // Check if item is locked or accepted before allowing updates
      const { data: item, error: fetchError } = await supabase
        .from("scope_items")
        .select("is_locked, accepted, opposite_party_accepted")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      // Cannot edit locked items
      if (item?.is_locked) {
        throw new Error("Cannot edit: This scope item is locked. Both parties have accepted it.");
      }

      // Warn if trying to edit after acceptance (but allow visibility/assignment changes)
      const isContentChange = updates.content !== undefined || updates.type !== undefined;
      if (isContentChange && (item?.accepted || item?.opposite_party_accepted)) {
        throw new Error("Cannot edit content: One or both parties have already accepted this scope item.");
      }

      const { error } = await supabase
        .from("scope_items")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: "Scope item updated",
        description: "Changes saved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update scope item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteScopeItem = useMutation({
    mutationFn: async (id: string) => {
      // First check if item is locked or if opposite party has accepted
      const { data: item, error: fetchError } = await supabase
        .from("scope_items")
        .select("opposite_party_accepted, is_locked, accepted")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      // Cannot delete locked items
      if (item?.is_locked) {
        throw new Error("Cannot delete: This scope item is locked. Both parties have accepted it.");
      }

      // Cannot delete if opposite party has accepted
      if (item?.opposite_party_accepted) {
        throw new Error("Cannot delete: The other party has already accepted this scope item.");
      }

      // Cannot delete if you've accepted it
      if (item?.accepted) {
        throw new Error("Cannot delete: You have already accepted this scope item. Please contact the other party if changes are needed.");
      }

      // Soft delete - update deleted_at instead of actual delete
      const { error } = await supabase
        .from("scope_items")
        .update({
          deleted_at: new Date().toISOString()
        })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: "Scope item deleted",
        description: "The scope item has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete scope item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const acceptScopeItem = useMutation({
    mutationFn: async ({
      id,
      clientEmail,
      sendEmail = true,
    }: {
      id: string;
      clientEmail: string;
      sendEmail?: boolean;
    }) => {
      // Get scope item details before updating
      const { data: scopeItem, error: fetchError } = await supabase
        .from("scope_items")
        .select("content, project_id, created_by_role, suggested_price_increase, owner_accepted, is_locked, client_accepted, created_by, accepted, opposite_party_accepted")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;
      if (!scopeItem) throw new Error("Scope item not found");

      // Check both old and new fields for acceptance
      const alreadyClientAccepted = scopeItem.client_accepted || scopeItem.accepted;
      const alreadyOwnerAccepted = scopeItem.owner_accepted || scopeItem.opposite_party_accepted;

      // Prevent double acceptance
      if (alreadyClientAccepted) {
        throw new Error("You have already accepted this scope item");
      }

      // Prevent accepting locked items
      if (scopeItem.is_locked) {
        throw new Error("This scope item is already locked");
      }

      // Check if owner has already accepted
      const shouldLock = alreadyOwnerAccepted === true;

      const updateData: any = {
        accepted: true, // Keep old field for compatibility
        accepted_at: new Date().toISOString(),
        accepted_by: clientEmail,
      };

      // Try to update new fields if they exist
      try {
        updateData.client_accepted = true;
        updateData.client_accepted_at = new Date().toISOString();
        updateData.client_accepted_by = clientEmail;
      } catch (e) {
        // New columns don't exist yet, that's ok
      }

      // If owner already accepted, lock the item
      if (shouldLock) {
        updateData.is_locked = true;
        updateData.locked_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("scope_items")
        .update(updateData)
        .eq("id", id);

      if (error) throw error;

      // Send confirmation email if enabled
      if (sendEmail && scopeItem) {
        try {
          // Get project details
          const { data: project } = await supabase
            .from("projects")
            .select("title, client_email, client_name, freelancer_id")
            .eq("id", scopeItem.project_id)
            .single();

          if (project) {
            // Determine who is accepting (client or freelancer) and who should receive the email
            const isClientAccepting = clientEmail === project.client_email;
            const recipientEmail = isClientAccepting ? project.freelancer_id : project.client_email;
            const actionBy = isClientAccepting ? 'client' : 'freelancer';

            if (recipientEmail) {
              await supabase.functions.invoke('send-scope-confirmation-email', {
                body: {
                  projectId: scopeItem.project_id,
                  projectTitle: project.title,
                  scopeItemName: scopeItem.content,
                  recipientEmail: recipientEmail,
                  recipientName: isClientAccepting ? undefined : project.client_name,
                  actionType: shouldLock ? 'locked' : 'accepted',
                  actionBy: actionBy,
                  suggestedPrice: scopeItem.suggested_price_increase,
                  currency: 'USD',
                }
              });
            }
          }
        } catch (emailError) {
          console.error('Failed to send scope confirmation email:', emailError);
          // Don't fail the acceptance if email fails
        }
      }

      return { shouldLock, scopeItem };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: data.shouldLock ? "🔒 Item Locked!" : "✅ Item Accepted!",
        description: data.shouldLock 
          ? "Both parties have accepted. This scope item is now locked and cannot be modified." 
          : "Waiting for the other party to accept. Once both accept, the item will be locked.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to accept item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const approveScopeItem = useMutation({
    mutationFn: async ({ id, approverEmail }: { id: string; approverEmail: string }) => {
      const { error } = await supabase.rpc('approve_scope_item', {
        p_scope_item_id: id,
        p_approver_email: approverEmail,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: "Scope approved!",
        description: "You've approved this scope item.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to approve",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeApproval = useMutation({
    mutationFn: async ({ id, approverEmail }: { id: string; approverEmail: string }) => {
      const { error } = await supabase.rpc('remove_scope_approval', {
        p_scope_item_id: id,
        p_approver_email: approverEmail,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: "Approval removed",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to remove approval",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const acceptAsOppositeParty = useMutation({
    mutationFn: async ({ id, acceptedBy }: { id: string; acceptedBy: string }) => {
      // Get scope item details before updating
      const { data: scopeItem, error: fetchError } = await supabase
        .from("scope_items")
        .select("client_accepted, is_locked, owner_accepted, created_by, content, project_id, accepted, opposite_party_accepted")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;
      if (!scopeItem) throw new Error("Scope item not found");

      // Check both old and new fields
      const alreadyOwnerAccepted = scopeItem.owner_accepted || scopeItem.opposite_party_accepted;
      const alreadyClientAccepted = scopeItem.client_accepted || scopeItem.accepted;

      // Prevent double acceptance
      if (alreadyOwnerAccepted) {
        throw new Error("You have already accepted this scope item");
      }

      // Prevent accepting locked items
      if (scopeItem.is_locked) {
        throw new Error("This scope item is already locked");
      }

      // Check if the client has already accepted
      const shouldLock = alreadyClientAccepted === true;

      const updateData: any = {
        opposite_party_accepted: true, // Keep old field
        opposite_party_accepted_at: new Date().toISOString(),
        opposite_party_accepted_by: acceptedBy,
      };

      // Try to update new fields if they exist
      try {
        updateData.owner_accepted = true;
        updateData.owner_accepted_at = new Date().toISOString();
        updateData.owner_accepted_by = acceptedBy;
      } catch (e) {
        // New columns don't exist yet
      }

      // If client already accepted, lock the item
      if (shouldLock) {
        updateData.is_locked = true;
        updateData.locked_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("scope_items")
        .update(updateData)
        .eq("id", id);

      if (error) throw error;

      // Send email notification
      try {
        const { data: project } = await supabase
          .from("projects")
          .select("title, client_email, client_name, freelancer_id")
          .eq("id", scopeItem.project_id)
          .single();

        if (project) {
          // Owner is accepting, so notify client
          const recipientEmail = project.client_email;

          if (recipientEmail) {
            await supabase.functions.invoke('send-scope-confirmation-email', {
              body: {
                projectId: scopeItem.project_id,
                projectTitle: project.title,
                scopeItemName: scopeItem.content,
                recipientEmail: recipientEmail,
                recipientName: project.client_name,
                actionType: shouldLock ? 'locked' : 'accepted',
                actionBy: 'owner',
                currency: 'USD',
              }
            });
          }
        }
      } catch (emailError) {
        console.error('Failed to send scope confirmation email:', emailError);
      }

      return { shouldLock, scopeItem };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: data.shouldLock ? "🔒 Item Locked!" : "✅ Item Accepted!",
        description: data.shouldLock 
          ? "Both parties have accepted. This scope item is now locked and cannot be modified." 
          : "Waiting for the client to accept. Once both accept, the item will be locked.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to accept item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rejectScopeItem = useMutation({
    mutationFn: async ({
      id,
      rejectedBy,
      reason,
    }: {
      id: string;
      rejectedBy: string;
      reason: string;
    }) => {
      // Get scope item details
      const { data: scopeItem, error: fetchError } = await supabase
        .from("scope_items")
        .select("is_locked, client_accepted, owner_accepted, accepted, opposite_party_accepted")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;
      if (!scopeItem) throw new Error("Scope item not found");

      // Cannot reject locked items
      if (scopeItem.is_locked) {
        throw new Error("Cannot reject: This scope item is already locked");
      }

      const updateData: any = {
        rejected_by: rejectedBy,
        rejected_at: new Date().toISOString(),
        rejection_reason: reason,
      };

      const { error } = await supabase
        .from("scope_items")
        .update(updateData)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scope-items", projectId] });
      toast({
        title: "Scope item rejected",
        description: "The other party has been notified of your rejection.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to reject item",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    scopeItems: scopeItems || [],
    isLoading,
    createScopeItem: createScopeItem.mutate,
    updateScopeItem: updateScopeItem.mutate,
    deleteScopeItem: deleteScopeItem.mutate,
    acceptScopeItem: acceptScopeItem.mutate,
    rejectScopeItem: rejectScopeItem.mutate,
    acceptAsOppositeParty: acceptAsOppositeParty.mutate,
  };
};
