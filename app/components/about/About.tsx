import CorePillars from "./CorePillars";
import PhilosophySection from "./PhilosophySection";
import ClosingStatement from "./ClosingStatement";

export default function About() {
  return (
    <div className="space-y-20">
      <CorePillars />
      <PhilosophySection />
      <ClosingStatement />
    </div>
  );
}