import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ProjectTerms {
    id: string;
    project_id: string;
    scope_description: string;
    completion_event: string;
    estimated_cost: number;
    cost_certainty: "subject_to_minor_change" | "ball_park" | "fixed";
    currency: string;
    free_revisions: number;
    custom_terms: string | null;
    preset_terms_id: string | null;
    status: "draft" | "pending_client" | "disputed" | "accepted" | "amended";
    version: number;
    owner_accepted_at: string | null;
    client_accepted_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface TermsPreset {
    id: string;
    user_id: string;
    name: string;
    terms_content: string;
    created_at: string;
}

export const useProjectTerms = (projectId?: string) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: terms, isLoading } = useQuery({
        queryKey: ["project-terms", projectId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("project_terms")
                .select("*")
                .eq("project_id", projectId)
                .single();

            if (error) {
                if (error.code === "PGRST116") {
                    return null; // No terms found
                }
                throw error;
            }
            return data as ProjectTerms;
        },
        enabled: !!projectId,
    });

    const createTerms = useMutation({
        mutationFn: async (termsData: {
            project_id: string;
            scope_description: string;
            completion_event: string;
            estimated_cost: number;
            cost_certainty: "subject_to_minor_change" | "ball_park" | "fixed";
            currency: string;
            free_revisions: number;
            custom_terms?: string;
            preset_terms_id?: string;
        }) => {
            const { data, error } = await supabase
                .from("project_terms")
                .insert({
                    ...termsData,
                    status: "pending_client",
                    owner_accepted_at: new Date().toISOString(),
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["project-terms", projectId] });
            toast({ title: "Project terms created!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to create terms",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateTerms = useMutation({
        mutationFn: async ({
            id,
            ...updates
        }: Partial<ProjectTerms> & { id: string }) => {
            const { error } = await supabase
                .from("project_terms")
                .update({ ...updates, updated_at: new Date().toISOString() })
                .eq("id", id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["project-terms", projectId] });
            toast({ title: "Terms updated!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to update terms",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const acceptTerms = useMutation({
        mutationFn: async ({
            termsId,
            party,
            projectData,
        }: {
            termsId: string;
            party: "owner" | "client";
            projectData?: {
                projectId: string;
                projectTitle: string;
                clientEmail: string;
                freelancerId: string;
            };
        }) => {
            const updateField =
                party === "owner" ? "owner_accepted_at" : "client_accepted_at";

            // First get current terms to check if both will be accepted
            const { data: currentTerms, error: fetchError } = await supabase
                .from("project_terms")
                .select("owner_accepted_at, client_accepted_at, estimated_cost, currency, free_revisions, project_id")
                .eq("id", termsId)
                .single();

            if (fetchError) throw fetchError;

            const willBothAccept =
                (party === "owner" && currentTerms.client_accepted_at) ||
                (party === "client" && currentTerms.owner_accepted_at);

            const { error } = await supabase
                .from("project_terms")
                .update({
                    [updateField]: new Date().toISOString(),
                    status: willBothAccept ? "accepted" : "pending_client",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", termsId);

            if (error) throw error;

            // Send confirmation emails if both parties have accepted
            if (willBothAccept && projectData) {
                try {
                    // Get project details to find freelancer email
                    const { data: project } = await supabase
                        .from("projects")
                        .select("title, client_email, client_name")
                        .eq("id", currentTerms.project_id)
                        .single();

                    // Get freelancer details from Supabase auth
                    const { data: { user } } = await supabase.auth.getUser();
                    const freelancerEmail = user?.email || '';

                    if (project && freelancerEmail) {
                        await supabase.functions.invoke('send-terms-acceptance-email', {
                            body: {
                                projectId: currentTerms.project_id,
                                projectTitle: project.title,
                                clientEmail: project.client_email,
                                freelancerEmail: freelancerEmail,
                                freelancerName: freelancerEmail, // Use freelancer email as identifier
                                termsDetails: {
                                    estimatedCost: currentTerms.estimated_cost,
                                    currency: currentTerms.currency,
                                    freeRevisions: currentTerms.free_revisions,
                                },
                            }
                        });
                    }
                } catch (emailError) {
                    console.error('Failed to send terms acceptance email:', emailError);
                    // Don't fail the terms acceptance if email fails
                }
            }

            return { willBothAccept };
        },
        onSuccess: ({ willBothAccept }) => {
            queryClient.invalidateQueries({ queryKey: ["project-terms", projectId] });
            toast({
                title: willBothAccept ? "Terms accepted by both parties!" : "Terms accepted!",
                description: willBothAccept ? "Confirmation emails have been sent." : undefined
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to accept terms",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const proposeCounterAgreement = useMutation({
        mutationFn: async ({
            termsId,
            proposedBy,
            proposalData,
        }: {
            termsId: string;
            proposedBy: "owner" | "client";
            proposalData: {
                scope_description: string;
                completion_event: string;
                estimated_cost: number;
                cost_certainty: "subject_to_minor_change" | "ball_park" | "fixed";
                currency: string;
                free_revisions: number;
                custom_terms: string;
                proposal_message: string;
            };
        }) => {
            // Get current terms to increment version
            const { data: currentTerms, error: fetchError } = await supabase
                .from("project_terms")
                .select("version, project_id")
                .eq("id", termsId)
                .single();

            if (fetchError) throw fetchError;

            const newVersion = (currentTerms.version || 1) + 1;

            // Update project_terms with new version
            const { error: updateError } = await supabase
                .from("project_terms")
                .update({
                    ...proposalData,
                    version: newVersion,
                    status: proposedBy === "owner" ? "pending_client" : "pending_owner",
                    owner_accepted_at: proposedBy === "owner" ? new Date().toISOString() : null,
                    client_accepted_at: proposedBy === "client" ? new Date().toISOString() : null,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", termsId);

            if (updateError) throw updateError;

            // Save to version history
            const { error: versionError } = await supabase
                .from("terms_versions")
                .insert({
                    project_id: currentTerms.project_id,
                    version: newVersion,
                    ...proposalData,
                    proposed_by: proposedBy,
                    owner_accepted_at: proposedBy === "owner" ? new Date().toISOString() : null,
                    client_accepted_at: proposedBy === "client" ? new Date().toISOString() : null,
                });

            if (versionError) throw versionError;

            // Resolve any open disputes
            const { error: disputeError } = await supabase
                .from("terms_disputes")
                .update({
                    resolved: true,
                    resolved_at: new Date().toISOString(),
                })
                .eq("terms_id", termsId)
                .eq("resolved", false);

            if (disputeError) throw disputeError;

            return { newVersion };
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["project-terms", projectId] });
            queryClient.invalidateQueries({ queryKey: ["terms-disputes"] });
            toast({
                title: "Counter-proposal submitted!",
                description: "The other party will be notified to review your proposed changes.",
            });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to submit counter-proposal",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        terms,
        isLoading,
        createTerms: createTerms.mutate,
        updateTerms: updateTerms.mutate,
        acceptTerms: acceptTerms.mutate,
        proposeCounterAgreement: proposeCounterAgreement.mutate,
        isCreating: createTerms.isPending,
    };
};

export const useTermsPresets = (userId?: string) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: presets, isLoading } = useQuery({
        queryKey: ["terms-presets", userId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("terms_presets")
                .select("*")
                .eq("user_id", userId)
                .order("created_at", { ascending: false });

            if (error) throw error;
            return data as TermsPreset[];
        },
        enabled: !!userId,
    });

    const createPreset = useMutation({
        mutationFn: async ({
            name,
            terms_content,
        }: {
            name: string;
            terms_content: string;
        }) => {
            if (!userId) throw new Error("User not authenticated");

            const { data, error } = await supabase
                .from("terms_presets")
                .insert({
                    user_id: userId,
                    name,
                    terms_content,
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["terms-presets", userId] });
            toast({ title: "Preset saved!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to save preset",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deletePreset = useMutation({
        mutationFn: async (presetId: string) => {
            const { error } = await supabase
                .from("terms_presets")
                .delete()
                .eq("id", presetId);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["terms-presets", userId] });
            toast({ title: "Preset deleted!" });
        },
        onError: (error: Error) => {
            toast({
                title: "Failed to delete preset",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        presets: presets || [],
        isLoading,
        createPreset: createPreset.mutate,
        deletePreset: deletePreset.mutate,
    };
};
