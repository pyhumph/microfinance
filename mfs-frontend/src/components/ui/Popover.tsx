// filepath: /home/codeafrica/Desktop/microfinance-system/mfs-frontend/src/components/ui/Popover.tsx
import React from "react";
export function Popover({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
export function PopoverTrigger({ children }: { children: React.ReactNode }) {
  return <button>{children}</button>;
}
export function PopoverContent({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
