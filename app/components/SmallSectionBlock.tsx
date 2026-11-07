interface SmallSectionBlockProps {
    title: string;
    color: string;
    description: string;
}

export default function SmallSectionBlock({title, color, description}: SmallSectionBlockProps) {
    return (
    <div className = "w-full ">
        <div className = "w-full min-h-[200px] flex items-center justify-center" style = {{ backgroundColor: color }}>
            <h3 className = "text-white"> {title} </h3>
        </div>

        <div className = "w-full mt-10">
            <p> {description} </p>
         </div>
    </div>
    )
}