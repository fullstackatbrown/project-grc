"use client"
import {useState} from "react";

interface QuestionAnswerProps {
    question: string;
    answer: string;
}

export default function QuestionAnswer({question, answer}: QuestionAnswerProps) {
    const[isOpen, setIsOpen] = useState(false);

    return (
        <div className = "w-full py-4" style = {{ backgroundColor: "#F5F5F5" }}>
            <div className = "w-full min-h-[100px] flex items-center" >
                <h3 className = "ml-10"> {question} </h3>
                <button 
                    onClick={() => setIsOpen(!isOpen)} 
                    className = "cursor-pointer text-[40px] ml-auto mr-10 font-black">
                    {isOpen ? "-" : "+"}
                </button>

            </div>

            <div className = "py-2">
                {isOpen && (
                <div className = "mt-2">
                    <p className = "ml-10 text-italics"> {answer} </p>
                </div>
            )}

            </div>
        </div>
    )
}