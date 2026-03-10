import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Project {
  id: string;
  freelancer_id: string;
  title: string;
  client_name: string;
  client_email: string;
  category: string;
  shareable_url: string;
  created_at: string;
  updated_at: string;
  completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  folder_id: string | null;
  parent_project_id: string | null;
  project_type: "standard" | "client_project" | "worker_project" | "pipeline" | "client_subproject" | "worker_subproject";
  assignment_type_id: string | null;
}

export const useProjects = (userId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("freelancer_id", userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Project[];
    },
    enabled: !!userId,
  });

  const createProject = useMutation({
    mutationFn: async (project: {
      title: string;
      client_name: string;
      client_email: string;
      category: string;
      project_type?: "standard" | "client_project" | "worker_project" | "pipeline" | "client_subproject" | "worker_subproject";
      folder_id?: string;
      parent_project_id?: string;
      assignment_type_id?: string;
    }) => {
      if (!userId) throw new Error("User not authenticated");

      const shareableUrl = `share-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      const clientUserId = null;

      const projectData = {
        freelancer_id: userId,
        title: project.title,
        client_name: project.client_name,
        client_email: project.client_email,
        category: project.category,
        shareable_url: shareableUrl,
        project_type: project.project_type || "standard",
        folder_id: project.folder_id || null,
        parent_project_id: project.parent_project_id || null,
        assignment_type_id: project.assignment_type_id || null,
        client_user_id: clientUserId,
      };

      const { data, error } = await supabase
        .from("projects")
        .insert(projectData)
        .select()
        .single();

      if (error) throw error;

      // Send email invitation to client
      try {
        // Get current user's name for the email
        const { data: userData } = await supabase.auth.getUser();
        const freelancerEmail = userData?.user?.email || '';

        await supabase.functions.invoke('send-project-invitation', {
          body: {
            projectId: data.id,
            projectTitle: project.title,
            clientEmail: project.client_email,
            shareableUrl: shareableUrl,
            freelancerName: freelancerEmail, // Use freelancer's email as identifier
          }
        });
      } catch (emailError) {
        console.error('Failed to send invitation email:', emailError);
        // Don't fail the project creation if email fails
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", userId] });
      toast({ title: "Project created and invitation sent!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteProject = useMutation({
    mutationFn: async (projectId: string) => {
      if (!userId) throw new Error('User not authenticated');

      // First get the project to check its type and ownership
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('project_type, freelancer_id')
        .eq('id', projectId)
        .single();

      if (projectError) throw projectError;

      // Verify the current user is the owner
      if (projectData.freelancer_id !== userId) {
        throw new Error('You do not have permission to delete this project');
      }

      // Check if this is a client or worker project that might have logins
      if (['client_project', 'worker_project', 'client_subproject', 'worker_subproject'].includes(projectData.project_type)) {
        throw new Error('Cannot delete project: This project is associated with a client or worker');
      }

      // Soft delete - update deleted_at and deleted_by
      const { error } = await supabase.rpc('soft_delete_project', {
        project_id: projectId,
        deleted_by: userId
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", userId] });
      toast({ title: "Project deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const completeProject = useMutation({
    mutationFn: async ({ projectId, completedBy }: { projectId: string; completedBy: string }) => {
      const { error } = await supabase
        .from("projects")
        .update({
          completed: true,
          completed_by: completedBy
        })
        .eq("id", projectId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", userId] });
      toast({ title: "Project marked as complete!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to complete project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const moveProject = useMutation({
    mutationFn: async ({ projectId, folderId }: { projectId: string; folderId: string | null }) => {
      const { error } = await supabase
        .from("projects")
        .update({ folder_id: folderId })
        .eq("id", projectId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", userId] });
      toast({ title: "Project moved successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to move project",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    projects: projects || [],
    isLoading,
    createProject: createProject.mutate,
    createProjectAsync: createProject.mutateAsync,
    deleteProject: deleteProject.mutate,
    completeProject: completeProject.mutate,
    moveProject: moveProject.mutate,
  };
};
