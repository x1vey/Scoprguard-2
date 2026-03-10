import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:border-white/20 group-[.toaster]:bg-[linear-gradient(170deg,rgba(255,255,255,0.12),rgba(255,255,255,0.03)),hsl(var(--background)/0.9)] group-[.toaster]:text-foreground group-[.toaster]:shadow-[0_20px_36px_rgba(0,0,0,0.45)] group-[.toaster]:backdrop-blur-2xl",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:border group-[.toast]:border-white/25 group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-white/10 group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
