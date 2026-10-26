interface MemberCardProps {
  name: string;
  role: string;
  classYear: string;
  image: string;
}

export default function MemberCard({name, role, classYear, image}: MemberCardProps) {
  return (
    <div className = "group relative mx-auto w-full max-w-[250px] pt-5">
        <div className = "relative aspect-[3/3.5] overflow-hidden bg-[#737373]">
            <img src={image} alt={"Photo of " + name} className = "h-full w-full object-cover transition-transform duration-300 group-hover:scale-100"/>
        </div>
      
        <div className="absolute bottom-2 right-2 z-10 ml-auto w-[70%] bg-[#D8D8D8] px-2 py-3 text-center shadow-sm">
            <h3 className="text-sm font-bold text-black">
            {name}
            </h3>

            <p className="text-xs text-gray-800">
            {role}
            </p>

            <p className="text-xs text-gray-600">
            {classYear}
            </p>
        </div>
    </div>
  )
}