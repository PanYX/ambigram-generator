import { Link } from "@/core/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DatabaseFeatureDisabled({
  title = "This feature is temporarily hidden",
  description = "Database-backed SaaS features are disabled for the landing-page launch. Enable VITE_ENABLE_DATABASE_FEATURES=true when the database is initialized.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="font-serif text-4xl font-medium tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          {description}
        </p>
        <div className="mt-8">
          <Link href="/" className={cn(buttonVariants(), "rounded-full px-6")}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
