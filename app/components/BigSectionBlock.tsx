interface BigSectionBlockProps {
    title: string;
    color: string;
    description: string;
}

export default function BigSectionBlock({title, color, description}: BigSectionBlockProps) {
    return (
    <div className = "w-full ">
        <div className = "w-full min-h-[400px] px-4 md:px-6 lg:px-16 py-4 md:py-8 lg:py-14" style = {{ backgroundColor: color }}>
            <h2 className = "pt-[90px] text-white"> {title} </h2>
            <div className = "mb-[32px]">
                <p className = "text-white"> {description} </p>
            </div>
        </div>
    </div>
    )
}