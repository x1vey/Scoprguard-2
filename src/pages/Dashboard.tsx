import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser, useClerk } from "@clerk/clerk-react";
import { useMockUser, TEST_MODE } from "@/hooks/useMockUser";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Shield, FileText, ExternalLink, Trash2, Copy, Search, CheckCircle, Users, Receipt, Layout, FolderOpen, GitBranch, Folder, ArrowLeft, FolderPlus, Sparkles } from "lucide-react";
import { DeleteProjectDialog } from "@/components/DeleteProjectDialog";
import { DeletePipelineDialog } from "@/components/DeletePipelineDialog";
import { CreateItemDialog } from "@/components/CreateItemDialog";
import { useProjects } from "@/hooks/useProjects";
import { useFolders } from "@/hooks/useFolders";
import { usePipelines } from "@/hooks/usePipelines";
import { useToast } from "@/hooks/use-toast";
import { design } from "@/design/system";

const Dashboard = () => {
  const clerkUser = useUser();
  const mockUser = useMockUser();
  const { user } = TEST_MODE ? mockUser : clerkUser;
  const { signOut } = useClerk();
  const { projects, isLoading: projectsLoading, deleteProject, completeProject, moveProject } = useProjects(user?.id);
  const { folders, isLoading: foldersLoading } = useFolders(user?.id);
  const { pipelines, isLoading: pipelinesLoading, deletePipeline, movePipeline } = usePipelines(user?.id);
  const standaloneProjects = projects.filter(p => !p.parent_project_id && !p.folder_id && p.project_type !== "pipeline");
  const pipelineProjects = projects.filter(p => p.project_type === "pipeline");
  const standalonePipelines = pipelines.filter(p => !p.folder_id);
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteProjectDialogOpen, setDeleteProjectDialogOpen] = useState(false);
  const [deletePipelineDialogOpen, setDeletePipelineDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<{ id: string; title: string } | null>(null);
  const [pipelineToDelete, setPipelineToDelete] = useState<{ id: string; name: string } | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const folderProjects = selectedFolder
    ? projects.filter(p => p.folder_id === selectedFolder && !p.parent_project_id && p.project_type !== "pipeline")
    : [];

  const folderPipelines = selectedFolder
    ? pipelines.filter(p => p.folder_id === selectedFolder)
    : [];

  const currentFolder = selectedFolder ? folders.find(f => f.id === selectedFolder) : null;

  const isLoading = projectsLoading || foldersLoading || pipelinesLoading;

  const handleDeleteProjectClick = (project: { id: string; title: string }) => {
    setProjectToDelete(project);
    setDeleteProjectDialogOpen(true);
  };

  const handleDeletePipelineClick = (pipeline: { id: string; name: string }) => {
    setPipelineToDelete(pipeline);
    setDeletePipelineDialogOpen(true);
  };

  const handleConfirmProjectDelete = () => {
    if (projectToDelete) {
      deleteProject(projectToDelete.id);
      setProjectToDelete(null);
    }
  };

  const handleConfirmPipelineDelete = () => {
    if (pipelineToDelete) {
      deletePipeline(pipelineToDelete.id);
      setPipelineToDelete(null);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const handleCopyLink = (shareableUrl: string | undefined) => {
    if (!shareableUrl) {
      toast({
        title: "Shareable URL not available",
        description: "This project doesn't have a shareable URL. Please refresh the page.",
        variant: "destructive"
      });
      return;
    }
    const fullUrl = `${window.location.origin}/client/${shareableUrl}`;
    navigator.clipboard.writeText(fullUrl);
    toast({ title: "Link copied to clipboard!" });
  };

  const handleMoveProject = (projectId: string, folderId: string | null) => {
    moveProject({ projectId, folderId });
  };

  const handleMovePipeline = (pipelineId: string, folderId: string | null) => {
    movePipeline({ pipelineId, folderId });
  };

  const handleFolderClick = (folderId: string) => {
    setSelectedFolder(folderId);
  };

  const handleBackToRoot = () => {
    setSelectedFolder(null);
  };

  const projectsToDisplay = selectedFolder ? folderProjects : standaloneProjects;
  const pipelinesToDisplay = selectedFolder ? folderPipelines : standalonePipelines;

  return (
    <div className={design.page("animated")}>
      <header className={design.header("glass")}>
        <div className={design.container("default", "py-4 flex items-center justify-between")}>
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all" />
            </div>
            <span className={design.brandText()}>{design.brandName}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/workers">
              <Button variant="ghost" size="sm" className={design.button.ghost}>
                <Users className="w-4 h-4 mr-2" />
                Team
              </Button>
            </Link>
            <Link to="/invoices">
              <Button variant="ghost" size="sm" className={design.button.ghost}>
                <Receipt className="w-4 h-4 mr-2" />
                Invoices
              </Button>
            </Link>
            <Link to="/client-portal">
              <Button variant="ghost" size="sm" className={design.button.ghost}>
                <Layout className="w-4 h-4 mr-2" />
                Client View
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className={design.button.ghost}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className={design.container("content")}>
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            {selectedFolder && (
              <Button variant="ghost" size="sm" onClick={handleBackToRoot} className={design.button.ghost}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
            <div>
              <h1 className={design.gradientHeading("mb-2")}>
                {selectedFolder ? currentFolder?.name || "Folder" : `Welcome, ${user?.firstName || "User"}!`}
              </h1>
              <p className="text-muted-foreground text-lg">
                {selectedFolder ? "Projects in this folder" : "Manage your folders, pipelines, and projects"}
              </p>
            </div>
          </div>
          {user?.id && <CreateItemDialog userId={user.id} />}
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Loading workspace...</p>
          </div>
        ) : (
          <div className="space-y-12">
            {!selectedFolder && folders.length > 0 && (
              <div className="animate-fade-in">
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-white" />
                  </div>
                  Folders
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {folders.map((folder, i) => (
                    <Card
                      key={folder.id}
                      className={design.glassCard("hover-lift group cursor-pointer animate-fade-in-up")}
                      style={design.style.animationDelay(i)}
                      onClick={() => handleFolderClick(folder.id)}
                    >
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-xl">
                          <FolderOpen className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                          {folder.name}
                        </CardTitle>
                        <CardDescription className="text-base">
                          {pipelines.filter(p => p.folder_id === folder.id).length} pipelines,{" "}
                          {projects.filter(p => p.folder_id === folder.id && !p.parent_project_id && p.project_type !== "pipeline").length} projects
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {pipelinesToDisplay.length > 0 && (
              <div className="animate-fade-in">
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                    <GitBranch className="w-5 h-5 text-white" />
                  </div>
                  Pipelines
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {pipelinesToDisplay.map((pipeline, i) => (
                    <Card
                      key={pipeline.id}
                      className={design.glassCard("hover-lift group cursor-pointer relative animate-fade-in-up")}
                      style={design.style.animationDelay(i)}
                      onClick={() => navigate(`/pipeline/${pipeline.id}`)}
                    >
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-xl">
                          <GitBranch className="w-6 h-6 text-purple-500 group-hover:scale-110 transition-transform" />
                          {pipeline.name}
                        </CardTitle>
                        <CardDescription className="text-base">
                          {pipeline.description || "No description"}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-muted-foreground">
                            {projects.filter(p => p.parent_project_id === pipeline.id).length} subprojects
                          </p>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => e.stopPropagation()}
                                className={design.button.ghost}
                              >
                                <FolderPlus className="w-4 h-4 mr-2" />
                                Move
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent onClick={(e) => e.stopPropagation()} className={design.glassCard()}>
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                handleMovePipeline(pipeline.id, null);
                              }}>
                                <Folder className="w-4 h-4 mr-2" />
                                Move to Root
                              </DropdownMenuItem>
                              {folders.map((folder) => (
                                <DropdownMenuItem
                                  key={folder.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMovePipeline(pipeline.id, folder.id);
                                  }}
                                >
                                  <FolderOpen className="w-4 h-4 mr-2" />
                                  Move to {folder.name}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {projectsToDisplay.length > 0 && (
              <div className="animate-fade-in">
                <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  Projects
                </h2>

                {projects.length > 0 && (
                  <div className="mb-8">
                    <div className="relative max-w-md">
                      <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                      <Input
                        placeholder="Search projects..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-12 h-12 glass-strong border-white/10 text-base"
                      />
                    </div>
                  </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projectsToDisplay.filter(p => {
                    if (!searchTerm) return true;
                    const search = searchTerm.toLowerCase();
                    return p.title.toLowerCase().includes(search) ||
                      p.client_name?.toLowerCase().includes(search) ||
                      p.category?.toLowerCase().includes(search);
                  }).map((project, i) => (
                    <Card
                      key={project.id}
                      className={design.glassCard("hover-lift group cursor-pointer relative animate-fade-in-up")}
                      style={design.style.animationDelay(i)}
                      onClick={() => navigate(`/project/${project.id}`)}
                    >
                      <CardHeader>
                        <CardTitle className="flex items-start justify-between text-xl">
                          <span className="flex-1 group-hover:gradient-text transition-all">{project.title}</span>
                          {project.completed && (
                            <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                          )}
                        </CardTitle>
                        <CardDescription className="space-y-2 text-base">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">Client:</span>
                            <span className="truncate">{project.client_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">Category:</span>
                            <span className="truncate">{project.category}</span>
                          </div>
                          {project.project_type !== 'standard' && (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">Type:</span>
                              <span className="truncate capitalize">{project.project_type.replace('_', ' ')}</span>
                            </div>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap items-center gap-2">
                          {!project.completed && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                completeProject({ projectId: project.id, completedBy: user?.primaryEmailAddress?.emailAddress || "user" });
                              }}
                              className={design.button.ghost}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Complete
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => e.stopPropagation()}
                                className={design.button.ghost}
                              >
                                <FolderPlus className="w-4 h-4 mr-2" />
                                Move
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent onClick={(e) => e.stopPropagation()} className={design.glassCard()}>
                              <DropdownMenuItem onClick={(e) => {
                                e.stopPropagation();
                                handleMoveProject(project.id, null);
                              }}>
                                <Folder className="w-4 h-4 mr-2" />
                                Move to Root
                              </DropdownMenuItem>
                              {folders.map((folder) => (
                                <DropdownMenuItem
                                  key={folder.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMoveProject(project.id, folder.id);
                                  }}
                                >
                                  <FolderOpen className="w-4 h-4 mr-2" />
                                  Move to {folder.name}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyLink(project.shareable_url);
                            }}
                            disabled={!project.shareable_url}
                            className={design.button.ghost}
                          >
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!project.shareable_url) {
                                toast({
                                  title: "Shareable URL not available",
                                  description: "This project doesn't have a shareable URL.",
                                  variant: "destructive"
                                });
                                return;
                              }
                              const fullUrl = `${window.location.origin}/client/${project.shareable_url}`;
                              window.open(fullUrl, "_blank", "noopener,noreferrer");
                            }}
                            disabled={!project.shareable_url}
                            className={design.button.ghost}
                          >
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Open
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteProjectClick({ id: project.id, title: project.title });
                            }}
                            className={`${design.button.ghost} hover:text-destructive`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {!selectedFolder && folders.length === 0 && standalonePipelines.length === 0 && standaloneProjects.length === 0 && (
              <Card className={design.glassCard("text-center py-20 animate-fade-in")}>
                <CardContent className="pt-6">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 gradient-text">Your workspace is empty</h3>
                  <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                    Create your first folder, pipeline, or project to get started on your journey
                  </p>
                </CardContent>
              </Card>
            )}
            {selectedFolder && folderProjects.length === 0 && folderPipelines.length === 0 && (
              <Card className={design.glassCard("text-center py-20 animate-fade-in")}>
                <CardContent className="pt-6">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                    <Folder className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 gradient-text">This folder is empty</h3>
                  <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                    Move projects or pipelines to this folder or create new ones
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <DeleteProjectDialog
          open={deleteProjectDialogOpen}
          onOpenChange={setDeleteProjectDialogOpen}
          onConfirm={handleConfirmProjectDelete}
          projectTitle={projectToDelete?.title || ""}
        />
        <DeletePipelineDialog
          open={deletePipelineDialogOpen}
          onOpenChange={setDeletePipelineDialogOpen}
          onConfirm={handleConfirmPipelineDelete}
          pipelineName={pipelineToDelete?.name || ""}
        />
      </div>
    </div>
  );
};

export default Dashboard;
