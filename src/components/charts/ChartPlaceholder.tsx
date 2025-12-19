import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartPlaceholderProps {
  title: string;
  description: string;
  metric?: string;
}

export function ChartPlaceholder({
  title,
  description,
  metric,
}: ChartPlaceholderProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent>
        <div className="flex h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-muted-foreground/30 bg-muted/20 px-4 text-center text-sm text-muted-foreground">
          <p className="font-medium">No data yet</p>
          {metric && (
            <p className="mt-2 text-3xl font-bold text-primary">{metric}</p>
          )}
          <p className="mt-2 max-w-[200px] text-xs">
            This chart will fill in as you log moments
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

