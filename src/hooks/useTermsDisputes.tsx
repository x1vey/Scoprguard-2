import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface TermsDispute {
    id: string;
    terms_id: string;
    raised_by: "owner" | "client";
    dispute_reason: string;
    proposed_changes: Record<string, any> | null;
    resolved: boolean;
    resolved_at: string | null;
    created_at: string;
}

export interface ScopeAmendment {
    id: string;
    terms_id: string;
    scope_item_id: string | null;
    amendment_number: string;
    description: string;
    price_impact: number;
    created_at: string;
}

export const useTermsDisputes = (termsId?: string) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: disputes, isLoading } = useQuery({
        queryKey: ["terms-disputes", termsId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("terms_disputes")
                .select("*")
                .eq("terms_id", termsId)
                .order("created_at", { ascending: false });

            if (error) throw error;
            return data as TermsDispute[];
        },
        enabled: !!termsId,
    });

    const createDispute = useMutation({
        mutationFn: async ({
            terms_id,
            raised_by,
            dispute_reason,
            proposed_changes,
        }: {
            terms_id: string;
            raised_by: "owner" | "client";
            dispute_reason: string;
            proposed_changes?: Record<string, any>;
        }) => {
            // Create the dispute
            const { data, error } = await supabase
                .from("terms_disputes")
                .insert({
                    terms_id,
                    raised_by,
                    dispute_reason,
                    proposed_changes: proposed_changes || null,
                })
                .select()
                .single();

            if (error) throw error;

            // Update terms status to disputed
            const { error: updateError } = await supabase
                .from("project_terms")
                .update({
                    status: "disputed",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", terms_id);

            if (updateError) throw updateError;

            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["terms-disputes", termsId] });
            queryClient.invalidateQueries({ queryKey: ["project-terms"] });
            toast({ title: "Dispute submitted!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to submit dispute",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const resolveDispute = useMutation({
        mutationFn: async (disputeId: string) => {
            const { error } = await supabase
                .from("terms_disputes")
                .update({
                    resolved: true,
                    resolved_at: new Date().toISOString(),
                })
                .eq("id", disputeId);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["terms-disputes", termsId] });
            toast({ title: "Dispute resolved!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to resolve dispute",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const unresolvedDisputes = disputes?.filter((d) => !d.resolved) || [];

    return {
        disputes: disputes || [],
        unresolvedDisputes,
        isLoading,
        createDispute: createDispute.mutate,
        resolveDispute: resolveDispute.mutate,
        hasUnresolvedDisputes: unresolvedDisputes.length > 0,
    };
};

export const useScopeAmendments = (termsId?: string) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: amendments, isLoading } = useQuery({
        queryKey: ["scope-amendments", termsId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("scope_amendments")
                .select("*")
                .eq("terms_id", termsId)
                .order("created_at", { ascending: true });

            if (error) throw error;
            return data as ScopeAmendment[];
        },
        enabled: !!termsId,
    });

    const createAmendment = useMutation({
        mutationFn: async ({
            terms_id,
            scope_item_id,
            description,
            price_impact,
        }: {
            terms_id: string;
            scope_item_id?: string;
            description: string;
            price_impact?: number;
        }) => {
            // Get the next amendment number
            const { data: existingAmendments } = await supabase
                .from("scope_amendments")
                .select("amendment_number")
                .eq("terms_id", terms_id)
                .order("created_at", { ascending: false })
                .limit(1);

            let nextNumber = "1.1";
            if (existingAmendments && existingAmendments.length > 0) {
                const lastNumber = existingAmendments[0].amendment_number;
                const parts = lastNumber.split(".");
                const minor = parseInt(parts[1] || "0") + 1;
                nextNumber = `${parts[0]}.${minor}`;
            }

            const { data, error } = await supabase
                .from("scope_amendments")
                .insert({
                    terms_id,
                    scope_item_id: scope_item_id || null,
                    amendment_number: nextNumber,
                    description,
                    price_impact: price_impact || 0,
                })
                .select()
                .single();

            if (error) throw error;

            // If there's a scope_item_id, update the scope item with the amendment number
            if (scope_item_id) {
                await supabase
                    .from("scope_items")
                    .update({ amendment_number: nextNumber })
                    .eq("id", scope_item_id);
            }

            // Update terms status to amended
            await supabase
                .from("project_terms")
                .update({
                    status: "amended",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", terms_id);

            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["scope-amendments", termsId] });
            queryClient.invalidateQueries({ queryKey: ["project-terms"] });
            toast({ title: "Amendment added!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to create amendment",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        amendments: amendments || [],
        isLoading,
        createAmendment: createAmendment.mutate,
        amendmentCount: amendments?.length || 0,
    };
};
