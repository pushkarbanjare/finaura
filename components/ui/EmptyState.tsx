import { LucideIcon } from "lucide-react";
import { Button } from "./Button";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, description, actionLabel, onAction }: Props) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <Icon className="w-10 h-10 text-foreground/30 mb-3" />
      <p className="text-sm font-medium text-foreground/80">{title}</p>
      {description && <p className="text-xs text-foreground/50 mt-1">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}