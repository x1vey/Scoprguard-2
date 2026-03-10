import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const commentSchema = z.object({
  text: z.string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be less than 1000 characters")
    .refine(val => !/<script|javascript:|onerror=/i.test(val), "Invalid content detected"),
  author: z.string().optional(),
});

export interface Comment {
  id: string;
  scope_item_id: string;
  author: string;
  text: string;
  created_at: string;
  seconded_by: string[];
}

export const useComments = (scopeItemId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: comments, isLoading } = useQuery({
    queryKey: ["comments", scopeItemId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .eq("scope_item_id", scopeItemId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as Comment[];
    },
    enabled: !!scopeItemId,
  });

  const createComment = useMutation({
    mutationFn: async (comment: { text: string; author?: string }) => {
      if (!scopeItemId) throw new Error("Scope item ID is required");

      // Validate input
      const validated = commentSchema.parse({
        text: comment.text,
        author: comment.author,
      });

      const { data, error } = await supabase
        .from("comments")
        .insert({
          scope_item_id: scopeItemId,
          text: validated.text,
          author: validated.author || "client",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", scopeItemId] });
      toast({ title: "Comment added successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add comment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("comments")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", scopeItemId] });
      toast({ title: "Comment deleted successfully!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete comment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const secondComment = useMutation({
    mutationFn: async ({ commentId, userEmail }: { commentId: string; userEmail: string }) => {
      const comment = comments?.find(c => c.id === commentId);
      if (!comment) throw new Error("Comment not found");

      const secondedBy = comment.seconded_by || [];
      const isAlreadySeconded = secondedBy.includes(userEmail);
      
      const updatedSecondedBy = isAlreadySeconded
        ? secondedBy.filter(email => email !== userEmail)
        : [...secondedBy, userEmail];

      const { error } = await supabase
        .from("comments")
        .update({ seconded_by: updatedSecondedBy })
        .eq("id", commentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", scopeItemId] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to second comment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    comments: comments || [],
    isLoading,
    createComment: createComment.mutate,
    deleteComment: deleteComment.mutate,
    secondComment: secondComment.mutate,
  };
};
