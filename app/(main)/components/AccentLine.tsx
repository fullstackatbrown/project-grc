interface AccentLineProps {
    color: string;
}

export default function AccentLine({ color }: AccentLineProps) {
    return (
        <div
            className="w-25 h-1 mb-8 md:mb-15 ml-1"
            style={{ backgroundColor: color }}
        />
    );
}
