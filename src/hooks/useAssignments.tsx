import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Assignment {
  id: string;
  subproject_id: string;
  name: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export const useAssignments = (subprojectId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: assignments, isLoading } = useQuery({
    queryKey: ["assignments", subprojectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("assignments")
        .select("*")
        .eq("subproject_id", subprojectId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Assignment[];
    },
    enabled: !!subprojectId,
  });

  const createAssignment = useMutation({
    mutationFn: async ({ subprojectId, name, createdBy }: { 
      subprojectId: string;
      name: string;
      createdBy: string;
    }) => {
      const { data, error } = await supabase
        .from("assignments")
        .insert({
          subproject_id: subprojectId,
          name,
          created_by: createdBy,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments", subprojectId] });
      toast({ title: "Assignment created successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create assignment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAssignment = useMutation({
    mutationFn: async (assignmentId: string) => {
      const { error } = await supabase
        .from("assignments")
        .delete()
        .eq("id", assignmentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assignments", subprojectId] });
      toast({ title: "Assignment deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete assignment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    assignments: assignments || [],
    isLoading,
    createAssignment: createAssignment.mutate,
    deleteAssignment: deleteAssignment.mutate,
  };
};
