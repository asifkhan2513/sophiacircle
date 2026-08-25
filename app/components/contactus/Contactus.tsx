"use client";

import {
  MapPin,
  Mail,
  Phone,
  Send,
} from "lucide-react";

export default function ContactUs() {
  return (
    <section className="w-full py-2 md:py-4">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        {/* Main Contact Container - Using Website Glass style with border shadow */}
        <div className="glass relative overflow-hidden rounded-[2.5rem] p-6 sm:p-8 md:p-10 lg:p-12 border-2 border-black shadow-[8px_8px_0px_0px_#1a2a2a]">
          <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] items-start">

            {/* ========================================= */}
            {/* LEFT SIDE - CONTACT DETAILS */}
            {/* ========================================= */}

            <div className="flex flex-col justify-between text-black gap-8">

              {/* Heading */}
              <div className="max-w-xl">
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-black/50">
                  Sophia Circle
                </p>

                <h1 className="text-4xl font-black tracking-tight leading-tight md:text-5xl text-black">
                  Connect With
                  <br />
                  Our Circle
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-black/70 md:text-base font-medium">
                  Have questions about our philosophical discussions, upcoming meetings, or want to collaborate? Reach out to us. We reflect on every query.
                </p>
              </div>

              {/* Contact Information */}
              <div className="flex flex-col gap-6 mt-2">

                {/* Location */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-black/5 rounded-2xl text-black/70">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight uppercase text-black mb-1">
                      Location
                    </h3>
                    <p className="text-sm leading-relaxed text-black/70 font-medium">
                      Lucknow, Uttar Pradesh
                      <br />
                      India, 226025
                    </p>
                  </div>
                </div>

                {/* Contact */}
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-black/5 rounded-2xl text-black/70">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tight uppercase text-black mb-1">
                      Contact
                    </h3>
                    <div className="flex flex-col gap-1.5 text-sm font-medium text-black/70">
                      <a 
                        href="mailto:asifkhan251301@gmail.com" 
                        className="transition hover:text-black hover:underline"
                      >
                        asifkhan251301@gmail.com
                      </a>
                      <a 
                        href="tel:+911234567890" 
                        className="flex items-center gap-1.5 transition hover:text-black hover:underline"
                      >
                        <Phone size={14} className="inline opacity-65" />
                        +91 1234567890
                      </a>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* ========================================= */}
            {/* RIGHT SIDE - FORM */}
            {/* ========================================= */}

            <div className="rounded-3xl bg-white p-6 text-black border-2 border-black shadow-[6px_6px_0px_0px_#1a2a2a] md:p-8">

              <div className="mb-6">
                <h2 className="text-2xl font-black tracking-tight md:text-3xl">
                  Send a Message
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-black/50 font-medium">
                  We look forward to hearing from you.
                </p>
              </div>

              <form className="space-y-5">

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 text-black" htmlFor="email-input">
                    Email Address
                  </label>
                  <input
                    id="email-input"
                    type="email"
                    required
                    placeholder="example@gmail.com"
                    className="h-12 w-full bg-black/5 rounded-2xl px-5 text-sm outline-none transition-all placeholder:text-black/40 focus:ring-2 focus:ring-black border-none font-medium text-black"
                  />
                </div>

                {/* Message */}
                <div className="space-y-2">
                  <label className="text-sm font-bold ml-1 text-black" htmlFor="message-input">
                    Message
                  </label>
                  <textarea
                    id="message-input"
                    placeholder="Enter your message..."
                    required
                    rows={5}
                    className="w-full resize-none bg-black/5 rounded-2xl px-5 py-4 text-sm outline-none transition-all placeholder:text-black/40 focus:ring-2 focus:ring-black border-none font-medium text-black"
                  />
                </div>
                {/* Consent checkbox removed as requested */}

                {/* Submit */}
                <button
                  type="submit"
                  className="w-full py-4 bg-black text-white font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl hover:shadow-black/10 cursor-pointer"
                >
                  Submit Message
                  <Send size={16} />
                </button>

              </form>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}