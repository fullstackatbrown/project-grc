interface BigSectionBlockProps {
    title: string;
    color: string;
    description: string;
}

export default function BigSectionBlock({title, color, description}: BigSectionBlockProps) {
    return (
    <div className = "w-full ">
        <div className = "w-[800px] min-h-[400px] ml-4 mt-[100px]" style = {{ backgroundColor: color }}>
            <h2 className = "ml-10 pt-30 text-white"> {title} </h2>
            <div className = "w-full ml-10 mb-[32px]">
                <p className = "text-white"> {description} </p>
            </div>
        </div>
    </div>
    )
}