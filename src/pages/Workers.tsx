import { useUser } from "@clerk/clerk-react";
import { useMockUser, TEST_MODE } from "@/hooks/useMockUser";
import { useWorkers } from "@/hooks/useWorkers";
import { AddWorkerDialog } from "@/components/AddWorkerDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Trash2, Mail, DollarSign, Users as UsersIcon, Sparkles, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { design } from "@/design/system";

const Workers = () => {
  const clerkUser = useUser();
  const mockUser = useMockUser();
  const { user } = TEST_MODE ? mockUser : clerkUser;
  const { workers, isLoading, createWorker, deleteWorker } = useWorkers(user?.id);

  if (isLoading) {
    return (
      <div className={design.pageCenter("animated")}>
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
          <p className="text-muted-foreground">Loading team members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={design.page("animated")}>
      {/* Header */}
      <header className={design.header("glass")}>
        <div className={design.container("default", "py-4 flex items-center justify-between")}>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" className={design.button.ghost}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3 group">
              <div className="relative">
                <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all" />
              </div>
              <span className={design.brandText()}>{design.brandName}</span>
            </div>
          </div>
        </div>
      </header>

      <div className={design.container("content")}>
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className={design.gradientHeading("flex items-center gap-3")}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                <UsersIcon className="w-6 h-6 text-white" />
              </div>
              Team Members
            </h1>
            <p className="text-lg text-muted-foreground">Manage workers you can delegate tasks to</p>
          </div>
          <AddWorkerDialog onAddWorker={createWorker} />
        </div>

        {workers.length === 0 ? (
          <Card className={design.glassCard("text-center py-20 animate-fade-in")}>
            <CardContent className="pt-6">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-3 gradient-text">No team members yet</h3>
              <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                Add your first team member to start delegating tasks and collaborating on projects
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {workers.map((worker, i) => (
              <Card
                key={worker.id}
                className={design.glassCard("hover-lift group animate-fade-in-up")}
                style={design.style.animationDelay(i)}
              >
                <CardHeader>
                  <CardTitle className="flex justify-between items-start">
                    <span className="text-xl group-hover:gradient-text transition-all">{worker.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteWorker(worker.id)}
                      className={`${design.button.ghost} hover:text-destructive transition-all`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3 text-sm glass p-3 rounded-lg">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center flex-shrink-0">
                      <Mail className="w-4 h-4 text-white" />
                    </div>
                    <span className="truncate">{worker.email}</span>
                  </div>
                  {worker.role && (
                    <div className="text-sm glass p-3 rounded-lg">
                      <span className="font-semibold text-primary">Role:</span> {worker.role}
                    </div>
                  )}
                  {worker.hourly_rate && (
                    <div className="flex items-center gap-3 text-sm glass p-3 rounded-lg">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center flex-shrink-0">
                        <DollarSign className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold">${worker.hourly_rate}/hr</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Workers;
