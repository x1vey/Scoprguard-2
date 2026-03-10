import { SignIn } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { clerkGlassAppearance, design } from "@/design/system";

const Login = () => {
  return (
    <div className={design.page("animated", "flex items-center justify-center p-4")}>
      <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 via-purple-600/5 to-transparent" />
      <div className="w-full max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center gap-3 mb-12 group">
          <div className="relative">
            <Shield className="w-12 h-12 text-primary group-hover:scale-110 transition-transform duration-300" />
            <div className="absolute inset-0 bg-primary/20 blur-xl group-hover:bg-primary/40 transition-all duration-300" />
          </div>
          <span className={design.brandText("xl")}>{design.brandName}</span>
        </Link>

        <div className={design.glassCard("p-8 rounded-3xl border border-white/20 animate-fade-in")}>
          <div className="flex justify-center">
            <SignIn 
              routing="path" 
              path="/login"
              signUpUrl="/signup"
              forceRedirectUrl="/dashboard"
              appearance={clerkGlassAppearance}
            />
          </div>
        </div>

        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>Don't have an account? <Link to="/signup" className="text-primary hover:text-accent transition-colors font-semibold">Sign up</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
