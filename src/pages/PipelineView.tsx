import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowLeft, FolderOpen, Plus, Users, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProjects } from "@/hooks/useProjects";
import { usePipelines } from "@/hooks/usePipelines";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { TEST_MODE, TEST_USER } from "@/hooks/useMockUser";
import { design } from "@/design/system";

const PipelineView = () => {
  const { pipelineId } = useParams();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  // Use mock user in test mode, otherwise use auth user
  const user = TEST_MODE ? { id: TEST_USER.id } : authUser;
  const { toast } = useToast();
  const { projects, createProject } = useProjects(user?.id);
  const { pipelines } = usePipelines(user?.id);

  const [subprojectDialogOpen, setSubprojectDialogOpen] = useState(false);
  const [subprojectType, setSubprojectType] = useState<"client_subproject" | "worker_subproject">("client_subproject");
  const [subprojectTitle, setSubprojectTitle] = useState("");
  const [subprojectClientName, setSubprojectClientName] = useState("");
  const [subprojectClientEmail, setSubprojectClientEmail] = useState("");

  // Try to find pipeline in pipelines table first, then in projects table
  const pipelineFromTable = pipelines.find(p => p.id === pipelineId);
  const pipelineFromProjects = projects.find(p => p.id === pipelineId && p.project_type === "pipeline");

  // Use pipeline from table if found, otherwise use from projects
  const pipeline = pipelineFromTable || pipelineFromProjects;

  const clientSubprojects = projects.filter(p => p.parent_project_id === pipelineId && p.project_type === "client_subproject");
  const workerSubprojects = projects.filter(p => p.parent_project_id === pipelineId && p.project_type === "worker_subproject");

  const handleCreateSubproject = () => {
    if (!subprojectTitle.trim() || !user?.id || !pipelineId) return;

    if (subprojectType === "client_subproject" && (!subprojectClientName.trim() || !subprojectClientEmail.trim())) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    createProject({
      title: subprojectTitle,
      client_name: subprojectType === "client_subproject" ? subprojectClientName : "Worker",
      client_email: subprojectType === "client_subproject" ? subprojectClientEmail : "worker@internal.com",
      category: (pipelineFromTable?.description || pipelineFromProjects?.category) || "",
      project_type: subprojectType,
      parent_project_id: pipelineId,
    });

    setSubprojectTitle("");
    setSubprojectClientName("");
    setSubprojectClientEmail("");
    setSubprojectDialogOpen(false);
  };

  if (!pipeline) {
    return (
      <div className={design.pageCenter()}>
        <p>Pipeline not found</p>
      </div>
    );
  }

  return (
    <div className={design.page()}>
      <header className={design.header()}>
        <div className={design.container("default", "py-4 flex items-center justify-between")}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-primary" />
              <span className={design.brandText()}>{design.brandName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className={design.container("contentEditor")}>
        <Card className="mb-6" style={design.style.cardShadow}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5" />
              Pipeline Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm"><span className="font-medium">Name:</span> {pipelineFromTable ? pipelineFromTable.name : pipelineFromProjects?.title}</p>
              {(pipelineFromTable?.description || pipelineFromProjects?.category) && (
                <p className="text-sm"><span className="font-medium">{pipelineFromTable ? "Description" : "Category"}:</span> {pipelineFromTable?.description || pipelineFromProjects?.category}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Client Subprojects */}
        <Card style={design.style.cardShadow}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Client Subprojects
              </CardTitle>
              <Dialog open={subprojectDialogOpen && subprojectType === "client_subproject"} onOpenChange={(open) => {
                setSubprojectDialogOpen(open);
                if (open) setSubprojectType("client_subproject");
              }}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Client Subproject
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Client Subproject</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="subproject-title">Subproject Title</Label>
                      <Input
                        id="subproject-title"
                        value={subprojectTitle}
                        onChange={(e) => setSubprojectTitle(e.target.value)}
                        placeholder="e.g., Design Phase"
                      />
                    </div>
                    <div>
                      <Label htmlFor="subproject-client-name">Client Name</Label>
                      <Input
                        id="subproject-client-name"
                        value={subprojectClientName}
                        onChange={(e) => setSubprojectClientName(e.target.value)}
                        placeholder="Client name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="subproject-client-email">Client Email</Label>
                      <Input
                        id="subproject-client-email"
                        type="email"
                        value={subprojectClientEmail}
                        onChange={(e) => setSubprojectClientEmail(e.target.value)}
                        placeholder="client@example.com"
                      />
                    </div>
                  </div>
                  <Button onClick={handleCreateSubproject} className="w-full">
                    Create Subproject
                  </Button>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {clientSubprojects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No client subprojects yet.
              </p>
            ) : (
              <div className="space-y-2">
                {clientSubprojects.map((subproject) => (
                  <div
                    key={subproject.id}
                    onClick={() => navigate(`/project/${subproject.id}`)}
                    className="p-4 border rounded-lg hover:border-primary/50 transition-colors cursor-pointer relative"
                  >
                    <h3 className="font-medium">{subproject.title}</h3>
                    <p className="text-sm text-muted-foreground">{subproject.client_name}</p>
                    <Badge variant="secondary" className="mt-2">Client Subproject</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Worker Subprojects */}
        <Card style={design.style.cardShadow}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Worker Subprojects
              </CardTitle>
              <Dialog open={subprojectDialogOpen && subprojectType === "worker_subproject"} onOpenChange={(open) => {
                setSubprojectDialogOpen(open);
                if (open) setSubprojectType("worker_subproject");
              }}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Worker Subproject
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Worker Subproject</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="worker-subproject-title">Subproject Title</Label>
                      <Input
                        id="worker-subproject-title"
                        value={subprojectTitle}
                        onChange={(e) => setSubprojectTitle(e.target.value)}
                        placeholder="e.g., Development Tasks"
                      />
                    </div>
                  </div>
                  <Button onClick={handleCreateSubproject} className="w-full">
                    Create Subproject
                  </Button>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {workerSubprojects.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No worker subprojects yet.
              </p>
            ) : (
              <div className="space-y-2">
                {workerSubprojects.map((subproject) => (
                  <div
                    key={subproject.id}
                    onClick={() => navigate(`/project/${subproject.id}`)}
                    className="p-4 border rounded-lg hover:border-primary/50 transition-colors cursor-pointer relative"
                  >
                    <h3 className="font-medium">{subproject.title}</h3>
                    <Badge variant="secondary" className="mt-2">Worker Subproject</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PipelineView;
