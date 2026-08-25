import {
    Activity,
    Brain,
    Heart,
    Compass,
    Sparkles,
    Scale,
    Cpu,
    Sun,
    Moon,
} from "lucide-react";

import AboutCard from "./AboutCard";

export default function PhilosophySection() {
    return (
        <section className="space-y-12">

            <div className="text-center max-w-2xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
                    Our Philosophical Framework
                </h2>

                <p className="text-black/50 font-medium italic">
                    &quot;An unexamined life is not worth living.&quot; — Socrates
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <AboutCard
                    icon={<Activity size={24} />}
                    title="Reality"
                    description="We explore the nature of the objective world versus subjective perception, investigating the underlying structures that define our existence."
                />

                <AboutCard
                    icon={<Brain size={24} />}
                    title="Consciousness"
                    description="Delving into the 'hard problem' of experience. We question how biological matter gives rise to the subjective feeling of being alive."
                />

                <AboutCard
                    icon={<Heart size={24} />}
                    title="Emotion"
                    description="Analyzing emotions not as mere impulses, but as high-level judgements of value and signals for deep-seated existential needs."
                />

             </div>
        </section>
    );
}