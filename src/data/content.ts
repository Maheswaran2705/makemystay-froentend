import {
    Users, TrendingUp, BarChart3, ShieldCheck, Zap,
    UserCheck, Star, Activity
} from 'lucide-react';

export const navigationLinks = [
    'Home', 'About Us'
];

export const heroStats = [
    { label: "Conversion Rate", value: "4x", icon: TrendingUp },
    { label: "Lower CAC", value: "41%", icon: BarChart3 },
    { label: "More Leads", value: "3.2x", icon: Users },
    { label: "NPS Score", value: "87%", icon: Star },
];

export const aboutCards = [
    {
        title: "AI-Native OS",
        desc: "Built from the ground up to automate complex rental operations without human intervention.",
        icon: Activity
    },
    {
        title: "Mission Driven",
        desc: "Committed to eliminating broker commissions and transparency gaps in the rental market.",
        icon: ShieldCheck
    },
    {
        title: "First-Mover Edge",
        desc: "Focused on Bangalore PGs and rentals, with listings checked by our own team.",
        icon: Zap
    },

];

export const problemCards = [
    {
        title: "High Broker Costs",
        desc: "Broker commissions on every new tenant eat into the margin of each bed you fill.",
        val: "₹",
        theme: "red"
    },
    {
        title: "Lost Leads",
        desc: "Enquiries go cold when nobody replies quickly or follows up after a visit.",
        icon: Users,
        theme: "orange"
    },
    {
        title: "No Intelligence",
        desc: "Without your own enquiry data it is hard to know what to charge or what tenants want.",
        icon: BarChart3,
        theme: "purple"
    }
];

export const solutionFeatures = [
    {
        icon: TrendingUp,
        title: "Always-On Demand Generation",
        desc: "Multi-channel lead generation",
        text: "Your property gets a verified listing on MakeMyStay with real photos, and we promote it to renters searching in your area.",
        stats: "Verified listing with real photos",
        color: "from-emerald-500 to-emerald-600"
    },
    {
        icon: UserCheck,
        title: "24/7 AI Sales Agent",
        desc: "Instant response & qualification",
        text: "Enquiries are answered on WhatsApp and phone, visits are scheduled for you, and leads are followed up.",
        stats: "Visits booked for you",
        color: "from-blue-500 to-blue-600"
    },
    {
        icon: BarChart3,
        title: "Revenue Intelligence",
        desc: "Dynamic pricing & insights",
        text: "See how your rent compares with other live listings in your area, using MakeMyStay's own listing data.",
        stats: "Area rent comparisons",
        color: "from-purple-500 to-purple-600"
    },
    {
        icon: ShieldCheck,
        title: "Full Ownership",
        desc: "Your data, your customers",
        text: "Tenants deal with you directly and you keep the enquiry details — no broker in between.",
        stats: "You keep your tenant data",
        color: "from-orange-500 to-orange-600"
    }
];

export const comparisonData = [
    { label: "Monthly Cost", b: "₹30-60K/tenant", l: "₹5-10K + Comm", c: "₹10-15K", m: "₹3-5K" },
    { label: "Lead Ownership", b: "No", l: "Partial", c: "Yes", m: "Full" },
    { label: "24/7 Availability", b: "Manual", l: "Limited", c: "Manual", m: "AI-Powered" },
    { label: "Rental Intelligence", b: "None", l: "Basic", c: "Limited", m: "AI-Optimized" },
];

export const caseStudyStats = [
    { value: "3.4x", label: "Qualified Leads" },
    { value: "18%", label: "Conversion Rate" },
    { value: "45%", label: "CAC Reduction" },
    { value: "94%", label: "Occupancy" },
];
