import { cn } from "@/lib/utils";
import { breakpoints } from "@/lib/constants";
import { useBreakpoint } from "@/hooks/use-mobile";

interface ResponsiveContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxWidth?: keyof typeof breakpoints;
  as?: React.ElementType;
}

export function ResponsiveContainer({
  children,
  maxWidth = "xl",
  as: Component = "div",
  className,
  ...props
}: ResponsiveContainerProps) {
  const isAboveBreakpoint = useBreakpoint(maxWidth);

  return (
    <Component
      className={cn(
        "w-full mx-auto px-4 sm:px-6 lg:px-8",
        {
          "max-w-screen-sm": maxWidth === "sm",
          "max-w-screen-md": maxWidth === "md",
          "max-w-screen-lg": maxWidth === "lg",
          "max-w-screen-xl": maxWidth === "xl",
          "max-w-screen-2xl": maxWidth === "2xl",
        },
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

interface ResponsiveGridProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  cols?: {
    base?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: number;
}

export function ResponsiveGrid({
  children,
  cols = { base: 1, sm: 2, md: 3, lg: 4 },
  gap = 4,
  className,
  ...props
}: ResponsiveGridProps) {
  return (
    <div
      className={cn(
        "grid gap-4",
        {
          "grid-cols-1": cols.base === 1,
          "sm:grid-cols-2": cols.sm === 2,
          "md:grid-cols-3": cols.md === 3,
          "lg:grid-cols-4": cols.lg === 4,
          "xl:grid-cols-5": cols.xl === 5,
          "gap-4": gap === 4,
          "gap-6": gap === 6,
          "gap-8": gap === 8,
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface ResponsiveStackProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  direction?: "row" | "column";
  reverse?: boolean;
  spacing?: number;
  wrap?: boolean;
}

export function ResponsiveStack({
  children,
  direction = "column",
  reverse = false,
  spacing = 4,
  wrap = false,
  className,
  ...props
}: ResponsiveStackProps) {
  return (
    <div
      className={cn(
        "flex",
        {
          "flex-col": direction === "column",
          "md:flex-row": direction === "row",
          "flex-col-reverse": direction === "column" && reverse,
          "md:flex-row-reverse": direction === "row" && reverse,
          "flex-wrap": wrap,
          "gap-2": spacing === 2,
          "gap-4": spacing === 4,
          "gap-6": spacing === 6,
          "gap-8": spacing === 8,
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface ResponsiveShowProps {
  children: React.ReactNode;
  above?: keyof typeof breakpoints;
  below?: keyof typeof breakpoints;
}

export function ResponsiveShow({
  children,
  above,
  below,
}: ResponsiveShowProps) {
  // Always call hooks, handle logic after
  const aboveBreakpoint = useBreakpoint(above || "sm");
  const belowBreakpoint = useBreakpoint(below || "2xl");

  const shouldShow = (above ? aboveBreakpoint : true) && (below ? !belowBreakpoint : true);

  if (!shouldShow) {
    return null;
  }

  return <>{children}</>;
}

export function ResponsiveText({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "text-sm sm:text-base md:text-lg",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}