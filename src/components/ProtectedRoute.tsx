import { Navigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

// TEMPORARY: Set to true to bypass auth for testing
const TEST_MODE = true;

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isLoaded, isSignedIn } = useUser();

  // TEMPORARY: Bypass auth for testing
  if (TEST_MODE) {
    return <>{children}</>;
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};
