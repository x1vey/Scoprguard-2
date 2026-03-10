import { useAuth } from "@/hooks/useAuth";
import { useScopeItems } from "@/hooks/useScopeItems";
import { useInvoices } from "@/hooks/useInvoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, CheckCircle, Clock, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useContracts } from "@/hooks/useContracts";
import { useState, useEffect } from "react";
import { ContractReviewDialog } from "@/components/ContractReviewDialog";
import { TEST_MODE, TEST_USER } from "@/hooks/useMockUser";
import { design } from "@/design/system";

const ClientPortal = () => {
  const { user: authUser } = useAuth();
  // Use mock user in test mode, otherwise use auth user
  const user = TEST_MODE ? { id: TEST_USER.id } : authUser;

  // Fetch projects where user is the client
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["client-projects", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("client_user_id", user?.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  if (projectsLoading) {
    return (
      <div className={design.pageCenter()}>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className={design.page()}>
      <div className={design.container("contentSm", "max-w-6xl")}>
        <div className="mb-6">
          <h1 className="text-3xl font-bold">My Projects</h1>
          <p className="text-muted-foreground">View your project details and invoices</p>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <p className="text-muted-foreground">No projects assigned to you yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProjectCard = ({ project }: { project: any }) => {
  const { scopeItems } = useScopeItems(project.id);
  const { invoices } = useInvoices(project.id);
  const { user: authUser } = useAuth();
  // Use mock user in test mode, otherwise use auth user
  const user = TEST_MODE ? { id: TEST_USER.id } : authUser;
  const { contract, version, decisions } = useContracts(project.id);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    if (!contract || !version || !user?.id) return;
    const clientDecision = decisions.find(d => d.party === 'client');
    if (contract.status !== 'active' && !clientDecision) {
      setReviewOpen(true);
    }
  }, [contract, version, decisions, user?.id]);

  const completedItems = scopeItems.filter(item => item.accepted).length;
  const totalItems = scopeItems.length;

  return (
    <Card style={design.style.cardShadow}>
      <CardHeader>
        <CardTitle className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl">{project.title}</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {project.category}
            </p>
          </div>
          {contract && contract.status === 'active' && (
            <Button variant="outline" size="sm" onClick={() => setReviewOpen(true)}>
              Review/Amend Contract
            </Button>
          )}
          {project.completed && (
            <Badge className="bg-green-500">
              <CheckCircle className="w-4 h-4 mr-1" />
              Completed
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {user?.id && (
          <ContractReviewDialog
            projectId={project.id}
            userId={user.id}
            party="client"
            open={reviewOpen}
            onOpenChange={setReviewOpen}
          />
        )}
        <Tabs defaultValue="scope" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="scope">Scope Items</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
          </TabsList>

          <TabsContent value="scope" className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Clock className="w-4 h-4" />
              <span>{completedItems} of {totalItems} items completed</span>
            </div>
            {scopeItems.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No scope items yet</p>
            ) : (
              <div className="space-y-2">
                {scopeItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 border rounded-lg"
                  >
                    <CheckCircle
                      className={`w-5 h-5 mt-0.5 flex-shrink-0 ${item.accepted ? 'text-green-500' : 'text-gray-300'
                        }`}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline">{item.type}</Badge>
                      </div>
                      <p className="text-sm">{item.content}</p>
                      {item.accepted_at && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Completed on {format(new Date(item.accepted_at), 'MMM dd, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            {invoices.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No invoices yet</p>
            ) : (
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <Card key={invoice.id} style={design.style.cardShadow}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span className="font-medium">{invoice.invoice_number}</span>
                          </div>
                          <Badge className="mt-2">{invoice.status}</Badge>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-xl font-bold">
                            <DollarSign className="w-4 h-4" />
                            {invoice.amount.toFixed(2)}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Due: {format(new Date(invoice.due_date), 'MMM dd, yyyy')}
                      </div>
                      {invoice.notes && (
                        <p className="text-sm mt-2">{invoice.notes}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ClientPortal;
