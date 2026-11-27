"use client";

import { useEffect, useRef, useState } from "react";
import AccentLine from "../../components/AccentLine";
import SpecularButton from "../../components/reactbits/SpecularButton";
import { processSteps } from "../data";
import Timeline from "../../components/Timeline"; 


export default function OurProcess() {
  return (
    <section>
    <div>
       <Timeline steps = {{
          fall: [
            { month: "September", title: "Introductory Meeting", subtitle: "with Project Lead & Team" },
            { month: "September", title: "Research Kickoff", subtitle: "Scoping and literature Review" },
            { month: "October", title: "Data Collection", subtitle: "Interview and analysis" },
            { month: "October", title: "Midterm Check-In", subtitle: "with client" },
            { month: "November", title: "Drafting Recommendations", subtitle: "Internal review" },
            { month: "December", title: "Final Presentation of Recommendations", subtitle: "to client" },
            ],
          spring: [
            { month: "February", title: "Introductory Meeting", subtitle: "with Project Lead" },
            { month: "February", title: "Project Scoping", subtitle: "Aligning on deliverables" },
            { month: "March", title: "Fieldwork", subtitle: "Research and synthesis" },
            { month: "March", title: "Midterm Check-In", subtitle: "with client" },
            { month: "April", title: "Report Writing", subtitle: "Peer review" },
            { month: "May", title: "Final Presentation of Recommendations", subtitle: "to client"},
        ]}} title = "Our Process" color = "#112F65" />
                              
    </div>
  
  </section>

  )

}