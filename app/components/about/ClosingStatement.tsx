import { ArrowRight } from "lucide-react";

export default function ClosingStatement() {
    return (
        <section className="bg-pink-800 text-white p-12 rounded-lg text-center shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-full bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

            <h3 className="text-3xl md:text-5xl font-black mb-6 tracking-tighter relative z-10">
                Join the Circle
            </h3>

            <p className="text-xl text-white/70 max-w-2xl mx-auto mb-10 font-medium relative z-10">
                Philosophy is not just an academic pursuit; it is a way of life. Begin
                your journey toward wisdom today.
            </p>

            <div className="flex flex-wrap justify-center gap-4 relative z-10">
                <button className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:scale-105 transition-all shadow-xl flex items-center gap-2">
                    Get Started
                    <ArrowRight size={20} />
                </button>
            </div>
        </section>
    );
}
