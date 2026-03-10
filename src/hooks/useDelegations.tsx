import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Delegation {
  id: string;
  scope_item_id: string;
  worker_id: string;
  delegated_by: string;
  delegated_at: string;
  status: string;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const useDelegations = (scopeItemId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: delegations, isLoading } = useQuery({
    queryKey: ["delegations", scopeItemId],
    queryFn: async () => {
      const query = supabase
        .from("delegations")
        .select("*, workers(name, email)");

      if (scopeItemId) {
        query.eq("scope_item_id", scopeItemId);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!scopeItemId,
  });

  const createDelegation = useMutation({
    mutationFn: async (delegation: {
      scope_item_id: string;
      worker_id: string;
      notes?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("delegations")
        .insert({
          scope_item_id: delegation.scope_item_id,
          worker_id: delegation.worker_id,
          delegated_by: user.id,
          notes: delegation.notes || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delegations"] });
      toast({ title: "Task delegated successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delegate task",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateDelegationStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const updates: any = { status };
      if (status === 'completed') {
        updates.completed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("delegations")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["delegations"] });
      toast({ title: "Delegation status updated!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    delegations: delegations || [],
    isLoading,
    createDelegation: createDelegation.mutate,
    updateDelegationStatus: updateDelegationStatus.mutate,
  };
};
