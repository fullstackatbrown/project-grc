import Timeline from "../../components/Timeline";
import { processSteps } from "../data";

export default function OurProcess() {
  return (
    <Timeline steps={processSteps} title="Our process" accent="navy" fadeEdges />
  );
}
