"use client";

import SpecularButton, { type SpecularButtonProps } from "./reactbits/SpecularButton";

const NAVY = "#112f65";
const WHITE = "#ffffff";

interface BrandButtonProps extends SpecularButtonProps {
    variant?: "solid" | "soft";
}

export default function BrandButton({ variant = "solid", ...props }: BrandButtonProps) {
    const solid = variant === "solid";
    return (
        <SpecularButton
            size="md"
            tint={NAVY}
            tintOpacity={solid ? 0.9 : 0.15}
            textColor={solid ? WHITE : NAVY}
            lineColor={solid ? WHITE : NAVY}
            baseColor={NAVY}
            {...props}
        />
    );
}
