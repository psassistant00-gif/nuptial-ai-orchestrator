import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle, Phone, Calendar, MapPin, Users, Star, ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const WHATSAPP_NUMBER = "919999999999"; // Replace with actual PSPL WhatsApp number
const RAZORPAY_LINK = "#payment"; // Replace with actual Razorpay link

interface CaptureForm {
  name: string;
  phone: string;
  email?: string;
  weddingDate?: string;
  guestCount?: string;
  destination?: string;
  budget?: string;
}

const BUDGET_OPTIONS = [
  "Under ₹10 Lakhs",
  "₹10–25 Lakhs",
  "₹25–50 Lakhs",
  "₹50 Lakhs–1 Crore",
  "₹1–3 Crore",
  "₹3 Crore+",
];

const DELIVERABLES = [
  "Wedding Intelligence Report — venue, vendor & budget analysis",
  "Custom Budget Breakdown — realistic cost map for your wedding",
  "Venue Shortlist — 3–5 curated recommendations with pros/cons",
  "Risk Areas — hidden costs and timelines most couples miss",
  "90-day Wedding Roadmap — step-by-step planning calendar",
  "Planning Proposal — tailored PSPL engagement offer",
];

const INCLUDES = [
  "60-minute deep-dive strategy call on Google Meet",
  "Pre-session wedding questionnaire",
  "Full written consultation report (PDF)",
  "Priority WhatsApp access for 7 days post-session",
];

const FAQS = [
  {
    q: "How is this different from a free consultation?",
    a: "This is a paid strategic engagement. You receive a written report, a budget map, venue recommendations, and a 90-day roadmap — not just a conversation. Clients who book this are serious, and so are we.",
  },
  {
    q: "Is the ₹50,000 adjustable toward planning?",
    a: "Yes. If you proceed with PSPL as your planner, the session fee is fully credited toward your planning retainer.",
  },
  {
    q: "When can I book?",
    a: "Sessions are available within 3–5 business days of payment. You will receive a calendar link immediately after confirmation.",
  },
  {
    q: "What if I'm still 1–2 years away from my wedding?",
    a: "That is actually the ideal time. Couples who plan early save 15–25% on venue and vendor costs.",
  },
];

export default function StrategySessionPage() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<CaptureForm>();

  const capture = useMutation({
    mutationFn: async (data: CaptureForm) => {
      const res = await fetch("/api/consultation/leads/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "landing_page" }),
      });
      if (!res.ok) throw new Error("Submission failed");
      return res.json();
    },
    onSuccess: () => setSubmitted(true),
    onError: () =>
      toast({ title: "Something went wrong", description: "Please try again or WhatsApp us directly.", variant: "destructive" }),
  });

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi PSPL, I'm interested in the Wedding Strategy Session. Please share details.")}`;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">
      {/* Header */}
      <header className="border-b border-[#2a2a2a] px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#c9a96e] rounded-full flex items-center justify-center text-black font-bold text-sm">P</div>
          <span className="text-[#c9a96e] font-semibold tracking-widest text-sm uppercase">PSPL Weddings</span>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm text-[#c9a96e] hover:text-white transition-colors"
        >
          <MessageCircle size={16} />
          WhatsApp Us
        </a>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="inline-block border border-[#c9a96e]/30 rounded-full px-4 py-1 text-[#c9a96e] text-xs tracking-widest uppercase mb-6">
          Limited Availability — Book Now
        </div>
        <h1 className="text-4xl md:text-6xl font-light tracking-tight mb-6 leading-tight">
          Wedding Strategy Session™
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          One focused session. A complete picture of your wedding — what it will cost, where to hold it, and exactly how to plan it.
        </p>
        <div className="flex items-center justify-center gap-4 mb-10">
          <div className="text-4xl font-light text-[#c9a96e]">₹50,000</div>
          <div className="text-left text-sm text-gray-500">
            <div>One-time session fee</div>
            <div>Adjustable toward planning</div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#book">
            <Button className="bg-[#c9a96e] hover:bg-[#b8934a] text-black font-semibold px-8 py-3 text-base rounded-none">
              Book Your Session <ArrowRight size={16} className="ml-2" />
            </Button>
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="border-[#c9a96e]/40 text-[#c9a96e] hover:bg-[#c9a96e]/10 px-8 py-3 text-base rounded-none">
              <MessageCircle size={16} className="mr-2" /> Ask on WhatsApp
            </Button>
          </a>
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-10 text-gray-200">
          Who This Is For
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Calendar, text: "Couples who are 6–24 months from their wedding and want to plan strategically — not reactively." },
            { icon: MapPin, text: "Families planning a destination or multi-city wedding with complex venue and vendor decisions." },
            { icon: Users, text: "Anyone who has started getting quotes and realised they don't have the full picture yet." },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="border border-[#2a2a2a] p-6 bg-[#111]">
              <Icon size={24} className="text-[#c9a96e] mb-4" />
              <p className="text-gray-400 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What's included */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-10 text-gray-200">
          What's Included
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {INCLUDES.map((item, i) => (
            <div key={i} className="flex items-start gap-3 p-4 border border-[#2a2a2a] bg-[#111]">
              <Star size={16} className="text-[#c9a96e] mt-0.5 shrink-0" />
              <span className="text-gray-300 text-sm">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Deliverables */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-10 text-gray-200">
          Your Deliverables
        </h2>
        <div className="space-y-3">
          {DELIVERABLES.map((item, i) => (
            <div key={i} className="flex items-start gap-3 py-3 border-b border-[#1a1a1a]">
              <CheckCircle size={18} className="text-[#c9a96e] mt-0.5 shrink-0" />
              <span className="text-gray-300">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-10 text-gray-200">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-6 text-center">
          {[
            { step: "01", title: "Book & Pay", desc: "Submit your details below. Pay ₹50,000 via link or bank transfer." },
            { step: "02", title: "Questionnaire", desc: "Complete our pre-session form. Takes 10 minutes. Shapes the entire session." },
            { step: "03", title: "Strategy Call", desc: "60-minute session on Google Meet with your PSPL wedding strategist." },
            { step: "04", title: "Report & Plan", desc: "Receive your written report and roadmap within 48 hours." },
          ].map(({ step, title, desc }) => (
            <div key={step} className="p-4">
              <div className="text-[#c9a96e] text-3xl font-light mb-3">{step}</div>
              <div className="font-semibold text-white mb-2">{title}</div>
              <div className="text-gray-500 text-sm leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Payment section */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-8 text-gray-200">Payment</h2>
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <a href={RAZORPAY_LINK} className="block border border-[#c9a96e]/40 p-6 bg-[#111] hover:bg-[#1a1a1a] transition-colors text-center">
            <Phone size={24} className="text-[#c9a96e] mx-auto mb-3" />
            <div className="font-semibold text-white mb-1">Pay Online</div>
            <div className="text-gray-500 text-sm">UPI · Cards · Net Banking</div>
            <div className="mt-4 text-[#c9a96e] text-sm font-medium">Pay ₹50,000 →</div>
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block border border-[#2a2a2a] p-6 bg-[#111] hover:bg-[#1a1a1a] transition-colors text-center">
            <MessageCircle size={24} className="text-[#c9a96e] mx-auto mb-3" />
            <div className="font-semibold text-white mb-1">Bank Transfer / UPI</div>
            <div className="text-gray-500 text-sm">WhatsApp us for account details</div>
            <div className="mt-4 text-[#c9a96e] text-sm font-medium">WhatsApp Us →</div>
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-[#1a1a1a]">
        <h2 className="text-2xl font-light tracking-wide text-center mb-10 text-gray-200">Questions</h2>
        <div className="space-y-6">
          {FAQS.map(({ q, a }, i) => (
            <div key={i} className="border-b border-[#1a1a1a] pb-6">
              <div className="font-semibold text-white mb-2">{q}</div>
              <div className="text-gray-400 text-sm leading-relaxed">{a}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Lead capture form */}
      <section id="book" className="max-w-2xl mx-auto px-6 py-16 border-t border-[#1a1a1a]">
        <h2 className="text-3xl font-light tracking-wide text-center mb-3 text-gray-200">
          Reserve Your Session
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          Submit your details. Our team will confirm availability and send payment instructions within 4 hours.
        </p>

        {submitted ? (
          <div className="border border-[#c9a96e]/30 bg-[#c9a96e]/5 p-8 text-center">
            <CheckCircle size={40} className="text-[#c9a96e] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">We've received your request.</h3>
            <p className="text-gray-400 text-sm mb-6">
              Our team will contact you within 4 hours to confirm your session and share payment details.
            </p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button className="bg-[#c9a96e] hover:bg-[#b8934a] text-black font-semibold rounded-none">
                <MessageCircle size={16} className="mr-2" /> Continue on WhatsApp
              </Button>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit((data) => capture.mutate(data))} className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Full Name *</Label>
                <Input
                  {...register("name", { required: true })}
                  placeholder="Your name"
                  className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 rounded-none focus:border-[#c9a96e]"
                />
              </div>
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">WhatsApp Number *</Label>
                <Input
                  {...register("phone", { required: true })}
                  placeholder="+91 98765 43210"
                  className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 rounded-none focus:border-[#c9a96e]"
                />
              </div>
            </div>

            <div>
              <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Email</Label>
              <Input
                {...register("email")}
                type="email"
                placeholder="your@email.com"
                className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 rounded-none focus:border-[#c9a96e]"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Approximate Wedding Date</Label>
                <Input
                  {...register("weddingDate")}
                  type="date"
                  className="bg-[#111] border-[#2a2a2a] text-white rounded-none focus:border-[#c9a96e]"
                />
              </div>
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Approx. Guest Count</Label>
                <Input
                  {...register("guestCount")}
                  type="number"
                  placeholder="e.g. 250"
                  className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 rounded-none focus:border-[#c9a96e]"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Preferred Destination / City</Label>
                <Input
                  {...register("destination")}
                  placeholder="e.g. Udaipur, Goa, Delhi"
                  className="bg-[#111] border-[#2a2a2a] text-white placeholder:text-gray-600 rounded-none focus:border-[#c9a96e]"
                />
              </div>
              <div>
                <Label className="text-gray-400 text-xs uppercase tracking-widest mb-2 block">Budget Range</Label>
                <Select onValueChange={(val) => setValue("budget", val)}>
                  <SelectTrigger className="bg-[#111] border-[#2a2a2a] text-white rounded-none focus:border-[#c9a96e]">
                    <SelectValue placeholder="Select range" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#111] border-[#2a2a2a]">
                    {BUDGET_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt} className="text-white hover:bg-[#1a1a1a]">{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(errors.name || errors.phone) && (
              <p className="text-red-400 text-sm">Name and WhatsApp number are required.</p>
            )}

            <Button
              type="submit"
              disabled={capture.isPending}
              className="w-full bg-[#c9a96e] hover:bg-[#b8934a] text-black font-semibold py-4 text-base rounded-none"
            >
              {capture.isPending ? "Submitting..." : "Request My Session →"}
            </Button>

            <p className="text-gray-600 text-xs text-center">
              Our team will contact you within 4 hours. No payment is collected through this form.
            </p>
          </form>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] py-8 text-center text-gray-600 text-xs">
        <div className="text-[#c9a96e] font-semibold tracking-widest mb-2">PSPL WEDDINGS</div>
        <div>India's premium wedding planning studio</div>
      </footer>
    </div>
  );
}
