import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Pipeline {
  id: string;
  name: string;
  description: string | null;
  freelancer_id: string;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
}

export const usePipelines = (userId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pipelines, isLoading } = useQuery({
    queryKey: ["pipelines", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pipelines")
        .select("*")
        .eq("freelancer_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Pipeline[];
    },
    enabled: !!userId,
  });

  const createPipeline = useMutation({
    mutationFn: async (pipeline: {
      name: string;
      description?: string;
      folder_id?: string;
    }) => {
      if (!userId) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("pipelines")
        .insert({
          freelancer_id: userId,
          name: pipeline.name,
          description: pipeline.description || null,
          folder_id: pipeline.folder_id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pipelines", userId] });
      toast({ title: "Pipeline created successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create pipeline",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updatePipeline = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Pipeline> & { id: string }) => {
      const { error } = await supabase
        .from("pipelines")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pipelines", userId] });
      toast({ title: "Pipeline updated successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update pipeline",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deletePipeline = useMutation({
    mutationFn: async (pipelineId: string) => {
      if (!userId) throw new Error('User not authenticated');

      // First check if any project in this pipeline is a client or worker project
      const { data: pipelineProjects, error: projectsError } = await supabase
        .from('projects')
        .select('id, project_type, freelancer_id')
        .eq('parent_project_id', pipelineId); // Fixed: projects reference pipelines via parent_project_id

      if (projectsError) throw projectsError;

      // Verify the current user is the owner of all projects in the pipeline
      const notOwnedByUser = pipelineProjects.some(project => project.freelancer_id !== userId);
      if (notOwnedByUser) {
        throw new Error('You do not have permission to delete this pipeline');
      }

      // Check for any client or worker projects in the pipeline
      const hasClientWorkerProjects = pipelineProjects.some(project =>
        ['client_project', 'worker_project', 'client_subproject', 'worker_subproject'].includes(project.project_type)
      );

      if (hasClientWorkerProjects) {
        throw new Error('Cannot delete pipeline: Pipeline contains client or worker projects');
      }

      // Use the soft delete function
      const { error } = await supabase.rpc('soft_delete_pipeline', {
        pipeline_id: pipelineId,
        deleted_by: userId
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pipelines", userId] });
      toast({ title: "Pipeline deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete pipeline",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const movePipeline = useMutation({
    mutationFn: async ({ pipelineId, folderId }: { pipelineId: string; folderId: string | null }) => {
      const { error } = await supabase
        .from("pipelines")
        .update({ folder_id: folderId })
        .eq("id", pipelineId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pipelines", userId] });
      toast({ title: "Pipeline moved successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to move pipeline",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    pipelines: pipelines || [],
    isLoading,
    createPipeline: createPipeline.mutate,
    updatePipeline: updatePipeline.mutate,
    deletePipeline: deletePipeline.mutate,
    movePipeline: movePipeline.mutate,
  };
};
