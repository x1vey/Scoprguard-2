import { SignUp } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { Shield, CheckCircle2 } from "lucide-react";
import { clerkGlassAppearance, design } from "@/design/system";

const Signup = () => {
  return (
    <div className={design.page("animated", "flex items-center justify-center p-4")}>
      <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-purple-600/5 to-transparent" />
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left side - Benefits */}
        <div className="hidden md:block space-y-8 animate-fade-in">
          <div>
            <h2 className="text-4xl font-bold mb-4 gradient-text">Start preventing scope creep today</h2>
            <p className="text-lg text-muted-foreground">Join thousands of freelancers protecting their projects</p>
          </div>
          <div className="space-y-6">
            {[
              { title: "1 Free Project", desc: "Get started with one active project completely free" },
              { title: "Unlimited Scope Items", desc: "Add as many deliverables and features as you need" },
              { title: "Client Comments", desc: "Let clients ask questions before work begins" },
              { title: "No Credit Card Required", desc: "Start free, upgrade when you're ready" }
            ].map((benefit, i) => (
              <div
                key={i}
                className={design.glassCard("flex items-start gap-4 p-4 rounded-2xl border hover-lift")}
                style={design.style.animationDelay(i)}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side - Clerk Sign Up */}
        <div className="animate-fade-in-up">
          <Link to="/" className="flex items-center justify-center gap-3 mb-8 md:hidden group">
            <div className="relative">
              <Shield className="w-10 h-10 text-primary group-hover:scale-110 transition-transform" />
              <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all" />
            </div>
            <span className={design.brandText("xl", "text-3xl")}>{design.brandName}</span>
          </Link>

          <div className={design.glassCard("p-8 rounded-3xl border border-white/20")}>
            <div className="flex justify-center">
              <SignUp 
                routing="path" 
                path="/signup"
                signInUrl="/login"
                forceRedirectUrl="/dashboard"
                appearance={clerkGlassAppearance}
              />
            </div>
          </div>

          <div className="text-center mt-8 text-sm text-muted-foreground">
            <p>Already have an account? <Link to="/login" className="text-primary hover:text-accent transition-colors font-semibold">Sign in</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
