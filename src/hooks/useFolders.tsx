import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Folder {
  id: string;
  name: string;
  freelancer_id: string;
  created_at: string;
  updated_at: string;
}

export const useFolders = (userId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: folders, isLoading } = useQuery({
    queryKey: ["folders", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("project_folders")
        .select("*")
        .eq("freelancer_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Folder[];
    },
    enabled: !!userId,
  });

  const createFolder = useMutation({
    mutationFn: async (name: string) => {
      if (!userId) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("project_folders")
        .insert({ freelancer_id: userId, name })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders", userId] });
      toast({ title: "Folder created successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create folder",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateFolder = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase
        .from("project_folders")
        .update({ name })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders", userId] });
      toast({ title: "Folder updated successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update folder",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteFolder = useMutation({
    mutationFn: async (folderId: string) => {
      const { error } = await supabase
        .from("project_folders")
        .delete()
        .eq("id", folderId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["folders", userId] });
      toast({ title: "Folder deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete folder",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    folders: folders || [],
    isLoading,
    createFolder: createFolder.mutate,
    updateFolder: updateFolder.mutate,
    deleteFolder: deleteFolder.mutate,
  };
};
