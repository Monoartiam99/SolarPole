/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useLayoutEffect, RefObject } from 'react';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import logoImg from './assets/images/logo.png';
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { flushSync } from "react-dom";


import {
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Zap,
  Menu,
  X,
  Compass,
  BatteryCharging,
  CloudSun,
  BarChart3,
  Calculator,
  Star,
  Check,
  HelpCircle,
  Lightbulb,
  Leaf,
  DollarSign
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

// Custom types for Calculator and Analytics
interface Testimonial {
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  avatar: string;
}

interface FeatureItem {
  icon: any;
  title: string;
  description: string;
  metric: string;
  accent: string;
}

export default function App() {


  const [language, setLanguage] = useState<'en' | 'hi'>(() =>
    localStorage.getItem('solarpole-language') === 'hi' ? 'hi' : 'en'
  );
  const [translations, setTranslations] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/translations.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load translations: ${response.status}`);
        return response.json() as Promise<Record<string, string>>;
      })
      .then(setTranslations)
      .catch((error: unknown) => console.error(error));
  }, []);

  useEffect(() => {
    localStorage.setItem('solarpole-language', language);
    document.documentElement.lang = language;

    const reverseTranslations = Object.fromEntries(
      Object.entries(translations).map(([english, hindi]) => [hindi, english])
    );
    const currentTitle = document.title;
    document.title = language === 'hi'
      ? translations[currentTitle] ?? currentTitle
      : reverseTranslations[currentTitle] ?? currentTitle;
    const selfMutationNodes = new WeakSet<Node>();
    const applyTranslations = (root: Node = document.body) => {
      if (root.nodeType === Node.TEXT_NODE) {
        const textNode = root as Text;
        const currentText = textNode.textContent ?? '';
        const trimmedText = currentText.trim().replace(/\s+/g, ' ');
        const translatedText = language === 'hi'
          ? translations[trimmedText]
          : reverseTranslations[trimmedText];
        if (translatedText) {
          const leadingWhitespace = currentText.match(/^\s*/)?.[0] ?? '';
          const trailingWhitespace = currentText.match(/\s*$/)?.[0] ?? '';
          selfMutationNodes.add(textNode);
          textNode.textContent = `${leadingWhitespace}${translatedText}${trailingWhitespace}`;
        }
        return;
      }

      if (!(root instanceof Element)) return;
      const translateAttributes = (element: Element) => {
        for (const attribute of ['placeholder', 'title', 'aria-label']) {
          const value = element.getAttribute(attribute);
          if (!value) continue;
          const translatedValue = language === 'hi'
            ? translations[value]
            : reverseTranslations[value];
          if (translatedValue) element.setAttribute(attribute, translatedValue);
        }
      };
      translateAttributes(root);
      root.querySelectorAll('[placeholder], [title], [aria-label]').forEach(translateAttributes);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const currentText = textNode.textContent ?? '';
        const trimmedText = currentText.trim().replace(/\s+/g, ' ');
        const translatedText = language === 'hi'
          ? translations[trimmedText]
          : reverseTranslations[trimmedText];
        if (translatedText) {
          const leadingWhitespace = currentText.match(/^\s*/)?.[0] ?? '';
          const trailingWhitespace = currentText.match(/\s*$/)?.[0] ?? '';
          selfMutationNodes.add(textNode);
          textNode.textContent = `${leadingWhitespace}${translatedText}${trailingWhitespace}`;
        }
      }
    };

    applyTranslations();
    const observer = new MutationObserver((records) => {
      const ignoredNodes = new Set<Node>();
      for (const record of records) {
        if (record.type === 'characterData') {
          if (selfMutationNodes.has(record.target)) {
            ignoredNodes.add(record.target);
            continue;
          }
          applyTranslations(record.target);
        }
        record.addedNodes.forEach(applyTranslations);
      }
      ignoredNodes.forEach((node) => selfMutationNodes.delete(node));
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [language, translations]);

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme state: Day vs Night mode
  const [isDayMode, setIsDayMode] = useState(false);

const transitionRef = useRef<HTMLDivElement | null>(null);
const isAnimating = useRef(false);

 
// GSAP Crossfade + Color Morph Theme Toggle

const toggleTheme = () => {
  if (isAnimating.current) return;

  isAnimating.current = true;

  const nextMode = !isDayMode;

  gsap.timeline({
    onComplete: () => {
      isAnimating.current = false;
    },
  })
    // Smoothly fade the current theme
    .to("body", {
      opacity: 0.85,
      scrub: 1,
      duration: 0.3,
      ease: "power1.out",
    })

    // Change theme
    .call(() => {
      flushSync(() => {
        setIsDayMode(nextMode);
      });
    })

    // Fade into the new theme
    .to("body", {
      opacity: 1,
      duration: 0.5,
      scrub: 1,
      ease: "power1.inOut",
    });
};

  // Interactive states
  const [activeTab, setActiveTab] = useState<'summer' | 'winter' | 'spring' | 'autumn'>('summer');
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Custom interactive workflow simulator
  const [activeStep, setActiveStep] = useState(0);

  // Calculator form states
  const [monthlyBill, setMonthlyBill] = useState(180);
  const [sunlightHours, setSunlightHours] = useState(5.5); // avg peak hours
  const [roofArea, setRoofArea] = useState(450); // sq ft
  const [systemType, setSystemType] = useState<'grid-tied' | 'hybrid' | 'off-grid'>('hybrid');
  const [batteryStorage, setBatteryStorage] = useState(10); // kWh

  // Section Refs for Nav Highlighting or Scrolling
  const featuresRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const analyticsRef = useRef<HTMLDivElement>(null);
  const testimonialsRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const context = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-gsap="hero-eyebrow"]', { opacity: 0, y: 18, duration: 0.65 })
        .from('[data-gsap="hero-title"]', { opacity: 0, y: 28, duration: 0.9 }, '-=0.35')
        .from('[data-gsap="hero-description"]', { opacity: 0, y: 22, duration: 0.7 }, '-=0.55')
        .from('[data-gsap="hero-actions"]', { opacity: 0, y: 18, duration: 0.65 }, '-=0.45')
        .from('[data-gsap="hero-metrics"]', { opacity: 0, y: 24, duration: 0.8 }, '-=0.35');

      gsap.to('[data-gsap="hero-orb"]', {
        xPercent: 12,
        yPercent: 18,
        scale: 1.15,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      const progressBar = pageRef.current?.querySelector<HTMLElement>('[data-gsap-progress]');
      if (progressBar) {
        ScrollTrigger.create({
          trigger: document.body,
          start: 'top top',
          end: 'max',
          onUpdate: (self) => {
            progressBar.style.transform = `scaleX(${self.progress})`;
          },
        });
      }

      gsap.utils.toArray<HTMLElement>('[data-gsap-section]').forEach((section) => {
        const revealTargets = section.querySelectorAll<HTMLElement>('[data-gsap-reveal]');
        const cardTargets = section.querySelectorAll<HTMLElement>('[data-gsap-card]');

        if (revealTargets.length) {
          gsap.from(revealTargets, {
            opacity: 0,
            y: 45,
            duration: 0.85,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          });
        }

        if (cardTargets.length) {
          gsap.from(cardTargets, {
            opacity: 0,
            y: 55,
            scale: 0.96,
            duration: 0.75,
            stagger: 0.11,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          });
        }
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const scrollToSection = (ref: RefObject<HTMLDivElement | null>) => {
    setMobileMenuOpen(false);
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Testimonials list
  const testimonials: Testimonial[] = [
    {
      name: "Marcus Vance",
      role: "Director of Facilities",
      company: "Apex Tech Labs",
      quote: "SolarPole transformed our industrial campus operations. The telemetry integrations mapped with predictive local weather models let us feed surplus back to the grid during prime-time peak rates, cutting our overhead by 48%.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
    },
    {
      name: "Evelyn Sterling",
      role: "Sustainability Director",
      company: "Aether Grid Systems",
      quote: "The interactive ROI metrics and live weather analytics dashboard gave us the empirical confidence we needed. Highly recommend the hybrid storage systems.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
    },
    {
      name: "Daniel Alvarez",
      role: "Residential Architect",
      company: "Studio Alvarez",
      quote: "I integrate SolarPole's calculator output directly into every clean energy proposal. Their calculations are highly precise, and client satisfaction is absolute.",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
    }
  ];

  // Features list
  const features: FeatureItem[] = [
    {
      icon: Compass,
      title: "Intelligent Angle Tracking",
      description: "Dynamically tracks coordinates using celestial vectors to maximize photovoltaic absorption efficiency throughout every season.",
      metric: "+28% Yield",
      accent: "#fbbf24"
    },
    {
      icon: BatteryCharging,
      title: "Battery Orchestra Node",
      description: "Intelligently balances reserve cells, preventing early degradation while dispatching current during high-tariff demand spikes.",
      metric: "99.8% Efficiency",
      accent: "#f59e0b"
    },
    {
      icon: CloudSun,
      title: "Weather Forecasting Engine",
      description: "Pulls hyper-local radar telemetry to proactively adjust storage protocols 12 hours before cloud cover intercepts solar cells.",
      metric: "Predictive AI",
      accent: "#ea580c"
    },
    {
      icon: Zap,
      title: "Instant Grid Arbitrage",
      description: "Automatically sells excess battery storage back to municipal lines when local utility rates hit absolute premium tiers.",
      metric: "Zero Waste",
      accent: "#f59e0b"
    }
  ];

  // Dynamic values based on active seasonal tab (Analytics section)
  const chartData = {
    summer: {
      points: [15, 30, 48, 85, 95, 78, 42, 20],
      stats: { peak: "9.2 kW", total: "72.4 kWh", savings: "$18.40" }
    },
    winter: {
      points: [8, 18, 25, 45, 52, 38, 15, 5],
      stats: { peak: "4.8 kW", total: "31.2 kWh", savings: "$7.90" }
    },
    spring: {
      points: [12, 25, 40, 72, 80, 68, 35, 12],
      stats: { peak: "7.8 kW", total: "58.1 kWh", savings: "$14.80" }
    },
    autumn: {
      points: [10, 22, 35, 65, 70, 58, 28, 10],
      stats: { peak: "6.9 kW", total: "51.4 kWh", savings: "$13.10" }
    }
  };

  // Math equations for Solar Calculator
  const calculateSystem = () => {
    // 1. Estimate average daily energy consumption in kWh
    // Monthly bill / $0.18 per kWh avg rate / 30 days
    const dailyKwh = (monthlyBill / 0.18) / 30;

    // 2. Solar PV sizing factor
    // dailyKwh / (sunlightHours * derating factor 0.8)
    const rawCapacityKw = dailyKwh / (sunlightHours * 0.8);
    const capacityKw = Math.min(Math.max(rawCapacityKw, 1.5), 25); // cap logical limits

    // 3. Number of panels (assuming 400W high-efficiency panels)
    const panelsNeeded = Math.ceil((capacityKw * 1000) / 400);

    // 4. Upfront estimated cost ($3000 per kW avg)
    let baseCost = capacityKw * 2800;
    if (systemType === 'hybrid') baseCost += batteryStorage * 650;
    if (systemType === 'off-grid') baseCost += batteryStorage * 900 + 3000;

    // Deduct 30% Federal Solar Tax Credit
    const federalIncentive = baseCost * 0.3;
    const finalCost = baseCost - federalIncentive;

    // 5. Estimated annual output (capacityKw * sunlightHours * 365 * 0.8 derating)
    const annualKwh = capacityKw * sunlightHours * 365 * 0.8;
    const annualSavings = (annualKwh * 0.18);

    // 6. Payback period
    const paybackYears = Math.min(Math.max(finalCost / annualSavings, 4.2), 15);

    // 7. Carbon offset (avg 0.85 lbs CO2 per kWh)
    const co2OffsetTons = (annualKwh * 0.85) / 2204.62; // metric tons

    return {
      capacityKw: capacityKw.toFixed(1),
      panelsNeeded,
      finalCost: Math.round(finalCost).toLocaleString(),
      annualSavings: Math.round(annualSavings).toLocaleString(),
      paybackYears: paybackYears.toFixed(1),
      co2OffsetTons: co2OffsetTons.toFixed(1),
      rawFinalCost: finalCost,
      rawAnnualSavings: annualSavings
    };
  };

  const calcResults = calculateSystem();

  return (
    
    
    <div ref={pageRef} className="relative w-full min-h-screen bg-[#060913] text-white overflow-x-hidden">

      <div
        data-gsap-progress
        className="fixed top-0 left-0 right-0 h-[2px] origin-left z-[100] bg-linear-to-r from-amber-400 via-yellow-300 to-emerald-400"
        style={{ transform: 'scaleX(0)' }}
      />



{/* GSAP Theme Transition Layer */}
<div
  ref={transitionRef}
  className="fixed inset-0 z-[90] pointer-events-none"
  style={{
    backgroundColor: "#F9C46C",
    visibility: "hidden",
    willChange: "transform",
    
  }}
/>
      {/* Dynamic Background Image & Overlay */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Night Background Image (Back Layer) */}

        {/* // change */}
         {/* <img
        src ="assets/images/solar-night.png"
          //src="https://gen.krea.ai/images/5f356600-153c-4611-b781-83a702d89a98.png"
          alt="Solar house at night background"
          className={`absolute inset-0 w-full h-full object-cover bg-front ${
            isDayMode ? "pull-down z-0" : "opacity-100 scale-100 z-10"
          }`}
          referrerPolicy="no-referrer"
        />  */}
        {/* <img
          src="https://gen.krea.ai/images/5f356600-153c-4611-b781-83a702d89a98.png"
          alt="Solar house at night background"
          className={`block lg:hidden absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "pull-down z-0" : "opacity-100 scale-100 z-10"
            }`}
          referrerPolicy="no-referrer"
        />
        <img
          src="/assets/images/solar-night.png"
          alt="Solar house at night background"
          className={`absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "pull-down z-0" : "opacity-100 scale-100 z-10"
            }`}
          referrerPolicy="no-referrer"
        /> */}
        {/* //change */}
        {/* Day Background Image (Front Layer) */}
         {/* <img
          //src="https://i.pinimg.com/736x/ea/cc/30/eacc30a4c64e03c37177f8fcae5696b5.jpg"
          src="assets/images/solar-day.png"
          alt="Solar house in daylight background"
          className={`absolute inset-0 w-full h-full object-cover bg-front ${
            isDayMode ? "opacity-100 scale-100 z-10" : "pull-down z-0"
          }`}
          referrerPolicy="no-referrer"
        />  */}
        {/* <img
          src="https://i.pinimg.com/736x/ea/cc/30/eacc30a4c64e03c37177f8fcae5696b5.jpg"
          alt="Solar house in daylight background"
          className={`block lg:hidden absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "opacity-100 scale-100 z-10" : "pull-down z-0"
            }`}
          referrerPolicy="no-referrer"
        />
        <img
          src="/assets/images/solar-day.png"
          alt="Solar house in daylight background"
          className={`absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "opacity-100 scale-100 z-10" : "pull-down z-0"
            }`}
          referrerPolicy="no-referrer"
        /> */}




        {/* Mobile Night */}
        <img
          src="https://gen.krea.ai/images/5f356600-153c-4611-b781-83a702d89a98.png"
          alt="Solar house at night background"
          className={`block lg:hidden absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "pull-down z-0" : "opacity-100 scale-100 z-10"
            }`}
          referrerPolicy="no-referrer"
        />

        {/* Desktop Night */}
        <img
          src="https://www.krea.ai/api/img?f=webp&i=https%3A%2F%2Fgen.krea.ai%2Fimages%2F71d667f6-d5cb-483b-9391-5db2c3cf3bb3.png"
          alt="Solar house at night background"
          className={`hidden lg:block absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "pull-down z-0" : "opacity-100 scale-100 z-10"
            }`}
          referrerPolicy="no-referrer"
        />

        {/* Mobile Day */}
        <img
          src="https://i.pinimg.com/736x/ea/cc/30/eacc30a4c64e03c37177f8fcae5696b5.jpg"
          alt="Solar house in daylight background"
          className={`block lg:hidden absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "opacity-100 scale-100 z-10" : "pull-down z-0"
            }`}
          referrerPolicy="no-referrer"
        />

        {/* Desktop Day */}
        <img
          src="https://www.krea.ai/api/img?f=webp&i=https%3A%2F%2Fgen.krea.ai%2Fimages%2F32524108-d874-4bf7-a8f8-8a102f75f14c.png"
          alt="Solar house in daylight background"
          className={`hidden lg:block absolute inset-0 w-full h-full object-cover bg-front ${isDayMode ? "opacity-100 scale-100 z-10" : "pull-down z-0"
            }`}
          referrerPolicy="no-referrer"
        />




        {/* Progressive blur overlays */}
        <div className="blur-overlay blur-overlay-top" />
        <div className="blur-overlay blur-overlay-bottom" />

        {/* Glowing Orbs */}
        <div data-gsap="hero-orb" className="absolute top-[10%] left-[20%] w-120 h-120 rounded-full bg-amber-500/5 blur-[120px] animate-pulse z-20" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[40%] right-[10%] w-140 h-140 rounded-full bg-amber-600/5 blur-[150px] animate-pulse z-20" style={{ animationDuration: '12s' }} />
        <div className="absolute bottom-[10%] left-[15%] w-100 h-100 rounded-full bg-emerald-500/5 blur-[100px] animate-pulse z-20" style={{ animationDuration: '10s' }} />

        {/* Sleek Line Overlay for High Tech Look */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b0a_1px,transparent_1px),linear-gradient(to_bottom,#1e293b0a_1px,transparent_1px)] bg-size-[4rem_4rem] z-30" />
      </div>

      {/* Sticky Fixed Navbar */}
      <nav className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 bg-transparent backdrop-blur-md ${isDayMode
        ? "shadow-sm border-b border-amber-500/20"
        : "border-b border-white/5"
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between relative">

          {/* Logo & Brand Wordmark */}
          <div className="flex items-center  space-x-3 cursor-pointer group z-10" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.25)] group-hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] group-hover:scale-105 transition-all overflow-hidden p-0.5">
              <img src={logoImg} alt="SolarPole logo" className="w-full h-full object-contain rounded-lg" referrerPolicy="no-referrer" />
            </div>
            <span
              className={`text-xl font-bold tracking-tight transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"}`}
              style={{ fontFamily: '"Historica"' }}
            >
              Solar<span className="text-transparent bg-clip-text bg-linear-to-r from-amber-500 to-yellow-400">Pole</span>
            </span>
          </div>

          {/* Desktop Navigation Links - Centered */}
          <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center space-x-12 text-sm tracking-wide font-medium z-10">
            <button
              onClick={() => scrollToSection(featuresRef)}
              className={`cursor-pointer transition-colors ${isDayMode ? "text-slate-700 hover:text-amber-600" : "text-slate-300 hover:text-amber-400"
                }`}
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection(howItWorksRef)}
              className={`cursor-pointer transition-colors ${isDayMode ? "text-slate-700 hover:text-amber-600" : "text-slate-300 hover:text-amber-400"
                }`}
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection(analyticsRef)}
              className={`cursor-pointer transition-colors ${isDayMode ? "text-slate-700 hover:text-amber-600" : "text-slate-300 hover:text-amber-400"
                }`}
            >
              Analytics
            </button>
            <button
              onClick={() => scrollToSection(testimonialsRef)}
              className={`cursor-pointer transition-colors ${isDayMode ? "text-slate-700 hover:text-amber-600" : "text-slate-300 hover:text-amber-400"
                }`}
            >
              Reviews
            </button>
          </div>

          {/* Call-to-Action - Right side */}
          <div className="hidden md:flex items-center gap-3 z-10">
            <select
              aria-label="Language"
              value={language}
              onChange={(event) => setLanguage(event.target.value === 'hi' ? 'hi' : 'en')}
              className="rounded-[0.8rem] border border-transparent bg-transparent backdrop-blur-[8px] px-2 py-1.5 text-[#ffffffd6] text-[0.85rem]"

            >
              <option value="en" className="bg-transparent text-black">
                English
              </option>

              <option value="hi" className="bg-transparent text-black">
                हिन्दी
              </option>
            </select>
            <button
              onClick={() => { window.location.href = '/solar_advanced.html'; }}
              className="relative px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 bg-linear-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] hover:scale-[1.03] active:scale-95 cursor-pointer flex items-center space-x-1.5"
            >
              <Calculator className="w-4 h-4 text-slate-950" />
              <span>Launch Calculator</span>
            </button>
          </div>

          {/* Mobile Right Controls (Hamburger only) */}
          <div className="flex md:hidden items-center z-10">
            {/* Mobile hamburger menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 transition-colors ${isDayMode ? "text-slate-700 hover:text-slate-950" : "text-slate-400 hover:text-white"
                }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </nav>

      {/* Floating 3D Glassmorphic Toggle at the right center (inside the bottom blur position) */}
      {/* <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center pointer-events-none">
        <div className="pointer-events-auto">
          <button
            onClick={toggleTheme}
            className={`glass-toggle-track rotate-90 shadow-[0_8px_32px_rgba(0,0,0,0.35)] hover:scale-105 active:scale-95 ${isDayMode ? "glass-toggle-track-day" : "glass-toggle-track-night"
              }`}
            aria-label="Toggle day and night mode"
          > */}
            
            {/* Text label slot inside track */}
            {/* <span className={`glass-toggle-label ${isDayMode ? "glass-toggle-label-day" : "glass-toggle-label-night"
              }`}> */}
                {/* //removed light and dark from here as it was looking bad */}
              {/* {isDayMode ? "" : ""}
            </span> */}

            {/* Glass Bead Knob */}
            {/* <div
              className={`glass-toggle-bead ${isDayMode ? "glass-toggle-bead-day" : "glass-toggle-bead-night"
                }`}
              style={{
                transform: `translateX(${isDayMode ? "58px" : "0px"})`
              }}
            > */}
              {/* Gloss Highlight Crescent / Reflection */}
              {/* <div className="glass-toggle-reflection" />

              {isDayMode ? (
                <Sun className="w-5 h-5 text-amber-500 fill-amber-100" />
              ) : (
                <Moon className="w-5 h-5 text-amber-400 fill-amber-400/20" />
              )}
            </div>
          </button>
        </div>
      </div> */}

      
{/* 3D Day/Night Bulb Toggle */}
<div className="fixed right-15 top-3 sm:right-6 top-2 sm:top-1/2 sm:-translate-y-1/2 z-50">
  <button
    onClick={toggleTheme}
    aria-label="Toggle day and night mode"
    className={`bulb-toggle-btn ${
      isDayMode ? "bulb-day" : "bulb-night"
    }`}
  >
    {isDayMode ? (
      <Lightbulb className="w-7 h-7 text-slate-400" />
    ) : (
      <Lightbulb className="w-7 h-7 text-yellow-300 fill-yellow-300" />
    )}
  </button>
</div>


      {/* Mobile Dropdown Navigation menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className={`fixed top-20 left-0 w-full z-30 px-6 py-8 flex flex-col space-y-6 md:hidden backdrop-blur-lg transition-colors duration-300 bg-transparent ${isDayMode
              ? "border-b border-amber-500/10 shadow-lg text-slate-950"
              : "border-b border-white/5 text-white"
              }`}
          >
            <label className="flex items-center justify-between text-base font-medium">
              <span>Language</span>
              <select
                aria-label="Language"
                value={language}
                onChange={(event) => setLanguage(event.target.value === 'hi' ? 'hi' : 'en')}
                className="rounded-lg border border-white/15 bg-slate-950/80 px-3 py-2 text-white"
              >
                <option value="en" className="bg-transparent text-black">
                  English
                </option>

                <option value="hi" className="bg-transparent text-black">
                  हिन्दी
                </option>
              </select>
            </label>
            <button
              onClick={() => scrollToSection(featuresRef)}
              className={`text-lg font-medium transition-colors text-left ${isDayMode ? "text-slate-800 hover:text-amber-600" : "text-slate-200 hover:text-amber-400"
                }`}
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection(howItWorksRef)}
              className={`text-lg font-medium transition-colors text-left ${isDayMode ? "text-slate-800 hover:text-amber-600" : "text-slate-200 hover:text-amber-400"
                }`}
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection(analyticsRef)}
              className={`text-lg font-medium transition-colors text-left ${isDayMode ? "text-slate-800 hover:text-amber-600" : "text-slate-200 hover:text-amber-400"
                }`}
            >
              Analytics
            </button>
            <button
              onClick={() => scrollToSection(testimonialsRef)}
              className={`text-lg font-medium transition-colors text-left ${isDayMode ? "text-slate-800 hover:text-amber-600" : "text-slate-200 hover:text-amber-400"
                }`}
            >
              Reviews
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                window.location.href = '/solar_advanced.html';
              }}
              className="w-full py-3 rounded-xl bg-linear-to-r from-amber-500 to-yellow-400 text-slate-950 font-semibold text-center shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center justify-center space-x-2"
            >
              <Calculator className="w-5 h-5 text-slate-950" />
              <span>Launch Calculator</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top offset padding for sticky header */}
      <div className="pt-20" />

      {/* Hero Section */}
      <header className="relative z-10 flex flex-col items-center text-center pt-20 sm:pt-28 md:pt-36 px-4 sm:px-6">
        <motion.div
          data-gsap="hero-eyebrow"
          className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-6"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>V3 Intelligent Photovoltaic Engine</span>
        </motion.div>

        <motion.h1
          data-gsap="hero-title"
          className="font-normal leading-[0.95] text-slate-100 text-[2.5rem] sm:text-5xl md:text-6xl lg:text-[5rem] xl:text-[5.5rem] max-w-5xl"
          style={{
            fontFamily: '"Machina", "Neue Haas Grotesk Text Pro", "Helvetica Neue", Helvetica, Arial, sans-serif',
            letterSpacing: '-0.035em'
          }}
        >
          Close the rift{' '}
          <span className="text-transparent font-family: 'Machina' bg-clip-text bg-linear-to-r from-amber-400 via-amber-300 to-yellow-200">
            Linking
            <br className="hidden sm:block" /> signals and Action
          </span>
        </motion.h1>

        <motion.p
          data-gsap="hero-description"
          //className="mt-6 sm:mt-8 w-full max-w-3xl mx-auto whitespace-normal wrap-break-word text-center bg-slate-900/25 backdrop-blur-sm border border-slate-800 rounded-full px-6 py-4"
          className="mt-6 sm:mt-8 text-slate-200 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl px-2"
        >
          Optimizing industrial solar grids with smart celestial telemetry. Synthesize real-time weather logs, calculate peak efficiency, and automate surplus grid feed commands.
        </motion.p>

        {/* Visual Call To Action Elements */}
        <motion.div
          data-gsap="hero-actions"
          className="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 w-full px-4"
        >
          <button
            onClick={() => { window.location.href = '/solar_advanced.html'; }}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-linear-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-semibold text-base shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex items-center justify-center space-x-2"
          >
            <Calculator className="w-5 h-5 text-slate-950" />
            <span>Launch Solar Calculator</span>
          </button>

          <button
            onClick={() => scrollToSection(featuresRef)}
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 hover:bg-slate-850 text-white font-medium text-base border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Explore Architecture</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Floating Metrics Badge Row */}
        <motion.div
          data-gsap="hero-metrics"
          className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl w-full border-y border-slate-850 py-8 text-center"
        >
          <div>
            <div className="text-3xl sm:text-4xl font-bold text-amber-400 font-mono">0.02ms</div>
            <div className="text-xs uppercase tracking-widest text-slate-500 mt-1">System Latency</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-bold text-white font-mono">4.2 PB/s</div>
            <div className="text-xs uppercase tracking-widest text-slate-500 mt-1">Throughput</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-bold text-emerald-400 font-mono">99.8%</div>
            <div className="text-xs uppercase tracking-widest text-slate-500 mt-1">Grid Uptime</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-bold text-white font-mono">3.4M+ Tons</div>
            <div className="text-xs uppercase tracking-widest text-slate-500 mt-1">Carbon Saved</div>
          </div>
        </motion.div>
      </header>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-24 sm:pt-32">

        {/* Features Section */}
        <section id="features" ref={featuresRef} data-gsap-section className="scroll-mt-24 mb-32">
          <div data-gsap-reveal className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500 mb-3">Intelligent Infrastructure</h2>
            <p className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              A premium, telemetry-aligned solar management suite.
            </p>
            <p
              className="mt-4 text-slate-400 text-sm sm:text-base"
              style={{ fontFamily: '"Aeonik"' }}
            >
              Harness cutting-edge computing modules designed to align real-time weather telemetry, grid pricing signals, and optimal energy retention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, idx) => (
              <div
                key={idx}
                data-gsap-card
                className="group relative p-6 rounded-2xl bg-slate-900/40 border border-slate-800/60 hover:border-amber-500/30 transition-all duration-300 hover:shadow-[0_0_30px_rgba(245,158,11,0.05)] overflow-hidden"
              >
                {/* Decorative background visual accent */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-amber-500/5 to-transparent rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="w-12 h-12 rounded-xl bg-slate-850/80 border border-slate-800 flex items-center justify-center mb-5 text-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950 transition-all duration-300">
                  <feat.icon className="w-5 h-5" />
                </div>

                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg text-slate-200 group-hover:text-white transition-colors">{feat.title}</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-semibold">{feat.metric}</span>
                </div>

                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mt-2">{feat.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" ref={howItWorksRef} data-gsap-section className="scroll-mt-24 mb-32">
          <div data-gsap-reveal className={`p-8 sm:p-12 rounded-3xl relative overflow-hidden transition-all duration-300 border ${isDayMode
            ? "bg-white/40 backdrop-blur-md border-slate-200 shadow-md"
            : "bg-slate-900/30 border-slate-850"
            }`}>
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[80px]" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

              {/* Left text description */}
              <div data-gsap-reveal className="lg:col-span-5 text-left">
                <span className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500 block mb-3">Core Workflow</span>
                <h3 className={`text-3xl sm:text-4xl font-bold tracking-tight mb-6 transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"}`}>
                  Interactive Telemetry Execution Model
                </h3>
                <p className={`text-sm sm:text-base leading-relaxed mb-8 transition-colors duration-300 ${isDayMode ? "text-slate-700" : "text-slate-400"}`}>
                  Watch SolarPole align solar harvest signals in real-time. Unstructured celestial inputs are captured, analyzed, and dynamically routed to output nodes instantly.
                </p>

                {/* Steps Accordion */}
                <div className="space-y-4">
                  {[
                    { title: "Signal Ingestion", desc: "SaaS platform listens for weather radar forecasts and current ambient light level coordinates." },
                    { title: "Dynamic Vector Alignment", desc: "System auto-adjusts motorized structural mounts to align photovoltaics at the supreme peak vector." },
                    { title: "Intelligent Grid Dispatch", desc: "Energy distribution is computed instantly. Excess storage is automatically offloaded to the grid when price metrics peak." }
                  ].map((step, idx) => (
                    <div
                      key={idx}
                      onClick={() => setActiveStep(idx)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer ${isDayMode
                        ? (activeStep === idx
                          ? 'bg-amber-500/10 border-amber-500/40 shadow-sm'
                          : 'bg-white/50 border-slate-200/60 hover:border-slate-300')
                        : (activeStep === idx
                          ? 'bg-amber-500/5 border-amber-500/30'
                          : 'bg-slate-950/20 border-slate-850 hover:border-slate-800')
                        }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${activeStep === idx
                          ? 'bg-amber-400 text-slate-950'
                          : (isDayMode ? 'bg-slate-200 text-slate-500' : 'bg-slate-800 text-slate-400')
                          }`}>
                          0{idx + 1}
                        </span>
                        <h4 className={`text-sm font-semibold transition-colors duration-200 ${activeStep === idx
                          ? (isDayMode ? 'text-amber-900 font-bold' : 'text-white')
                          : (isDayMode ? 'text-slate-700' : 'text-slate-300')
                          }`}>{step.title}</h4>
                      </div>
                      {activeStep === idx && (
                        <p className={`text-xs mt-2 ml-9 leading-relaxed transition-colors duration-200 ${isDayMode ? 'text-slate-600' : 'text-slate-400'}`}>{step.desc}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right column interactive simulator */}
              <div data-gsap-reveal className="lg:col-span-7 w-full">
                <div className={`rounded-2xl p-6 sm:p-8 text-left relative overflow-hidden transition-all duration-300 border ${isDayMode
                  ? "bg-white/80 backdrop-blur-md border-slate-200 shadow-md"
                  : "bg-[#03050a] border border-slate-800/80 shadow-2xl"
                  }`}>

                  {/* Top Bar for terminal feel */}
                  <div className={`flex items-center justify-between pb-4 border-b mb-6 transition-colors duration-300 ${isDayMode ? "border-slate-200" : "border-slate-800/60"
                    }`}>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className={`text-xs font-mono pl-2 transition-colors duration-300 ${isDayMode ? "text-slate-600 font-semibold" : "text-slate-500"}`}>SOLARPOLE_EMULATOR.sh</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-bold uppercase animate-pulse">
                      Simulation Active
                    </span>
                  </div>

                  {/* Simulator Area */}
                  <div className="space-y-6 relative">

                    {/* Visualizer Step Graphic */}
                    <div className={`p-4 rounded-xl font-mono text-xs space-y-3 border transition-colors duration-300 ${isDayMode
                      ? "bg-slate-50/85 border-slate-200 text-slate-700 shadow-inner"
                      : "bg-slate-900/60 border-slate-850 text-slate-300"
                      }`}>
                      <div className={`flex items-center justify-between text-[11px] pb-2 border-b transition-colors duration-300 ${isDayMode ? "text-slate-500 border-slate-200" : "text-slate-500 border-slate-850"
                        }`}>
                        <span>NODE ID: US-EAST-01</span>
                        <span>LATENCY: 1.2ms</span>
                      </div>

                      {activeStep === 0 && (
                        <div className="space-y-2">
                          <div className="text-amber-400 flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                            <span>[INPUT] Receiving photovoltaic coordinates...</span>
                          </div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>☀️ Insolation: 5.8 kWh/m²/day</div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>⚡ Current solar radiation: 820 W/m²</div>
                          <div className={`${isDayMode ? "text-emerald-600 font-semibold" : "text-emerald-400"} pl-4`}>✓ Status: Telemetry stream aligned.</div>
                        </div>
                      )}

                      {activeStep === 1 && (
                        <div className="space-y-2">
                          <div className="text-yellow-400 flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-ping" />
                            <span>[ALIGNMENT] Calibrating high-angle solar mounts...</span>
                          </div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>⏏ Tracking optimal tilt: 32.4° (South-West)</div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>⚙ Actuators response: Adjusting tracking matrix...</div>
                          <div className={`${isDayMode ? "text-emerald-600 font-semibold" : "text-emerald-400"} pl-4 font-bold`}>✓ Status: Photovoltaic panels at absolute focal zenith.</div>
                        </div>
                      )}

                      {activeStep === 2 && (
                        <div className="space-y-2">
                          <div className="text-emerald-400 flex items-center space-x-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                            <span>[DISPATCH] Analyzing power supply metrics...</span>
                          </div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>🔋 Storage charge: 92.4% (Surplus buffer reached)</div>
                          <div className={`pl-4 ${isDayMode ? "text-slate-600 font-medium" : "text-slate-400"}`}>💲 Local grid tariff: $0.34 / kWh (Peak premium tier)</div>
                          <div className={`${isDayMode ? "text-amber-700 font-bold" : "text-yellow-400 font-bold"} pl-4 animate-pulse`}>→ COMMAND SENT: Discharging 4.5 kW to municipal line.</div>
                        </div>
                      )}
                    </div>

                    {/* Interactive diagram representation */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
                      <div className={`p-3 rounded-lg border transition-all duration-300 ${activeStep === 0
                        ? (isDayMode ? 'bg-amber-500/15 border-amber-500/40 text-amber-900 font-bold shadow-sm' : 'bg-amber-500/10 border-amber-400/40 text-white font-bold')
                        : (isDayMode ? 'bg-white/40 border-slate-200/60 text-slate-400' : 'bg-slate-900/30 border-slate-850 text-slate-500')
                        }`}>
                        <div>☀️ SOLAR</div>
                        <div className={`text-[10px] mt-1 ${isDayMode ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>Ingestion</div>
                      </div>
                      <div className={`p-3 rounded-lg border transition-all duration-300 ${activeStep === 1
                        ? (isDayMode ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-900 font-bold shadow-sm' : 'bg-yellow-500/10 border-yellow-400/40 text-white font-bold')
                        : (isDayMode ? 'bg-white/40 border-slate-200/60 text-slate-400' : 'bg-slate-900/30 border-slate-850 text-slate-500')
                        }`}>
                        <div>⚙ MOTOR</div>
                        <div className={`text-[10px] mt-1 ${isDayMode ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>Zenith Tracking</div>
                      </div>
                      <div className={`p-3 rounded-lg border transition-all duration-300 ${activeStep === 2
                        ? (isDayMode ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-900 font-bold shadow-sm' : 'bg-emerald-500/10 border-emerald-400/40 text-white font-bold')
                        : (isDayMode ? 'bg-white/40 border-slate-200/60 text-slate-400' : 'bg-slate-900/30 border-slate-850 text-slate-500')
                        }`}>
                        <div>⚡ GRID</div>
                        <div className={`text-[10px] mt-1 ${isDayMode ? 'text-slate-500 font-medium' : 'text-slate-400'}`}>Arbitrage Output</div>
                      </div>
                    </div>

                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Analytics & Seasonal Output Graphs */}
        <section id="analytics" ref={analyticsRef} data-gsap-section className="scroll-mt-24 mb-32">
          <div data-gsap-reveal className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500 mb-3">Live Performance Metrics</h2>
            <p className={`text-3xl sm:text-4xl font-bold tracking-tight transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"}`}>
              Photovoltaic Output Tracking & Analytics
            </p>
            <p className={`mt-4 text-sm sm:text-base transition-colors duration-300 ${isDayMode ? "text-slate-600" : "text-slate-400"}`}>
              Analyze empirical solar data dynamically mapped across seasonal coordinates. Toggle the periods below to visualize live telemetry metrics.
            </p>
          </div>

          <div className={`rounded-2xl p-6 sm:p-8 relative overflow-hidden transition-all duration-300 ${isDayMode
            ? "bg-white/50 backdrop-blur-md border border-slate-200 shadow-md"
            : "bg-[#03050a] border border-slate-850 shadow-2xl"
            }`}>
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-[90px]" />

            {/* Season selection tab bar */}
            <div role="group" aria-label="Select season for solar analytics" className={`flex flex-wrap justify-center sm:justify-start gap-2 mb-8 pb-6 border-b transition-colors duration-300 ${isDayMode ? "border-slate-200/80" : "border-slate-850"
              }`}>
              {(['summer', 'winter', 'spring', 'autumn'] as const).map((season) => (
                <button
                  type="button"
                  key={season}
                  type="button"
                  onClick={() => setActiveTab(season)}
                  aria-pressed={activeTab === season}
                  className={`px-5 py-2 rounded-lg font-mono text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer ${isDayMode
                    ? (activeTab === season
                      ? 'bg-amber-500/20 text-amber-700 border border-amber-500/40 shadow-sm'
                      : 'bg-white/60 text-slate-700 hover:text-slate-900 hover:bg-white border border-slate-200/60')
                    : (activeTab === season
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/35 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                      : 'bg-slate-900/40 text-slate-400 hover:text-white border border-transparent hover:bg-slate-850')
                    }`}
                >
                  {season}
                </button>
              ))}
            </div>

            {/* Core analytics statistics layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

              {/* Custom SVG area chart with interactive glowing node paths */}
              <div className="lg:col-span-8 flex flex-col justify-end">
                <div className="h-64 sm:h-80 w-full relative">

                  {/* Grid Lines background */}
                  <div aria-hidden="true" className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
                    {[1, 2, 3, 4, 5].map((idx) => (
                      <div key={idx} className={`w-full border-t transition-colors duration-300 ${isDayMode ? "border-slate-200" : "border-slate-850/60"}`} />
                    ))}
                  </div>

                  {/* SVG glowing graph rendering */}
                  <svg role="img" aria-label={`${activeTab} solar generation chart. Peak power: ${chartData[activeTab].stats.peak}. Daily yield: ${chartData[activeTab].stats.total}. Estimated daily savings: ${chartData[activeTab].stats.savings}.`} className="w-full h-full absolute inset-0 z-10" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={isDayMode ? "0.25" : "0.45"} />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* SVG Area Filled Gradient */}
                    <path
                      d={`M 0 100
                          L 5 100
                          L 10 ${100 - chartData[activeTab].points[0]}
                          L 22 ${100 - chartData[activeTab].points[1]}
                          L 35 ${100 - chartData[activeTab].points[2]}
                          L 50 ${100 - chartData[activeTab].points[3]}
                          L 65 ${100 - chartData[activeTab].points[4]}
                          L 78 ${100 - chartData[activeTab].points[5]}
                          L 88 ${100 - chartData[activeTab].points[6]}
                          L 95 ${100 - chartData[activeTab].points[7]}
                          L 100 100 Z`}
                      fill="url(#chartGlow)"
                      className="transition-all duration-700 ease-in-out"
                    />

                    {/* SVG Line path */}
                    <path
                      d={`M 10 ${100 - chartData[activeTab].points[0]}
                          L 22 ${100 - chartData[activeTab].points[1]}
                          L 35 ${100 - chartData[activeTab].points[2]}
                          L 50 ${100 - chartData[activeTab].points[3]}
                          L 65 ${100 - chartData[activeTab].points[4]}
                          L 78 ${100 - chartData[activeTab].points[5]}
                          L 88 ${100 - chartData[activeTab].points[6]}
                          L 95 ${100 - chartData[activeTab].points[7]}`}
                      fill="none"
                      stroke={isDayMode ? "#d97706" : "#fbbf24"}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-all duration-700 ease-in-out"
                    />

                    {/* Decorative nodes at intervals */}
                    {[
                      { x: 10, y: 100 - chartData[activeTab].points[0] },
                      { x: 22, y: 100 - chartData[activeTab].points[1] },
                      { x: 35, y: 100 - chartData[activeTab].points[2] },
                      { x: 50, y: 100 - chartData[activeTab].points[3] },
                      { x: 65, y: 100 - chartData[activeTab].points[4] },
                      { x: 78, y: 100 - chartData[activeTab].points[5] },
                      { x: 88, y: 100 - chartData[activeTab].points[6] },
                      { x: 95, y: 100 - chartData[activeTab].points[7] },
                    ].map((pt, index) => (
                      <circle
                        key={index}
                        cx={pt.x}
                        cy={pt.y}
                        r="2"
                        className={`transition-all duration-700 ease-in-out ${isDayMode ? "fill-amber-600 stroke-white stroke-[1px]" : "fill-[#fbbf24] stroke-slate-950 stroke-[1px]"
                          }`}
                      />
                    ))}
                  </svg>
                  <table className="sr-only">
                    <caption>{`${activeTab} seasonal solar generation relative data points`}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Data point</th>
                        <th scope="col">Relative generation index</th>
                      </tr>
                    </thead>
                    <tbody>
                      {chartData[activeTab].points.map((point, index) => (
                        <tr key={index}>
                          <th scope="row">{`Data point ${index + 1}`}</th>
                          <td>{point}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Custom tooltip helper floating near peak point */}
                  <div className="absolute top-[15%] left-[55%] pointer-events-none z-20">
                    <div className={`px-2.5 py-1.5 rounded border text-font-mono text-[10px] shadow-lg animate-bounce transition-all duration-300 ${isDayMode
                      ? "bg-white border-amber-500/30 text-amber-800 shadow-sm"
                      : "bg-slate-950 border border-amber-500/25 text-white"
                      }`}>
                      <span className={`${isDayMode ? "text-amber-700" : "text-amber-400"} font-bold`}>Peak Solar Hour</span>
                    </div>
                  </div>

                </div>

                {/* X-Axis labels for daylight curve */}
                <div className={`flex justify-between items-center px-4 pt-4 text-[10px] font-mono tracking-wider transition-colors duration-300 ${isDayMode ? "text-slate-600 font-semibold" : "text-slate-500"
                  }`}>
                  <span>06:00 AM</span>
                  <span>08:30 AM</span>
                  <span>11:00 AM</span>
                  <span>01:30 PM</span>
                  <span>04:00 PM</span>
                  <span>06:30 PM</span>
                  <span>09:00 PM</span>
                </div>
              </div>

              {/* Right column detailed output breakdown */}
              <div className="lg:col-span-4 flex flex-col justify-center space-y-6">
                <div className={`p-5 rounded-xl border transition-colors duration-300 ${isDayMode ? "bg-white/60 border-slate-200/80 shadow-sm" : "bg-slate-900/60 border-slate-850"
                  }`}>
                  <div className="text-xs font-mono text-slate-500 mb-1">PEAK POWER GENERATED</div>
                  <div className={`text-3xl font-bold font-mono tracking-tight transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"}`}>{chartData[activeTab].stats.peak}</div>
                  <div className="text-[10px] text-emerald-500 mt-1 font-mono flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    <span>Optimum Mount Alignment Active</span>
                  </div>
                </div>

                <div className={`p-5 rounded-xl border transition-colors duration-300 ${isDayMode ? "bg-white/60 border-slate-200/80 shadow-sm" : "bg-slate-900/60 border-slate-850"
                  }`}>
                  <div className="text-xs font-mono text-slate-500 mb-1">TOTAL SYSTEM DAILY YIELD</div>
                  <div className={`text-3xl font-bold font-mono tracking-tight transition-colors duration-300 ${isDayMode ? "text-amber-600" : "text-amber-400"}`}>{chartData[activeTab].stats.total}</div>
                  <div className={`text-[10px] mt-1 transition-colors duration-300 ${isDayMode ? "text-slate-500" : "text-slate-400"}`}>Calculated net generation metric</div>
                </div>

                <div className={`p-5 rounded-xl border transition-colors duration-300 ${isDayMode ? "bg-white/60 border-slate-200/80 shadow-sm" : "bg-slate-900/60 border-slate-850"
                  }`}>
                  <div className="text-xs font-mono text-slate-500 mb-1">ESTIMATED DAILY UTILITY SAVINGS</div>
                  <div className="text-3xl font-bold font-mono text-emerald-400 tracking-tight">{chartData[activeTab].stats.savings}</div>
                  <div className={`text-[10px] mt-1 transition-colors duration-300 ${isDayMode ? "text-slate-500" : "text-slate-400"}`}>Equivalent regional offset credit rate</div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Reviews Section / Enterprise Testimonials */}
        <section id="testimonials" ref={testimonialsRef} data-gsap-section className="scroll-mt-24 mb-32">
          <div data-gsap-reveal className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-mono uppercase tracking-[0.25em] text-amber-500 mb-3">Enterprise Feedback</h2>
            <p className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              A trusted framework for operational grid transformations
            </p>
            <p className="mt-4 text-slate-400 text-sm sm:text-base">
              See how modern clean tech teams, architects, and site directors use the SolarPole framework to maximize energy arbitrage and close operational voids.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((test, idx) => (
              <div
                key={idx}
                data-gsap-card
                className="p-6 sm:p-8 rounded-2xl bg-slate-900/25 border border-slate-850 relative flex flex-col justify-between hover:border-slate-800 transition-colors"
              >
                <div>
                  {/* Rating Stars */}
                  <div className="flex items-center space-x-1 mb-5">
                    {[...Array(test.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>

                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed italic mb-6">
                    "{test.quote}"
                  </p>
                </div>

                <div className="flex items-center space-x-3 pt-6 border-t border-slate-850">
                  <img
                    src={test.avatar}
                    alt={test.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-slate-800"
                  />
                  <div>
                    <h4 className="text-sm font-semibold text-white">{test.name}</h4>
                    <p className="text-[11px] text-slate-400">{test.role}, <span className="text-amber-400">{test.company}</span></p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Dynamic FAQ / Info segment */}
        <section data-gsap-section className="mb-32">
          <div className={`max-w-4xl mx-auto p-8 sm:p-12 rounded-3xl text-left relative overflow-hidden transition-all duration-300 border ${isDayMode
            ? "bg-white/40 backdrop-blur-md border-slate-200 shadow-md"
            : "bg-linear-to-tr from-slate-950 to-slate-900 border-slate-850"
            }`}>
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px]" />

            <div className="flex items-center space-x-3 mb-6">
              <div className={`p-2.5 rounded-xl transition-colors duration-300 ${isDayMode ? "bg-amber-500/15 text-amber-600" : "bg-amber-500/10 text-amber-400"
                }`}>
                <Lightbulb className="w-5 h-5" />
              </div>
              <h3 className={`text-xl sm:text-2xl font-bold tracking-tight transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"
                }`}>Understanding Solar Energy Arbitrage</h3>
            </div>

            <p
              className={`text-sm leading-relaxed mb-6 transition-colors duration-300 ${isDayMode ? "text-slate-700 font-medium" : "text-slate-400"
                }`}
              style={{ fontFamily: '"Aeonik"' }}
            >
              Most standard systems waste excess generation because the storage cells reach capacity before peak afternoon production stops. SolarPole's V3 integration system links your battery metrics to local grid pricing charts. When the municipality experiences peak loading spikes, SolarPole automatically dispatches surplus reserves back into the grid, turning a traditional solar overhead setup into a profitable micro-utility node.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start space-x-2.5">
                <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className={`transition-colors duration-300 ${isDayMode ? "text-slate-800 font-medium" : "text-slate-300"}`}>Intelligent dispatch based on real-time municipal demand charts.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className={`transition-colors duration-300 ${isDayMode ? "text-slate-800 font-medium" : "text-slate-300"}`}>Preserves storage shelf life through calibrated cycle discharging.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className={`transition-colors duration-300 ${isDayMode ? "text-slate-800 font-medium" : "text-slate-300"}`}>Automatic weather integration keeps reserves high during cloud forecasts.</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Check className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className={`transition-colors duration-300 ${isDayMode ? "text-slate-800 font-medium" : "text-slate-300"}`}>Generates downloadable compliance certificates for green energy initiatives.</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Aesthetic Footer */}
      <footer className={`w-full border-t py-12 px-6 relative z-10 transition-colors duration-300 bg-transparent ${isDayMode
        ? "border-slate-200"
        : "border-slate-900"
        }`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden p-0.5 shadow-sm border border-slate-100">
              <img src={logoImg} alt="SolarPole logo" className="w-full h-full object-contain rounded-md" referrerPolicy="no-referrer" />
            </div>
            <span
              className={`text-lg font-bold tracking-tight transition-colors duration-300 ${isDayMode ? "text-slate-900" : "text-white"
                }`}
              style={{ fontFamily: '"Historica"' }}
            >
              Solar<span className="text-transparent bg-clip-text bg-linear-to-r from-amber-500 to-yellow-400">Pole</span>
            </span>
          </div>

          <div className={`flex flex-wrap justify-center gap-6 text-xs font-mono transition-colors duration-300 ${isDayMode ? "text-slate-600" : "text-slate-400"
            }`}>
            <span className={`cursor-pointer transition-colors ${isDayMode ? "hover:text-amber-600" : "hover:text-white"}`} onClick={() => scrollToSection(featuresRef)}>Features</span>
            <span className={`cursor-pointer transition-colors ${isDayMode ? "hover:text-amber-600" : "hover:text-white"}`} onClick={() => scrollToSection(howItWorksRef)}>How It Works</span>
            <span className={`cursor-pointer transition-colors ${isDayMode ? "hover:text-amber-600" : "hover:text-white"}`} onClick={() => scrollToSection(analyticsRef)}>Analytics</span>
            <span className={`cursor-pointer transition-colors ${isDayMode ? "hover:text-amber-600" : "hover:text-white"}`} onClick={() => scrollToSection(testimonialsRef)}>Reviews</span>
          </div>

          <div className={`text-xs font-mono transition-colors duration-300 ${isDayMode ? "text-slate-400" : "text-slate-500"
            }`}>
            © 2026 SOLARPOLE SYSTEMS INC. • ALL RIGHTS RESERVED
          </div>
        </div>
      </footer>

      {/* ADVANCED SOLAR CALCULATOR MODAL OVERLAY */}
      <AnimatePresence>
        {calculatorOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* Dark glass backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}

              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Interactive Calculator Container Panel */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-4xl bg-[#060913] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col z-10"
            >

              {/* Modal Top Bar */}
              <div className="p-6 bg-slate-900/60 border-b border-slate-850 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-amber-500 to-yellow-300 flex items-center justify-center">
                    <Calculator className="w-4 h-4 text-slate-950" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Advanced Photovoltaic Estimator</h3>
                    <p className="text-xs text-slate-400 font-mono">SolarPole V3 Intelligent Algorithms</p>
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Close solar calculator"

                  onClick={() => setCalculatorOpen(false)}
                  className="p-2 rounded-lg bg-slate-850 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Content - Scrollable Form & Outputs */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8">

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                  {/* Left Column - User input controls */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="text-xs font-mono uppercase tracking-wider text-amber-500 border-b border-slate-850 pb-2 mb-4">
                      Configure Site Parameters
                    </div>

                    {/* Monthly Bill Input */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <label htmlFor="monthly-bill" className="text-slate-300">Monthly Electric Bill</label>
                        <span className="text-amber-400 font-bold">${monthlyBill}</span>
                      </div>
                      <input
                        id="monthly-bill"
                        type="range"
                        min="50"
                        max="800"
                        step="10"
                        value={monthlyBill}
                        aria-valuetext={`${monthlyBill} dollars per month`}
                        onChange={(e) => setMonthlyBill(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-900 rounded-lg appearance-none"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>$50</span>
                        <span>$800</span>
                      </div>
                    </div>

                    {/* Sunlight exposure slider */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <label htmlFor="sunlight-hours" className="text-slate-300">Peak Sun Exposure</label>
                        <span className="text-amber-400 font-bold">{sunlightHours} Hrs/day</span>
                      </div>
                      <input id="sunlight-hours"
                        type="range"
                        min="2.5"
                        max="8"
                        step="0.1"
                        value={sunlightHours}
                        aria-valuetext={`${sunlightHours} hours per day`}
                        onChange={(e) => setSunlightHours(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-900 rounded-lg appearance-none"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>2.5 Hrs (Cloudy/North)</span>
                        <span>8 Hrs (Intense Desert)</span>
                      </div>
                    </div>

                    {/* Available Roof Space */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <label htmlFor="roof-space" className="text-slate-300">Available Roof Space</label>
                        <span className="text-amber-400 font-bold">{roofArea} Sq. Ft.</span>
                      </div>
                      <input id="roof-space"
                        type="range"
                        min="100"
                        max="2000"
                        step="50"
                        value={roofArea}
                        aria-valuetext={`${roofArea} square feet`}
                        onChange={(e) => setRoofArea(Number(e.target.value))}
                        className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-900 rounded-lg appearance-none"
                      />
                      <label htmlFor="roof-space-manual" className="block text-xs text-slate-400">
                        Or enter roof area manually (sq. ft.)
                      </label>
                      <input
                        id="roof-space-manual"
                        type="number"
                        min="100"
                        max="2000"
                        step="50"
                        value={roofArea}
                        onChange={(e) => {
                          const value = Number(e.target.value);
                          if (e.target.value !== '' && Number.isFinite(value)) {
                            setRoofArea(Math.min(2000, Math.max(100, value)));
                          }
                        }}
                        className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                      />
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                        <span>100 sq.ft</span>
                        <span>2000 sq.ft</span>
                      </div>
                    </div>

                    {/* System Configuration Types */}
                    <div className="space-y-2">
                      <span className="text-xs text-slate-300 font-mono">Grid Interconnection</span>
                      <div role="group" aria-label="Grid interconnection type" className="grid grid-cols-3 gap-2">
                        {(['grid-tied', 'hybrid', 'off-grid'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setSystemType(type)}
                            aria-pressed={systemType === type}
                            className={`p-2.5 rounded-lg text-[11px] font-mono capitalize border transition-all cursor-pointer
                              ${systemType === type
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                                : 'bg-slate-900/30 border-slate-850 text-slate-400 hover:text-white'
                              }`}
                          >
                            {type.replace('-', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Battery Storage sizing (shown if hybrid or off-grid) */}
                    {systemType !== 'grid-tied' && (
                      <div className="space-y-2 animate-fade-in">
                        <div className="flex justify-between items-center text-xs font-mono">
                          <label htmlFor="battery-reserve" className="text-slate-300">Battery Reserve Sizing</label>
                          <span className="text-amber-400 font-bold">{batteryStorage} kWh</span>
                        </div>
                        <input id="battery-reserve"
                          type="range"
                          min="5"
                          max="40"
                          step="5"
                          value={batteryStorage}
                        aria-valuetext={`${batteryStorage} kilowatt hours`}
                          onChange={(e) => setBatteryStorage(Number(e.target.value))}
                          className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-900 rounded-lg appearance-none"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                          <span>5 kWh (Residential)</span>
                          <span>40 kWh (Micro-Commercial)</span>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right Column - Beautiful Real-time Outputs */}
                  <div className="lg:col-span-7 bg-[#03050a] border border-slate-850 p-6 sm:p-8 rounded-2xl flex flex-col justify-between h-full space-y-6">
                    <div>
                      <div className="text-xs font-mono uppercase tracking-wider text-amber-500 border-b border-slate-850 pb-2 mb-6">
                        Estimated System Output
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-850 text-left">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Recommended System</span>
                          <span className="text-2xl font-bold font-mono text-white block">{calcResults.capacityKw} <span className="text-xs">kW</span></span>
                          <span className="text-[10px] text-slate-400 mt-1 block">Ideal Peak Capacity</span>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-850 text-left">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">High-Eff. Panels</span>
                          <span className="text-2xl font-bold font-mono text-white block">{calcResults.panelsNeeded} <span className="text-xs">Panels</span></span>
                          <span className="text-[10px] text-slate-400 mt-1 block">400W premium cells</span>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-850 text-left">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Net Estimated Cost</span>
                          <span className="text-2xl font-bold font-mono text-emerald-400 block">${calcResults.finalCost}</span>
                          <span className="text-[10px] text-slate-400 mt-1 block">Includes 30% solar tax credit</span>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-850 text-left">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Payback Duration</span>
                          <span className="text-2xl font-bold font-mono text-amber-400 block">{calcResults.paybackYears} <span className="text-xs">Years</span></span>
                          <span className="text-[10px] text-slate-400 mt-1 block">Zero-interest ROI break</span>
                        </div>
                      </div>
                    </div>

                    {/* CO2 footprint reducer graphic */}
                    <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-900/30 flex items-center justify-between text-left">
                      <div className="flex items-center space-x-3">
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                          <Leaf className="w-5 h-5 animate-pulse" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-emerald-400 block">Carbon Mitigation Quotient</span>
                          <span className="text-slate-300 text-[11px] block mt-0.5">Annual offset comparable to trees planted</span>
                        </div>
                      </div>
                      <span className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 whitespace-nowrap">
                        +{calcResults.co2OffsetTons} <span className="text-xs uppercase font-sans">Tons</span>
                      </span>
                    </div>

                    {/* Copy proposal action */}
                    <div className="pt-4 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-[10px] font-mono text-slate-500 text-left">
                        *Estimates derived on regional averages. Actual rates may fluctuate based on municipal line configurations.
                      </div>

                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`SolarPole System Sizing: Capacity: ${calcResults.capacityKw} kW, Panels: ${calcResults.panelsNeeded}, Cost: $${calcResults.finalCost}, Savings: $${calcResults.annualSavings}/year.`);
                          setCopiedLink(true);
                          setTimeout(() => setCopiedLink(false), 2000);
                        }}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-900 text-white font-medium text-xs border border-slate-800 hover:border-slate-700 transition-all cursor-pointer whitespace-nowrap active:scale-95"
                      >
                        {copiedLink ? '✓ Copied Proposal' : 'Copy System Proposal'}
                      </button>
                    </div>

                  </div>

                </div>

              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
