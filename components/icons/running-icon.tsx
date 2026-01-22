import { type SVGProps } from "react";

interface RunningIconProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export function RunningIcon({ size = 24, className, ...props }: RunningIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Head */}
      <circle cx="17" cy="4" r="2" />
      {/* Body - diagonal showing forward lean */}
      <path d="M15 7L11 13" />
      {/* Front arm reaching forward */}
      <path d="M15 8L18 11" />
      {/* Back arm */}
      <path d="M13 10L8 9" />
      {/* Front leg - bent at knee */}
      <path d="M11 13L8 17L6 20" />
      {/* Back leg - extended behind */}
      <path d="M11 13L15 17L18 20" />
    </svg>
  );
}
