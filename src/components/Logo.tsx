import logo from "@/assets/logo-small.png.asset.json";
import { cn } from "@/lib/utils";

export function Logo({ className, size = 44 }: { className?: string; size?: number }) {
  return (
    <img
      src={logo.url}
      alt="The Dairy Co. logo"
      width={size}
      height={size}
      className={cn("rounded-full shadow-soft", className)}
    />
  );
}
