import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  href?: string;
  className?: string;
}

const sizes = {
  sm: { img: 28, text: "text-base" },
  md: { img: 36, text: "text-lg" },
  lg: { img: 48, text: "text-2xl" },
};

export function Logo({ size = "md", showText = true, href, className }: LogoProps) {
  const { img, text } = sizes[size];

  const content = (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo.png"
        alt="تسک‌فلو"
        width={img}
        height={img}
        className="object-contain"
        priority
      />
      {showText && <span className={cn("font-bold", text)}>تسک‌فلو</span>}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="flex items-center">
        {content}
      </Link>
    );
  }

  return content;
}
