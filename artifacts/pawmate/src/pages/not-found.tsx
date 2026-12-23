import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";

export default function NotFound() {
  const t = useT();

  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-background flex items-center justify-center px-4 py-20">
      <div className="max-w-lg text-center">
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-forest mb-4">{t("notFound.title")}</h1>
        <p className="text-foreground/70 leading-relaxed mb-9">{t("notFound.body")}</p>
        <Link href="/">
          <Button className="h-12 rounded-xl px-6 bg-forest text-forest-foreground hover:bg-forest/90 font-medium">
            {t("pending.backToStart")}
          </Button>
        </Link>
      </div>
    </div>
  );
}
