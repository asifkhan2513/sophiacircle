import React from "react";

interface AboutCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
}

export default function AboutCard({
    icon,
    title,
    description,
}: AboutCardProps) {
    return (
        <div className="bg-white border-2 border-black p-8 rounded-lg shadow-xl hover:-translate-y-2 transition-transform duration-500">

            <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center text-white mb-6">
                {icon}
            </div>

            <h3 className="text-2xl font-black mb-4 uppercase tracking-tighter">
                {title}
            </h3>

            <p className="text-black/70 leading-relaxed font-medium">
                {description}
            </p>

        </div>
    );
}