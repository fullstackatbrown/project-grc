"use client"
import {useState} from "react";

interface QuestionAnswerProps {
    question: string;
    answer: string;
}

export default function QuestionAnswer({question, answer}: QuestionAnswerProps) {
    const[isOpen, setIsOpen] = useState(false);

    return (
        <button className = "cursor-pointer w-full py-4 text-left" style = {{ backgroundColor: "#F5F5F5" }} onClick={() => setIsOpen(!isOpen)}>
            <div className = "w-full min-h-[100px] flex items-center gap-4 px-2 sm:px-4 md:px-6" >
                <h3 className = "ml-10"> {question} </h3>
                <h3
                    className = "shrink-0 text-[30px] ml-auto mr-10 font-black">
                    {isOpen ? "-" : "+"}
                </h3>

            </div>

            <div className = "py-2 px-2 sm:px-4 md:px-6">
                {isOpen && (
                <div className = "mt-2">
                    <p className = "ml-10 italic text-left"> {answer} </p>
                </div>
            )}

            </div>
        </button>
    )
}