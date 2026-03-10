import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type PageVariant = "default" | "animated";
type ContainerVariant = "default" | "content" | "contentSm" | "contentEditor" | "contentClient" | "wide" | "narrow";
type HeaderVariant = "default" | "glass";
type BrandSize = "sm" | "md" | "lg" | "xl";

const containerClasses: Record<ContainerVariant, string> = {
  default: "container mx-auto px-4",
  content: "container mx-auto px-4 py-12",
  contentSm: "container mx-auto px-4 py-8",
  contentEditor: "container mx-auto px-4 py-8 max-w-6xl space-y-6",
  contentClient: "container mx-auto px-4 py-8 max-w-4xl",
  wide: "container-wide px-6 py-4",
  narrow: "container-narrow",
};

const headerClasses: Record<HeaderVariant, string> = {
  default: "border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50",
  glass: "glass-strong border-b border-white/10 sticky top-0 z-50",
};

const brandSizes: Record<BrandSize, string> = {
  sm: "text-lg font-semibold text-muted-foreground",
  md: "text-xl font-semibold text-foreground",
  lg: "text-2xl font-bold gradient-text",
  xl: "text-4xl font-bold gradient-text",
};

export const design = {
  brandName: "ScopeGuard",

  page: (variant: PageVariant = "default", className?: string) =>
    cn("min-h-screen", variant === "animated" ? "animated-bg" : "bg-background", className),

  pageCenter: (variant: PageVariant = "default", className?: string) =>
    cn(design.page(variant), "flex items-center justify-center", className),

  header: (variant: HeaderVariant = "default", className?: string) =>
    cn(headerClasses[variant], className),

  container: (variant: ContainerVariant = "default", className?: string) =>
    cn(containerClasses[variant], className),

  brandText: (size: BrandSize = "lg", className?: string) => cn(brandSizes[size], className),

  glassCard: (className?: string) => cn("glass-strong border-white/10", className),

  gradientHeading: (className?: string) => cn("text-4xl font-bold mb-3 gradient-text", className),

  button: {
    ghost: "hover:bg-white/10",
    primaryGradient: "bg-primary text-primary-foreground hover:bg-primary/90",
    dark: "bg-secondary text-secondary-foreground hover:bg-secondary/85",
  },

  field: {
    glass: "glass border-white/10",
  },

  style: {
    cardShadow: { boxShadow: "var(--shadow-card)" } as CSSProperties,
    primaryGradient: {
      background: "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))",
    } as CSSProperties,
    animationDelay: (index: number, step = 0.1): CSSProperties => ({
      animationDelay: `${index * step}s`,
    }),
  },
};

export const clerkGlassAppearance = {
  elements: {
    rootBox: "mx-auto w-full",
    card: "bg-transparent shadow-none border-none",
    headerTitle: "text-2xl font-bold gradient-text",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton: "glass border-white/10 hover:bg-white/10 transition-all",
    formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90 transition-all",
    footerActionLink: "text-primary hover:text-accent transition-colors",
    formFieldInput: "glass-strong border-white/10 focus:border-primary transition-all",
    identityPreviewText: "text-foreground",
    identityPreviewEditButton: "text-primary hover:text-accent",
  },
} as const;
