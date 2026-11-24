import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function BlockWrapper({ children }: Props) {
  return (
    <div className="scroll-revealed" data-tailwind-block-wrapper="true" style={{ display: "contents" }}>
      {children}
    </div>
  );
}
