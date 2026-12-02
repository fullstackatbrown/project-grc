import Timeline from "../../components/Timeline";
import { processSteps } from "../data";

export default function OurProcess() {
  return (
    <div className="py-16 lg:py-24">
      <Timeline steps={processSteps} title="Our process" accent="navy" fadeEdges />
    </div>
  );
}
