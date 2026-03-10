import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LiquidButton, MetalButton } from "@/components/ui/liquid-glass-button";
import { design } from "@/design/system";
import {
  Shield,
  Users,
  MessageSquare,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Lock,
  TrendingUp,
  ChevronRight
} from "lucide-react";

const Landing = () => {
  return (
    <div className={design.page()}>
      {/* Navigation - Apple-style glassmorphic header */}
      <header className={design.header("glass")}>
        <div className={design.container("wide", "flex items-center justify-between")}>
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Shield className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className={design.brandText("md")}>{design.brandName}</span>
          </Link>

          <nav className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" className="rounded-full px-5 hover:bg-secondary">
                Sign In
              </Button>
            </Link>
            <Link to="/signup">
              <MetalButton variant="primary">
                Get Started
              </MetalButton>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section - Apple minimal style */}
      <section className="section-padding relative overflow-hidden">
        {/* Subtle gradient orbs */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] -translate-y-1/2" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-400/5 rounded-full blur-[100px] translate-y-1/2" />

        <div className={design.container("narrow", "text-center relative z-10")}>
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">Stop scope creep before it starts</span>
            </div>
          </div>

          <h1 className="text-display mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Crystal Clear
            <br />
            <span className="gradient-text">Project Scopes</span>
          </h1>

          <p className="text-subheadline text-muted-foreground mb-12 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            Create stunning, shareable project scope documents that keep everyone aligned.
            Let clients comment and ask questions before work begins.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <Link to="/signup">
              <MetalButton variant="primary" className="text-lg px-10">
                <span className="flex items-center gap-2">
                  Start Free <ArrowRight className="w-5 h-5" />
                </span>
              </MetalButton>
            </Link>
            <LiquidButton size="xl" className="text-lg">
              <span className="flex items-center gap-2">
                See Demo <ChevronRight className="w-5 h-5" />
              </span>
            </LiquidButton>
          </div>

          <p className="text-sm text-muted-foreground mt-8 animate-fade-in" style={{ animationDelay: "0.5s" }}>
            No credit card required • Free forever plan available
          </p>
        </div>
      </section>

      {/* Stats Section - Clean minimal */}
      <section className="py-16 px-4">
        <div className={design.container("wide")}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { value: "10K+", label: "Projects Created" },
              { value: "98%", label: "Client Satisfaction" },
              { value: "50%", label: "Less Scope Creep" },
              { value: "24/7", label: "Support Available" }
            ].map((stat, i) => (
              <div
                key={i}
                className="text-center p-6 rounded-2xl bg-secondary/50 hover-lift"
              >
                <div className="text-3xl md:text-4xl font-bold text-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Apple card grid */}
      <section id="features" className="section-padding bg-secondary/30">
        <div className={design.container("wide")}>
          <div className="text-center mb-16">
            <div className="apple-badge mb-4">
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Powerful Features
            </div>
            <h2 className="text-headline mb-4">Everything You Need</h2>
            <p className="text-subheadline text-muted-foreground max-w-2xl mx-auto">
              Simple yet powerful tools to prevent misunderstandings and keep projects on track
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: FileText,
                title: "Clear Scope Documents",
                description: "Define deliverables, features, revisions, and milestones in one beautifully organized place.",
                color: "text-blue-100",
                bg: "bg-blue-400/20 border border-blue-300/25"
              },
              {
                icon: Users,
                title: "Easy Client Sharing",
                description: "Generate a shareable link instantly. No client login required. Just view and comment.",
                color: "text-purple-100",
                bg: "bg-purple-400/20 border border-purple-300/25"
              },
              {
                icon: MessageSquare,
                title: "Smart Comment System",
                description: "Clients can ask questions and clarify expectations before work starts. Stay aligned.",
                color: "text-pink-100",
                bg: "bg-pink-400/20 border border-pink-300/25"
              },
              {
                icon: CheckCircle2,
                title: "Prevent Scope Creep",
                description: "Reference your documented scope when new requests come in mid-project. Stay protected.",
                color: "text-emerald-100",
                bg: "bg-emerald-400/20 border border-emerald-300/25"
              },
              {
                icon: Lock,
                title: "Version Control",
                description: "Track changes and maintain a clear history of scope modifications and agreements.",
                color: "text-orange-100",
                bg: "bg-orange-400/20 border border-orange-300/25"
              },
              {
                icon: TrendingUp,
                title: "Analytics & Insights",
                description: "Understand project patterns and optimize your workflow with detailed analytics.",
                color: "text-indigo-100",
                bg: "bg-indigo-400/20 border border-indigo-300/25"
              }
            ].map((feature, i) => (
              <Card
                key={i}
                className="apple-card border-0 overflow-hidden group"
              >
                <CardContent className="p-8">
                  <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2 text-foreground">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section - Apple finale style */}
      <section className="section-padding relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />

        <div className={design.container("narrow", "text-center relative z-10")}>
          <h2 className="text-headline mb-6">
            Ready to Stop
            <br />
            <span className="gradient-text">Scope Creep?</span>
          </h2>
          <p className="text-subheadline text-muted-foreground mb-10 max-w-xl mx-auto">
            Join thousands of freelancers and agencies who are taking control of their projects with clear, documented scopes.
          </p>
          <Link to="/signup">
            <MetalButton variant="primary" className="text-lg px-12">
              <span className="flex items-center gap-2">
                Start Your First Project Free <ArrowRight className="w-5 h-5" />
              </span>
            </MetalButton>
          </Link>
        </div>
      </section>

      {/* Footer - Clean and minimal */}
      <footer className="border-t border-border py-12 px-4">
        <div className={design.container("wide")}>
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <span className="font-semibold text-foreground">{design.brandName}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 {design.brandName}. Helping freelancers prevent scope creep.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#features" className="hover:text-foreground transition-colors">Terms</a>
              <a href="mailto:support@scopeguard.com" className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
