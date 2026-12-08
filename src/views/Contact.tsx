'use client';

import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { contactApi } from '@/lib/api';
import { CheckCircle, Mail, MapPin, Phone, Send, ChevronRight, Home, Building2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import locJson from '@/data/pg-locations.json';
import { motion, AnimatePresence } from 'framer-motion';

type Audience = 'renter' | 'owner';

// Bangalore areas only (Hyderabad / Pune areas are handled by their own city pages),
// with duplicate names for the same place removed (Ulsoor = Halasuru).
const NON_BANGALORE = new Set(['hafeezpet', 'gachibowli', 'nanakramguda', 'kondapur', 'viman-nagar']);
const DUPLICATE_AREAS = new Set(['ulsoor', 'koramangala-1st-block']);
const AREA_OPTIONS = locJson
    .filter((loc) => !NON_BANGALORE.has(loc.slug) && !DUPLICATE_AREAS.has(loc.slug))
    .map((loc) => loc.name)
    .sort((a, b) => a.localeCompare(b));

export default function Contact() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        location: '',
        property_type: '',
        units: '',
        current_occupancy: '',
        monthly_revenue: '',
        uses_brokers: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [audience, setAudience] = useState<Audience>('renter');

    // /contact-us?type=owner opens the owner form (used by "List your property" links).
    useEffect(() => {
        const type = new URLSearchParams(window.location.search).get('type');
        if (type === 'owner') setAudience('owner');
    }, []);

    const isOwner = audience === 'owner';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        if (formData.phone.length < 10) {
            setError('Phone number must be at least 10 digits');
            setLoading(false);
            return;
        }

        try {
            const submissionData = {
                ...formData,
                source: isOwner ? 'Website - Contact (Owner)' : 'Website - Contact (Renter)',
            };
            await contactApi.submitContactForm(submissionData);

            const w = window as any;
            w.dataLayer = w.dataLayer || [];
            function gtagTracker(..._args: any[]) { w.dataLayer.push(arguments); }
            gtagTracker('js', new Date());
            gtagTracker('config', 'AW-11313350010');

            if (typeof w.gtag_report_conversion === 'function') {
                w.gtag_report_conversion();
            }

            setSuccess(true);
            setFormData({ name: '', phone: '', email: '', location: '', property_type: '', units: '', current_occupancy: '', monthly_revenue: '', uses_brokers: '', message: '' });
            setTimeout(() => setSuccess(false), 5000);
        } catch (err: any) {
            setError(err.message || 'Failed to send message. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-page min-h-screen font-sans selection:bg-blush-100 selection:text-ink">
            <Navbar />

            <main className="pb-24">
                {/* ─── Hero Section ─── */}
                <section className="relative pt-32 md:pt-40 pb-16 md:pb-24">
                    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center">
                            <h1 className="type-h1 text-ink mb-6">Contact MakeMyStay</h1>

                            <p className="text-lg md:text-xl text-slate max-w-2xl mx-auto leading-relaxed font-medium">
                                Looking for a PG or flat, or want to list your property? Call, WhatsApp or send us a
                                message and our Bangalore team will get back to you.
                            </p>

                            <div
                                role="tablist"
                                aria-label="Who is contacting us"
                                className="mt-8 inline-flex rounded-full border border-line bg-white p-1"
                            >
                                {([
                                    { id: 'renter', label: "I'm looking for a place", icon: Home },
                                    { id: 'owner', label: 'I own a property', icon: Building2 },
                                ] as const).map(({ id, label, icon: Icon }) => (
                                    <button
                                        key={id}
                                        type="button"
                                        role="tab"
                                        aria-selected={audience === id}
                                        onClick={() => setAudience(id)}
                                        className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors min-h-[44px] ${
                                            audience === id ? 'bg-red text-white' : 'text-slate hover:text-ink'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" aria-hidden />
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                        
                        {/* ─── LEFT: Contact Channels ─── */}
                        <div className="lg:col-span-4 space-y-6">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="space-y-6"
                            >
                                <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.1)] hover:shadow-[0_40px_80px_-25px_rgba(15,23,42,0.15)] transition-all group">
                                    <div className="w-14 h-14 rounded-2xl bg-brand-red/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                        <Phone className="w-6 h-6 text-brand-red" />
                                    </div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Phone &amp; WhatsApp</p>
                                    <h3 className="text-2xl font-black text-slate-900 mb-4">Talk to our team</h3>
                                    <p className="text-slate-500 text-sm font-medium mb-6">Help with finding a room, booking a visit, or listing your property.</p>
                                    <a href="tel:+918150099911" className="inline-flex items-center gap-2 text-brand-red font-black text-lg hover:gap-3 transition-all">
                                        +91 81500 99911
                                        <ChevronRight className="w-5 h-5" />
                                    </a>
                                </div>

                                <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.1)] hover:shadow-[0_40px_80px_-25px_rgba(15,23,42,0.15)] transition-all group">
                                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                        <Mail className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Email</p>
                                    <h3 className="text-2xl font-black text-slate-900 mb-4">Write to us</h3>
                                    <p className="text-slate-500 text-sm font-medium mb-6">Questions about a listing, a payment, or a partnership.</p>
                                    <a href="mailto:connect@makemystay.ai" className="text-blue-600 font-black text-lg hover:underline">
                                        connect@makemystay.ai
                                    </a>
                                </div>

                                <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.1)] hover:shadow-[0_40px_80px_-25px_rgba(15,23,42,0.15)] transition-all group">
                                    <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                        <MapPin className="w-6 h-6 text-white" />
                                    </div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Office</p>
                                    <h3 className="text-2xl font-black text-slate-900 mb-4">Bangalore office</h3>
                                    <address className="not-italic text-slate-500 text-sm font-medium mb-6 leading-relaxed">
                                        1142, 6th Main Rd, 7th Sector, <br />
                                        HSR Layout, Bengaluru, 560102
                                    </address>
                                    <a 
                                        href="https://www.google.com/maps/search/1142,+6th+Main+Rd,+7th+Sector,+HSR+Layout,+Bengaluru,+Karnataka+560102"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-slate-900 font-black text-sm uppercase tracking-widest flex items-center gap-2 hover:text-brand-red transition-colors"
                                    >
                                        View on Maps <ChevronRight className="w-4 h-4" />
                                    </a>
                                </div>
                            </motion.div>
                        </div>

                        {/* ─── RIGHT: Conversion Form ─── */}
                        <div className="lg:col-span-8">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="bg-white rounded-[3rem] border border-slate-100 shadow-[0_50px_100px_-20px_rgba(15,23,42,0.15)] overflow-hidden"
                            >
                                <div className="p-8 md:p-16">
                                    <div className="mb-10">
                                        <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-2">
                                            {isOwner ? 'List your property with us' : 'Tell us what you are looking for'}
                                        </h2>
                                        <p className="text-slate-500 font-medium text-base md:text-lg">
                                            {isOwner
                                                ? 'Share a few details and our onboarding team will call you back.'
                                                : 'Share your area and budget and we will send you matching verified listings.'}
                                        </p>
                                    </div>

                                    <AnimatePresence>
                                        {success && (
                                            <motion.div 
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mb-10 p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100 flex items-center gap-4"
                                            >
                                                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-sm">
                                                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                                                </div>
                                                <div>
                                                    <p className="font-black text-emerald-900 tracking-tight">Message received</p>
                                                    <p className="text-emerald-700/80 text-sm font-medium">Thanks! Our team will call or WhatsApp you shortly.</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <label htmlFor="name" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">Full Name</label>
                                            <input type="text" id="name" value={formData.name} onChange={handleChange} required
                                                className="w-full h-16 px-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 placeholder:text-slate-300"
                                                placeholder="Enter name" />
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <label htmlFor="phone" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">Phone Number</label>
                                            <input type="tel" id="phone" value={formData.phone} onChange={handleChange} required
                                                className="w-full h-16 px-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 placeholder:text-slate-300"
                                                placeholder="+91 XXXXX XXXXX" />
                                        </div>

                                        <div className="md:col-span-2 space-y-2">
                                            <label htmlFor="email" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">{isOwner ? 'Email' : 'Email (optional)'}</label>
                                            <input type="email" id="email" value={formData.email} onChange={handleChange} required={isOwner}
                                                className="w-full h-16 px-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 placeholder:text-slate-300"
                                                placeholder="you@example.com" />
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="location" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">{isOwner ? 'Property location' : 'Preferred area'}</label>
                                            <div className="relative">
                                                <select id="location" value={formData.location} onChange={handleChange} required
                                                    className="w-full h-16 px-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 appearance-none cursor-pointer">
                                                    <option value="" disabled>Select area</option>
                                                    {AREA_OPTIONS.map((name) => (
                                                        <option key={name} value={name}>{name}</option>
                                                    ))}
                                                    <option value="Other">Other / not sure</option>
                                                </select>
                                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <ChevronRight className="w-5 h-5 text-slate-300 rotate-90" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label htmlFor="property_type" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">{isOwner ? 'Property type' : 'Looking for'}</label>
                                            <div className="relative">
                                                <select id="property_type" value={formData.property_type} onChange={handleChange} required
                                                    className="w-full h-16 px-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 appearance-none cursor-pointer">
                                                    <option value="" disabled>Select Type</option>
                                                    <option value="PG">PG / Hostel</option>
                                                    <option value="1RK">1RK</option>
                                                    <option value="1BHK">1BHK</option>
                                                    <option value="2BHK">2BHK</option>
                                                    <option value="3BHK">3BHK</option>
                                                    {isOwner && <option value="4BHK">4BHK</option>}
                                                    {isOwner && <option value="Villa">Villa / Bungalow</option>}
                                                </select>
                                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none">
                                                    <ChevronRight className="w-5 h-5 text-slate-300 rotate-90" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="md:col-span-2 space-y-2">
                                            <label htmlFor="message" className="text-xs font-bold uppercase tracking-[0.15em] text-slate-500 ml-1">Notes (Optional)</label>
                                            <textarea id="message" rows={4} value={formData.message} onChange={handleChange}
                                                className="w-full p-6 rounded-2xl bg-slate-50 border-2 border-transparent focus:border-brand-red focus:bg-white transition-all outline-none font-bold text-slate-900 placeholder:text-slate-300 resize-none"
                                                placeholder={isOwner ? 'Number of rooms or units, current occupancy, anything else…' : 'Budget, move-in date, gender preference, food, office location…'}
                                            ></textarea>
                                        </div>

                                        {error && (
                                            <p className="md:col-span-2 text-sm font-semibold text-red-600" role="alert">
                                                {error}
                                            </p>
                                        )}
                                        <div className="md:col-span-2 pt-4">
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="group w-full h-16 bg-red hover:bg-red-hover text-white rounded-[10px] transition-colors disabled:opacity-70"
                                            >
                                                <div className="flex items-center justify-center gap-3">
                                                    <span className="text-white text-sm font-semibold uppercase tracking-[0.16em]">
                                                        {loading ? 'Sending…' : isOwner ? 'Request a call back' : 'Send enquiry'}
                                                    </span>
                                                    <Send className="w-5 h-5 text-white transition-transform group-hover:translate-x-1" />
                                                </div>
                                            </button>
                                        </div>

                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
