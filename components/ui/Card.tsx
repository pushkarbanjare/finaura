import { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`bg-surface border border-surface-border backdrop-blur-md rounded-card ${className}`}
      {...props}
    />
  );
}