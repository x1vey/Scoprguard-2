import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Worker {
  id: string;
  freelancer_id: string;
  name: string;
  email: string;
  role: string | null;
  hourly_rate: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  deleted_by: string | null;
  custom_type_id: string | null;
}

export const useWorkers = (userId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workers, isLoading } = useQuery({
    queryKey: ["workers", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("workers")
        .select("*")
        .eq("freelancer_id", userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Worker[];
    },
    enabled: !!userId,
  });

  const createWorker = useMutation({
    mutationFn: async (worker: { 
      name: string;
      email: string;
      role?: string;
      hourly_rate?: number;
      custom_type_id?: string;
    }) => {
      if (!userId) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("workers")
        .insert({
          freelancer_id: userId,
          name: worker.name,
          email: worker.email,
          role: worker.role || null,
          hourly_rate: worker.hourly_rate || null,
          custom_type_id: worker.custom_type_id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers", userId] });
      toast({ title: "Worker added successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add worker",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateWorker = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Worker> & { id: string }) => {
      const { error } = await supabase
        .from("workers")
        .update(updates)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers", userId] });
      toast({ title: "Worker updated successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update worker",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteWorker = useMutation({
    mutationFn: async (workerId: string) => {
      const { error } = await supabase
        .from("workers")
        .update({ 
          deleted_at: new Date().toISOString(),
          deleted_by: userId 
        })
        .eq("id", workerId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers", userId] });
      toast({ title: "Worker removed successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to remove worker",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    workers: workers || [],
    isLoading,
    createWorker: createWorker.mutate,
    updateWorker: updateWorker.mutate,
    deleteWorker: deleteWorker.mutate,
  };
};
