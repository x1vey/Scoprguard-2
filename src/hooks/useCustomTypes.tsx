import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CustomType {
  id: string;
  project_id: string;
  name: string;
  created_at: string;
  created_by: string;
}

export const useCustomTypes = (projectId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customTypes, isLoading } = useQuery({
    queryKey: ["customTypes", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("custom_types")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as CustomType[];
    },
    enabled: !!projectId,
  });

  const createCustomType = useMutation({
    mutationFn: async ({ projectId, name }: { projectId: string; name: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("custom_types")
        .insert({
          project_id: projectId,
          name: name.trim(),
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customTypes"] });
      toast({ title: "Type created successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create type",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteCustomType = useMutation({
    mutationFn: async (typeId: string) => {
      const { error } = await supabase
        .from("custom_types")
        .delete()
        .eq("id", typeId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customTypes"] });
      toast({ title: "Type deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete type",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    customTypes: customTypes || [],
    isLoading,
    createCustomType: createCustomType.mutate,
    deleteCustomType: deleteCustomType.mutate,
  };
};
