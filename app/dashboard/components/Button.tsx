import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  primary: "bg-grc-navy text-white enabled:hover:bg-grc-navy-dark",
  secondary: "border border-grc-border bg-white text-grc-text enabled:hover:bg-grc-hover",
  danger:
    "border border-grc-red/35 bg-grc-red-tint text-grc-red enabled:hover:border-grc-red enabled:hover:bg-grc-red enabled:hover:text-white",
};

const SIZES = {
  md: "px-5 py-2.5 text-[13px]",
  sm: "px-3 py-1.5 text-xs",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
};

export default function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md leading-none font-bold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal-dark disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
