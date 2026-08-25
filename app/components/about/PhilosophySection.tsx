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

                <AboutCard
                    icon={<Compass size={24} />}
                    title="Free Will"
                    description="Examining the tension between biological determinism and the capacity for conscious choice. Are we the authors of our own stories?"
                />

                <AboutCard
                    icon={<Sparkles size={24} />}
                    title="Meaning of Life"
                    description="Moving beyond nihilism to discover how purpose can be constructed through connection, contribution, and intellectual mastery."
                />

                <AboutCard
                    icon={<Scale size={24} />}
                    title="Ethics"
                    description="A rigorous study of right and wrong, focusing on virtue ethics and the practical application of moral principles in a complex world."
                />

                <AboutCard
                    icon={<Cpu size={24} />}
                    title="AI & Mind"
                    description="Investigating the philosophical implications of artificial intelligence. Can a machine truly think, or only simulate thought?"
                />

                <AboutCard
                    icon={<Sun size={24} />}
                    title="Eastern Philosophy"
                    description="Integrating the wisdom of the East—Taoism, Buddhism, and Vedanta—to find balance through mindfulness and non-attachment."
                />

                <AboutCard
                    icon={<Moon size={24} />}
                    title="Western Philosophy"
                    description="Leveraging the analytical rigor of Western traditions, from the pre-Socratics to modern existentialists like Camus and Nietzsche."
                />

            </div>
        </section>
    );
}