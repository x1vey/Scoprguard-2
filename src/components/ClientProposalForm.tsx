import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";
import { z } from "zod";

const scopeItemSchema = z.object({
  content: z.string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be less than 5000 characters")
    .refine(val => !/<script|javascript:|onerror=/i.test(val), "Invalid content detected"),
  type: z.enum(["feature", "deliverable", "revision", "milestone"]),
});

interface ClientProposalFormProps {
  projectId: string;
  onSuccess?: () => void;
}

export const ClientProposalForm = ({ projectId, onSuccess }: ClientProposalFormProps) => {
  const { toast } = useToast();
  const [type, setType] = useState("feature");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate input
      const validated = scopeItemSchema.parse({ content, type });

      // Get client email from the project
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("client_email")
        .eq("id", projectId)
        .single();

      if (projectError) {
        console.error('Error fetching project:', projectError);
        throw new Error('Could not find project');
      }

      const { error } = await supabase
        .from("scope_items")
        .insert({
          project_id: projectId,
          type: validated.type,
          content: validated.content,
          accepted: false,
          created_by_role: 'client',
          proposed_by: projectData?.client_email || null,
          visible_to_client: true,
        });

      if (error) throw error;

      toast({ title: "Proposal submitted! The project owner will review it." });
      setContent("");
      setType("feature");
      onSuccess?.();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Failed to submit proposal",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Propose New Scope Item
        </CardTitle>
        <CardDescription>
          Suggest a new feature, deliverable, revision, or milestone. The freelancer will review and approve your proposal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="feature">Feature</SelectItem>
                <SelectItem value="deliverable">Deliverable</SelectItem>
                <SelectItem value="revision">Revision</SelectItem>
                <SelectItem value="milestone">Milestone</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="content">Description *</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe what you'd like to add or change..."
              rows={4}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Proposal"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
