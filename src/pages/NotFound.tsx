import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { design } from "@/design/system";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className={design.pageCenter()}>
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <a href="/" className="text-primary underline hover:text-accent">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
