import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, FolderPlus, GitBranch, FileText } from "lucide-react";
import { useFolders } from "@/hooks/useFolders";
import { usePipelines } from "@/hooks/usePipelines";
import { useProjects } from "@/hooks/useProjects";
import { ProjectTermsDialog } from "@/components/ProjectTermsDialog";
import { design } from "@/design/system";

interface CreateItemDialogProps {
  userId: string;
}

export function CreateItemDialog({ userId }: CreateItemDialogProps) {
  const [open, setOpen] = useState(false);
  const [itemType, setItemType] = useState<"folder" | "pipeline" | "project">("project");

  const [folderName, setFolderName] = useState("");
  const [pipelineName, setPipelineName] = useState("");
  const [pipelineDescription, setPipelineDescription] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string>("");

  const [projectTitle, setProjectTitle] = useState("");
  const [projectClientName, setProjectClientName] = useState("");
  const [projectClientEmail, setProjectClientEmail] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [projectType, setProjectType] = useState<"standard" | "client_project" | "worker_project" | "pipeline">("standard");
  const [projectFolder, setProjectFolder] = useState<string>("");
  const [projectPipeline, setProjectPipeline] = useState<string>("");

  // Terms dialog state
  const [termsDialogOpen, setTermsDialogOpen] = useState(false);
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null);
  const [createdProjectTitle, setCreatedProjectTitle] = useState("");
  const [createdClientName, setCreatedClientName] = useState("");

  const { folders, createFolder } = useFolders(userId);
  const { pipelines, createPipeline } = usePipelines(userId);
  const { createProject, createProjectAsync } = useProjects(userId);

  const handleCreate = async () => {
    if (itemType === "folder" && folderName) {
      createFolder(folderName);
      setFolderName("");
      setOpen(false);
    } else if (itemType === "pipeline" && pipelineName) {
      createPipeline({
        name: pipelineName,
        description: pipelineDescription,
        folder_id: selectedFolder && selectedFolder !== "none" ? selectedFolder : undefined,
      });
      setPipelineName("");
      setPipelineDescription("");
      setSelectedFolder("");
      setOpen(false);
    } else if (itemType === "project" && projectTitle && projectClientName && projectClientEmail) {
      // Ensure all fields have values
      if (!projectCategory || projectCategory.trim() === '') {
        console.warn('Category is empty!');
      }

      const projectData = {
        title: projectTitle.trim(),
        client_name: projectClientName.trim(),
        client_email: projectClientEmail.trim(),
        category: projectCategory.trim() || 'Uncategorized',
        project_type: projectType,
        folder_id: projectFolder && projectFolder !== "none" ? projectFolder : undefined,
        parent_project_id: projectPipeline && projectPipeline !== "none" ? projectPipeline : undefined,
      };

      console.log('=== Creating project ===');
      console.log('Title:', projectData.title);
      console.log('Client Name:', projectData.client_name);
      console.log('Client Email:', projectData.client_email);
      console.log('Category:', projectData.category);
      console.log('Full data:', JSON.stringify(projectData, null, 2));

      // Create project and get ID
      try {
        const data = await createProjectAsync(projectData);

        // Store project info for terms dialog
        setCreatedProjectId(data?.id || null);
        setCreatedProjectTitle(projectTitle.trim());
        setCreatedClientName(projectClientName.trim());

        // Close create dialog and open terms dialog
        setOpen(false);

        // Small delay to ensure first dialog closes before opening terms dialog
        setTimeout(() => {
          if (data?.id) {
            setTermsDialogOpen(true);
          }
        }, 100);

        // Reset form
        setProjectTitle("");
        setProjectClientName("");
        setProjectClientEmail("");
        setProjectCategory("");
        setProjectType("standard");
        setProjectFolder("");
        setProjectPipeline("");
      } catch (error) {
        console.error("Failed to create project:", error);
      }
    }
  };

  // Handle keyboard submit
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleCreate();
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className={design.glassCard(`${design.button.ghost} text-white hover:text-white`)}>
            <Plus className="mr-2 h-4 w-4" />
            Create New
          </Button>
        </DialogTrigger>
        <DialogContent className={design.glassCard("max-w-2xl")} onKeyDown={handleKeyDown}>
          <DialogHeader>
            <DialogTitle>Create New Item</DialogTitle>
          </DialogHeader>

          <Tabs value={itemType} onValueChange={(v) => setItemType(v as any)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="folder">
                <FolderPlus className="mr-2 h-4 w-4" />
                Folder
              </TabsTrigger>
              <TabsTrigger value="pipeline">
                <GitBranch className="mr-2 h-4 w-4" />
                Pipeline
              </TabsTrigger>
              <TabsTrigger value="project">
                <FileText className="mr-2 h-4 w-4" />
                Project
              </TabsTrigger>
            </TabsList>

            <TabsContent value="folder" className="space-y-4">
              <div>
                <Label htmlFor="folder-name">Folder Name</Label>
                <Input
                  id="folder-name"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="e.g., Client Projects"
                  className={design.field.glass}
                />
              </div>
            </TabsContent>

            <TabsContent value="pipeline" className="space-y-4">
              <div>
                <Label htmlFor="pipeline-name">Pipeline Name</Label>
                <Input
                  id="pipeline-name"
                  value={pipelineName}
                  onChange={(e) => setPipelineName(e.target.value)}
                  placeholder="e.g., Design Pipeline"
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="pipeline-description">Description</Label>
                <Textarea
                  id="pipeline-description"
                  value={pipelineDescription}
                  onChange={(e) => setPipelineDescription(e.target.value)}
                  placeholder="Describe this pipeline..."
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="pipeline-folder">Folder (Optional)</Label>
                <Select value={selectedFolder} onValueChange={setSelectedFolder}>
                  <SelectTrigger id="pipeline-folder" className={design.field.glass}>
                    <SelectValue placeholder="Select a folder" />
                  </SelectTrigger>
                  <SelectContent className={design.glassCard()}>
                    <SelectItem value="none">None</SelectItem>
                    {folders.map((folder) => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            <TabsContent value="project" className="space-y-4">
              <div>
                <Label htmlFor="project-type">Project Type</Label>
                <Select value={projectType} onValueChange={(v: any) => setProjectType(v)}>
                  <SelectTrigger id="project-type" className={design.field.glass}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={design.glassCard()}>
                    <SelectItem value="standard">Standard Project</SelectItem>
                    <SelectItem value="pipeline">Pipeline</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="project-title">Project Title</Label>
                <Input
                  id="project-title"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Project name"
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="project-client-name">Client Name</Label>
                <Input
                  id="project-client-name"
                  value={projectClientName}
                  onChange={(e) => setProjectClientName(e.target.value)}
                  placeholder="Client name"
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="project-client-email">Client Email</Label>
                <Input
                  id="project-client-email"
                  type="email"
                  value={projectClientEmail}
                  onChange={(e) => setProjectClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="project-category">Category</Label>
                <Input
                  id="project-category"
                  value={projectCategory}
                  onChange={(e) => setProjectCategory(e.target.value)}
                  placeholder="e.g., Design, Development"
                  className={design.field.glass}
                />
              </div>
              <div>
                <Label htmlFor="project-folder">Folder (Optional)</Label>
                <Select value={projectFolder} onValueChange={setProjectFolder}>
                  <SelectTrigger id="project-folder" className={design.field.glass}>
                    <SelectValue placeholder="Select a folder" />
                  </SelectTrigger>
                  <SelectContent className={design.glassCard()}>
                    <SelectItem value="none">None</SelectItem>
                    {folders.map((folder) => (
                      <SelectItem key={folder.id} value={folder.id}>
                        {folder.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="project-pipeline">Pipeline (Optional)</Label>
                <Select value={projectPipeline} onValueChange={setProjectPipeline}>
                  <SelectTrigger id="project-pipeline" className={design.field.glass}>
                    <SelectValue placeholder="Select a pipeline" />
                  </SelectTrigger>
                  <SelectContent className={design.glassCard()}>
                    <SelectItem value="none">None</SelectItem>
                    {pipelines.map((pipeline) => (
                      <SelectItem key={pipeline.id} value={pipeline.id}>
                        {pipeline.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>

          <Button onClick={handleCreate} className="w-full text-white hover:text-white">
            Create {itemType === "folder" ? "Folder" : itemType === "pipeline" ? "Pipeline" : "Project"}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Project Terms Dialog - Shows after project creation */}
      {createdProjectId && (
        <ProjectTermsDialog
          open={termsDialogOpen}
          onOpenChange={setTermsDialogOpen}
          projectId={createdProjectId}
          projectTitle={createdProjectTitle}
          clientName={createdClientName}
          userId={userId}
          onComplete={() => {
            setCreatedProjectId(null);
            setCreatedProjectTitle("");
            setCreatedClientName("");
          }}
        />
      )}
    </>
  );
}
