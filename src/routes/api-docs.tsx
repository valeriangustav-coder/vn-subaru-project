import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileCode2, Download, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/api-docs")({
  head: () => ({
    meta: [
      { title: "API Docs — VN Subaru" },
      { name: "description", content: "Interactive Swagger documentation for the VN Subaru Laravel REST API." },
    ],
    links: [
      { rel: "stylesheet", href: "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui.css" },
    ],
    scripts: [
      { src: "https://unpkg.com/swagger-ui-dist@5.17.14/swagger-ui-bundle.js", defer: true },
    ],
  }),
  component: ApiDocs,
});

function ApiDocs() {
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    const tryRender = () => {
      const w = window as any;
      if (w.SwaggerUIBundle) {
        w.SwaggerUIBundle({
          url: "/openapi.yaml",
          dom_id: "#swagger-ui",
          deepLinking: true,
          docExpansion: "list",
          tryItOutEnabled: true,
        });
      } else {
        setTimeout(tryRender, 200);
      }
    };
    tryRender();
  }, []);

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileCode2 className="h-5 w-5 text-accent" />
                VN Subaru Garage API
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                OpenAPI 3.0 contract for the Laravel backend. Implement with Laravel 11 + Sanctum.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">v1.0.0</Badge>
              <Badge variant="secondary">Bearer auth</Badge>
              <Badge>TZS · VAT 18%</Badge>
              <Button asChild size="sm" variant="outline">
                <a href="/openapi.yaml" download><Download className="mr-1 h-4 w-4" /> openapi.yaml</a>
              </Button>
              <Button asChild size="sm" variant="outline">
                <a href="/openapi.yaml" target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-1 h-4 w-4" /> Raw
                </a>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            To wire up your Laravel backend, point the <code className="rounded bg-secondary px-1 py-0.5 text-xs">servers[]</code> URL at your API base
            and replace the mock store in <code className="rounded bg-secondary px-1 py-0.5 text-xs">src/lib/mock-store.ts</code> with
            <code className="rounded bg-secondary px-1 py-0.5 text-xs"> fetch()</code> calls to the matching endpoints below.
          </p>
        </CardContent>
      </Card>

      <div className="overflow-hidden rounded-lg border border-border bg-white">
        <div id="swagger-ui" />
      </div>
    </div>
  );
}
