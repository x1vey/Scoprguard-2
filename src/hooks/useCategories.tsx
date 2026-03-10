import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Category {
  id: string;
  pipeline_id: string;
  name: string;
  assigned_worker_id: string | null;
  created_at: string;
  updated_at: string;
}

export const useCategories = (pipelineId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: categories, isLoading } = useQuery({
    queryKey: ["categories", pipelineId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("*, workers(name, email)")
        .eq("pipeline_id", pipelineId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!pipelineId,
  });

  const createCategory = useMutation({
    mutationFn: async (category: { 
      pipeline_id: string;
      name: string; 
      assigned_worker_id?: string;
    }) => {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          pipeline_id: category.pipeline_id,
          name: category.name,
          assigned_worker_id: category.assigned_worker_id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast({ title: "Category created successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create category",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateCategory = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Category> & { id: string }) => {
      const { error } = await supabase
        .from("categories")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast({ title: "Category updated successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update category",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (categoryId: string) => {
      const { error } = await supabase
        .from("categories")
        .delete()
        .eq("id", categoryId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast({ title: "Category deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete category",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    categories: categories || [],
    isLoading,
    createCategory: createCategory.mutate,
    updateCategory: updateCategory.mutate,
    deleteCategory: deleteCategory.mutate,
  };
};
