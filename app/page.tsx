"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";

/* ─── tiny scroll-reveal hook ─── */
export function useInView<T extends HTMLElement = HTMLElement>(threshold = 0.3) {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { setVisible(entry.isIntersecting); },
      { threshold }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, visible };
}

/* ─── animated counter ─── */
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const { ref, visible } = useInView<HTMLSpanElement>(0.3);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else { setCount(Math.floor(start)); }
    }, 16);
    return () => clearInterval(timer);
  }, [visible, target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const products = [
  { name: "Fresh Grapes", category: "Fruits", image: "/images/grapes.jpg", desc: "Brix: 18%+, Export Quality", origin: "Nashik, Maharashtra", season: "Jan – Mar" },
  { name: "Alphonso Mango", category: "Fruits", image: "/images/mango.jpg", desc: "Rich Aroma, Premium Grade", origin: "Ratnagiri, Maharashtra", season: "Apr – Jun" },
  { name: "Red Onion", category: "Vegetables", image: "/images/onion.jpg", desc: "Moisture ≤ 13%, Long Shelf Life", origin: "Nasik, Maharashtra", season: "Year Round" },
  { name: "Indian Maize", category: "Grains", image: "/images/maize.jpg", desc: "Feed & Food Grade Available", origin: "Madhya Pradesh", season: "Oct – Dec" },
  { name: "Pomegranate", category: "Fruits", image: "/images/pomegranate.jpg", desc: "High Juice Content, Ruby Red", origin: "Solapur, Maharashtra", season: "Aug – Feb" },
  { name: "Fresh Potato", category: "Vegetables", image: "/images/potato.jpg", desc: "Washed & Graded Export Pack", origin: "Agra, Uttar Pradesh", season: "Nov – Mar" },
];

const categories = ["All", "Fruits", "Vegetables", "Grains"];

const services = [
  { icon: "🔍", title: "Product Sourcing", desc: "Direct from trusted Indian farmers & suppliers" },
  { icon: "🔬", title: "Quality Inspection", desc: "Every shipment meets international standards" },
  { icon: "📦", title: "Custom Packaging", desc: "Branded & compliant for destination markets" },
  { icon: "📄", title: "Documentation", desc: "Full compliance & customs paperwork handled" },
  { icon: "🚢", title: "Logistics & Shipping", desc: "Safe, timely delivery worldwide" },
];

const markets = [
  { name: "Middle East", flag: "🇦🇪", countries: "UAE, Saudi Arabia, Kuwait" },
  { name: "Southeast Asia", flag: "🌏", countries: "Malaysia, Singapore, Indonesia" },
  { name: "Africa", flag: "🌍", countries: "Kenya, South Africa, Nigeria" },
  { name: "Europe", flag: "🇪🇺", countries: "Netherlands, Germany, UK" },
];

const certifications = [
  { code: "IEC", name: "Import Export Code", icon: "📜" },
  { code: "GST", name: "GST Registration", icon: "🏛️" },
  { code: "FSSAI", name: "Food Safety Standards", icon: "🛡️" },
  { code: "APEDA", name: "Agri Export Authority", icon: "🌾" },
];

const steps = [
  { num: "01", label: "Inquiry from Buyer" },
  { num: "02", label: "Price Confirmation" },
  { num: "03", label: "Order Finalization" },
  { num: "04", label: "Packaging & Dispatch" },
  { num: "05", label: "Shipping & Delivery" },
];

const testimonials = [
  { text: "Excellent quality products and timely delivery. MDT has been our trusted partner for 3 years.", author: "Al Noor Trading", country: "UAE 🇦🇪", rating: 5 },
  { text: "Very professional service, great communication and perfect packaging every time.", author: "Kenya Fresh Imports", country: "Kenya 🇰🇪", rating: 5 },
  { text: "Consistent quality of Alphonso mangoes. Our customers love them every season.", author: "Euro Fresh GmbH", country: "Germany 🇩🇪", rating: 5 },
];

/* ─────────────────────────────────────────────── */
export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // ── Form state ──
  const [formData, setFormData] = useState({
    name: "", company: "", email: "", country: "", product: "", message: "",
  });
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(p => (p + 1) % testimonials.length), 4000);
    return () => clearInterval(t);
  }, []);

  const filteredProducts = activeCategory === "All" ? products : products.filter(p => p.category === activeCategory);
  const navLinks = ["Home", "About", "Products", "Services", "Contact"];

  const { ref: aboutRef, visible: aboutVisible } = useInView<HTMLDivElement>(0.3);
  const { ref: productsRef, visible: productsVisible } = useInView<HTMLDivElement>(0.3);
  const { ref: servicesRef, visible: servicesVisible } = useInView<HTMLDivElement>(0.3);
  const { ref: globalRef, visible: globalVisible } = useInView<HTMLDivElement>(0.3);
  const { ref: contactRef, visible: contactVisible } = useInView<HTMLDivElement>(0.3);

  // ── Form handlers ──
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert("Please fill in Name, Email and Message.");
      return;
    }
    setFormStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setFormStatus("success");
        setFormData({ name: "", company: "", email: "", country: "", product: "", message: "" });
      } else {
        setFormStatus("error");
      }
    } catch {
      setFormStatus("error");
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Outfit:wght@300;400;500;600&display=swap');

        :root {
          --green-deep: #1a3a1f;
          --green-mid: #2d6a35;
          --green-light: #4a9c55;
          --green-pale: #e8f5e9;
          --gold: #c8961e;
          --gold-light: #f5d98a;
          --earth: #7a5230;
          --cream: #faf8f3;
          --white: #ffffff;
          --text-dark: #1c2b1e;
          --text-mid: #4a5c4d;
          --text-light: #7a8f7d;
          --border: rgba(45,106,53,0.12);
        }

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { font-family: 'Outfit', sans-serif; background: var(--cream); color: var(--text-dark); overflow-x: hidden; }
        a { text-decoration: none; color: inherit; }
        img { display: block; }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: var(--cream); }
        ::-webkit-scrollbar-thumb { background: var(--green-mid); border-radius: 3px; }

        /* ── NAV ── */
        .nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 200;
          padding: 0 2.5rem; transition: all 0.4s ease;
        }
        .nav.scrolled {
          background: rgba(26,58,31,0.97);
          backdrop-filter: blur(20px);
          box-shadow: 0 2px 40px rgba(0,0,0,0.2);
        }
        .nav-inner {
          max-width: 1280px; margin: 0 auto;
          display: flex; align-items: center; justify-content: space-between;
          height: 76px;
        }
        .logo { display: flex; align-items: center; gap: 10px; cursor: pointer; }
        .logo-img {
          width: 44px; height: 44px; border-radius: 8px; overflow: hidden;
          flex-shrink: 0; position: relative;
        }
        .logo-name { font-family: 'Cormorant Garamond', serif; font-size: 1.25rem; font-weight: 700; color: #fff; line-height: 1.1; }
        .logo-tag { font-size: 0.55rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold-light); font-weight: 500; }
        .nav-links { display: flex; gap: 2.5rem; list-style: none; }
        .nav-links a {
          font-size: 0.85rem; font-weight: 400; color: rgba(255,255,255,0.75);
          transition: color 0.2s; letter-spacing: 0.03em; position: relative;
        }
        .nav-links a::after {
          content: ''; position: absolute; bottom: -4px; left: 0; width: 0; height: 1.5px;
          background: var(--gold); transition: width 0.3s;
        }
        .nav-links a:hover { color: #fff; }
        .nav-links a:hover::after { width: 100%; }
        .nav-cta {
          background: var(--gold); color: var(--green-deep); border: none; cursor: pointer;
          padding: 0.6rem 1.4rem; border-radius: 6px; font-size: 0.85rem; font-weight: 600;
          font-family: 'Outfit', sans-serif; letter-spacing: 0.03em;
          transition: all 0.2s; display: flex; align-items: center; gap: 6px;
        }
        .nav-cta:hover { background: var(--gold-light); transform: translateY(-1px); box-shadow: 0 4px 15px rgba(200,150,30,0.4); }
        .hamburger { display: none; background: none; border: none; cursor: pointer; padding: 4px; }
        .hamburger span { display: block; width: 24px; height: 2px; background: #fff; margin: 5px 0; transition: all 0.3s; }

        /* ── HERO ── */
        .hero {
          min-height: 100vh;
          background: var(--green-deep);
          display: flex; flex-direction: column; justify-content: center;
          padding: 7rem 2.5rem 5rem;
          position: relative; overflow: hidden;
        }
        .hero-bg-leaves {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            radial-gradient(ellipse at 10% 80%, rgba(74,156,85,0.18) 0%, transparent 55%),
            radial-gradient(ellipse at 90% 15%, rgba(200,150,30,0.12) 0%, transparent 45%),
            radial-gradient(ellipse at 60% 60%, rgba(45,106,53,0.25) 0%, transparent 50%);
        }
        .hero-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 80px 80px;
        }
        .hero-ticker {
          position: absolute; bottom: 0; left: 0; right: 0;
          background: var(--gold); overflow: hidden; height: 38px;
          display: flex; align-items: center;
        }
        .hero-ticker-track {
          display: flex; gap: 4rem; white-space: nowrap;
          animation: ticker 28s linear infinite;
          font-size: 0.75rem; font-weight: 600; color: var(--green-deep);
          text-transform: uppercase; letter-spacing: 0.08em;
        }
        @keyframes ticker { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .hero-content { max-width: 1280px; margin: 0 auto; position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(200,150,30,0.15); border: 1px solid rgba(200,150,30,0.35);
          color: var(--gold-light); padding: 0.4rem 1rem; border-radius: 100px;
          font-size: 0.75rem; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase;
          margin-bottom: 1.75rem;
          animation: fadeSlideUp 0.8s ease both;
        }
        .hero-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(3rem, 6vw, 5.5rem);
          font-weight: 700; color: #fff; line-height: 1.05;
          letter-spacing: -0.02em; margin-bottom: 1.5rem;
          animation: fadeSlideUp 0.8s 0.15s ease both;
        }
        .hero-title .accent { color: var(--gold); display: block; }
        .hero-title .light { color: rgba(255,255,255,0.55); font-weight: 400; font-size: 0.65em; display: block; margin-top: 0.25em; letter-spacing: 0.15em; text-transform: uppercase; font-family: 'Outfit', sans-serif; }
        .hero-desc {
          color: rgba(255,255,255,0.6); font-size: 1rem; line-height: 1.75;
          max-width: 480px; margin-bottom: 2.5rem; font-weight: 300;
          animation: fadeSlideUp 0.8s 0.3s ease both;
        }
        .hero-btns { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 3rem; animation: fadeSlideUp 0.8s 0.45s ease both; }
        .btn-gold {
          background: var(--gold); color: var(--green-deep); padding: 0.85rem 2.2rem;
          border-radius: 6px; font-weight: 600; font-size: 0.9rem;
          transition: all 0.25s; display: inline-flex; align-items: center; gap: 8px;
          border: none; cursor: pointer; font-family: 'Outfit', sans-serif;
        }
        .btn-gold:hover { background: var(--gold-light); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(200,150,30,0.4); }
        .btn-ghost {
          border: 1px solid rgba(255,255,255,0.25); color: rgba(255,255,255,0.85);
          padding: 0.85rem 2.2rem; border-radius: 6px; font-weight: 400; font-size: 0.9rem;
          transition: all 0.25s; display: inline-flex; align-items: center; gap: 8px;
        }
        .btn-ghost:hover { background: rgba(255,255,255,0.08); border-color: rgba(255,255,255,0.5); }
        .hero-highlights { display: flex; gap: 0; animation: fadeSlideUp 0.8s 0.6s ease both; flex-wrap: wrap; }
        .hero-hl {
          display: flex; align-items: center; gap: 8px;
          color: rgba(255,255,255,0.6); font-size: 0.82rem; font-weight: 400;
          padding: 0.5rem 1.2rem 0.5rem 0; border-right: 1px solid rgba(255,255,255,0.1);
          margin-right: 1.2rem;
        }
        .hero-hl:last-child { border-right: none; }
        .hero-hl-dot { width: 7px; height: 7px; background: var(--gold); border-radius: 50%; flex-shrink: 0; }

        .hero-right { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 12px; height: 480px; animation: fadeSlideUp 0.8s 0.2s ease both; }
        .hero-img-main { grid-column: 1; grid-row: 1 / 3; position: relative; border-radius: 12px; overflow: hidden; }
        .hero-img-a { grid-column: 2; grid-row: 1; position: relative; border-radius: 12px; overflow: hidden; }
        .hero-img-b { grid-column: 2; grid-row: 2; position: relative; border-radius: 12px; overflow: hidden; }
        .hero-img-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(26,58,31,0.7) 0%, transparent 50%);
          display: flex; align-items: flex-end; padding: 1rem;
        }
        .hero-img-label { color: #fff; font-size: 0.75rem; font-weight: 500; letter-spacing: 0.05em; }

        /* ── SECTION COMMON ── */
        section { padding: 6rem 2.5rem; }
        .section-inner { max-width: 1280px; margin: 0 auto; }
        .section-tag {
          font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.18em;
          color: var(--green-mid); margin-bottom: 0.75rem;
          display: flex; align-items: center; gap: 10px;
        }
        .section-tag::before { content: ''; width: 28px; height: 2px; background: var(--gold); }
        .section-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2rem, 4vw, 3.25rem); font-weight: 700;
          color: var(--text-dark); line-height: 1.1; letter-spacing: -0.02em; margin-bottom: 1rem;
        }
        .section-desc { color: var(--text-mid); font-size: 1rem; line-height: 1.75; max-width: 540px; font-weight: 300; }

        /* ── REVEAL ANIMATIONS ── */
        @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
        .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s ease, transform 0.7s ease; }
        .reveal.in { opacity: 1; transform: translateY(0); }
        .reveal-delay-1 { transition-delay: 0.1s; }
        .reveal-delay-2 { transition-delay: 0.2s; }

        /* ── ABOUT ── */
        .about { background: #fff; }
        .about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6rem; align-items: center; }
        .about-images { position: relative; height: 520px; }
        .about-img-main {
          position: absolute; top: 0; left: 0; width: 72%; height: 80%;
          border-radius: 16px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.12);
        }
        .about-img-accent {
          position: absolute; bottom: 0; right: 0; width: 52%; height: 50%;
          border-radius: 16px; overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.12);
          border: 4px solid #fff;
        }
        .about-badge {
          position: absolute; top: 40%; left: 62%; transform: translate(-50%, -50%);
          background: var(--gold); color: var(--green-deep); padding: 1rem 1.25rem;
          border-radius: 12px; text-align: center; box-shadow: 0 8px 24px rgba(200,150,30,0.4);
          min-width: 110px; z-index: 2;
        }
        .about-badge-num { font-family: 'Cormorant Garamond', serif; font-size: 2.2rem; font-weight: 700; line-height: 1; }
        .about-badge-label { font-size: 0.68rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 3px; }
        .values-list { list-style: none; margin-top: 1.75rem; }
        .values-list li {
          padding: 0.75rem 0; border-bottom: 1px solid var(--green-pale);
          font-size: 0.92rem; color: var(--text-mid); font-weight: 300;
          display: flex; align-items: center; gap: 12px; transition: color 0.2s;
        }
        .values-list li:hover { color: var(--text-dark); }
        .values-list .vi { color: var(--green-mid); font-size: 1rem; }
        .mission-box {
          margin-top: 2rem; padding: 1.5rem 1.75rem;
          background: var(--green-pale); border-left: 3px solid var(--green-mid);
          border-radius: 0 8px 8px 0;
        }
        .mission-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.15em; color: var(--green-mid); font-weight: 700; margin-bottom: 0.5rem; }
        .mission-text { color: var(--text-mid); font-size: 0.93rem; line-height: 1.65; font-weight: 300; }
        .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-top: 2.5rem; }
        .stat-card { text-align: center; padding: 1.5rem; background: var(--cream); border-radius: 10px; border: 1px solid var(--border); }
        .stat-num { font-family: 'Cormorant Garamond', serif; font-size: 2.5rem; font-weight: 700; color: var(--green-mid); line-height: 1; }
        .stat-label { font-size: 0.78rem; color: var(--text-light); margin-top: 6px; font-weight: 400; }

        /* ── PRODUCTS ── */
        .products { background: var(--cream); }
        .filter-bar { display: flex; gap: 0.75rem; margin-top: 2.5rem; flex-wrap: wrap; }
        .filter-btn {
          padding: 0.5rem 1.4rem; border-radius: 100px; border: 1.5px solid #d4e8d5;
          background: #fff; color: var(--text-mid); cursor: pointer; font-size: 0.85rem;
          font-weight: 500; font-family: 'Outfit', sans-serif; transition: all 0.25s;
        }
        .filter-btn:hover { border-color: var(--green-light); color: var(--green-mid); }
        .filter-btn.active { background: var(--green-mid); color: #fff; border-color: var(--green-mid); box-shadow: 0 4px 14px rgba(45,106,53,0.3); }
        .products-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.75rem; margin-top: 2.5rem; }
        .product-card {
          background: #fff; border-radius: 14px; overflow: hidden;
          border: 1px solid var(--border); transition: all 0.3s ease; cursor: pointer;
        }
        .product-card:hover { transform: translateY(-6px); box-shadow: 0 20px 50px rgba(45,106,53,0.12); border-color: rgba(45,106,53,0.25); }
        .product-img { position: relative; width: 100%; height: 220px; overflow: hidden; }
        .product-img-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(26,58,31,0.65) 0%, transparent 55%);
        }
        .product-cat-badge {
          position: absolute; top: 12px; left: 12px;
          background: var(--gold); color: var(--green-deep);
          padding: 4px 12px; border-radius: 100px; font-size: 0.7rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.08em;
        }
        .product-origin {
          position: absolute; bottom: 12px; left: 12px;
          color: rgba(255,255,255,0.9); font-size: 0.72rem;
        }
        .product-body { padding: 1.25rem 1.5rem 1.5rem; }
        .product-name { font-family: 'Cormorant Garamond', serif; font-size: 1.35rem; font-weight: 700; color: var(--text-dark); margin-bottom: 0.35rem; }
        .product-desc { font-size: 0.82rem; color: var(--text-light); margin-bottom: 1rem; }
        .product-meta { display: flex; justify-content: space-between; align-items: center; }
        .product-season { font-size: 0.75rem; color: var(--text-light); }
        .product-inquiry-btn {
          background: var(--green-pale); color: var(--green-mid); border: none; cursor: pointer;
          padding: 6px 16px; border-radius: 100px; font-size: 0.78rem; font-weight: 600;
          font-family: 'Outfit', sans-serif; transition: all 0.2s;
        }
        .product-inquiry-btn:hover { background: var(--green-mid); color: #fff; }

        /* ── SERVICES ── */
        .services-section { background: var(--green-deep); }
        .services-section .section-tag { color: var(--gold-light); }
        .services-section .section-tag::before { background: var(--gold); }
        .services-section .section-title { color: #fff; }
        .services-section .section-desc { color: rgba(255,255,255,0.5); }
        .services-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1px; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; overflow: hidden; margin-top: 3rem; }
        .service-item { background: var(--green-deep); padding: 2rem 1.5rem; transition: background 0.25s; }
        .service-item:hover { background: rgba(255,255,255,0.04); }
        .service-icon { font-size: 1.75rem; margin-bottom: 1.25rem; display: block; }
        .service-title { font-size: 0.95rem; font-weight: 600; color: #fff; margin-bottom: 0.5rem; }
        .service-desc { font-size: 0.8rem; color: rgba(255,255,255,0.45); line-height: 1.55; font-weight: 300; }
        .process-wrap { margin-top: 4rem; }
        .process-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.15em; color: var(--gold); font-weight: 600; margin-bottom: 1.75rem; }
        .process-strip { display: flex; align-items: stretch; }
        .process-step { flex: 1; position: relative; padding: 1.5rem 1rem; text-align: center; }
        .process-step::after { content: '›'; position: absolute; right: -8px; top: 50%; transform: translateY(-50%); color: var(--gold); font-size: 1.5rem; }
        .process-step:last-child::after { display: none; }
        .step-num { font-family: 'Cormorant Garamond', serif; font-size: 2.5rem; font-weight: 700; color: rgba(200,150,30,0.25); line-height: 1; }
        .step-label { font-size: 0.75rem; color: rgba(255,255,255,0.55); margin-top: 6px; font-weight: 400; line-height: 1.3; }

        /* ── GLOBAL / CERTS ── */
        .global-section { background: #fff; }
        .global-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6rem; align-items: start; }
        .markets-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2rem; }
        .market-card {
          padding: 1.25rem; border: 1.5px solid var(--border); border-radius: 10px;
          transition: all 0.25s; background: var(--cream);
        }
        .market-card:hover { border-color: var(--green-mid); background: var(--green-pale); transform: translateY(-2px); }
        .market-flag { font-size: 1.5rem; margin-bottom: 0.5rem; }
        .market-name { font-family: 'Cormorant Garamond', serif; font-size: 1.1rem; font-weight: 700; color: var(--text-dark); }
        .market-countries { font-size: 0.75rem; color: var(--text-light); margin-top: 3px; font-weight: 300; }
        .certs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 2rem; }
        .cert-card {
          padding: 1.5rem; background: var(--cream); border: 1.5px solid var(--border);
          border-radius: 10px; transition: all 0.25s; display: flex; gap: 1rem; align-items: flex-start;
        }
        .cert-card:hover { border-color: var(--gold); background: #fff; }
        .cert-icon { font-size: 1.5rem; flex-shrink: 0; }
        .cert-code { font-family: 'Cormorant Garamond', serif; font-size: 1.3rem; font-weight: 700; color: var(--green-mid); line-height: 1; }
        .cert-name { font-size: 0.75rem; color: var(--text-light); margin-top: 3px; font-weight: 300; }

        /* ── TESTIMONIALS ── */
        .testimonials { background: var(--green-pale); padding: 5rem 2.5rem; }
        .testimonial-track { position: relative; min-height: 180px; }
        .testimonial-slide { position: absolute; inset: 0; opacity: 0; transform: translateY(12px); transition: all 0.5s ease; pointer-events: none; }
        .testimonial-slide.active { opacity: 1; transform: translateY(0); pointer-events: auto; }
        .testimonial-card { background: #fff; border-radius: 16px; padding: 2.5rem; border: 1px solid rgba(45,106,53,0.1); box-shadow: 0 4px 30px rgba(45,106,53,0.06); max-width: 700px; margin: 0 auto; }
        .testimonial-stars { color: var(--gold); font-size: 1rem; letter-spacing: 2px; margin-bottom: 1rem; }
        .testimonial-text { font-size: 1.1rem; color: var(--text-mid); line-height: 1.7; font-style: italic; font-family: 'Cormorant Garamond', serif; }
        .testimonial-author { margin-top: 1.5rem; display: flex; align-items: center; gap: 12px; }
        .testimonial-avatar { width: 42px; height: 42px; background: var(--green-mid); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1rem; color: #fff; font-weight: 600; flex-shrink: 0; }
        .testimonial-name { font-size: 0.9rem; font-weight: 600; color: var(--text-dark); }
        .testimonial-country { font-size: 0.78rem; color: var(--text-light); }
        .testimonial-dots { display: flex; gap: 8px; justify-content: center; margin-top: 2rem; }
        .t-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(45,106,53,0.2); cursor: pointer; transition: all 0.2s; border: none; padding: 0; }
        .t-dot.active { background: var(--green-mid); width: 24px; border-radius: 4px; }

        /* ── CONTACT ── */
        .contact-section { background: var(--cream); }
        .contact-grid { display: grid; grid-template-columns: 1fr 1.1fr; gap: 5rem; }
        .contact-items { margin-top: 2.5rem; display: flex; flex-direction: column; }
        .contact-item { display: flex; align-items: flex-start; gap: 1rem; padding: 1.1rem 0; border-bottom: 1px solid var(--border); }
        .contact-icon-wrap { width: 40px; height: 40px; background: var(--green-pale); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
        .c-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-light); font-weight: 600; }
        .c-val { font-size: 0.95rem; color: var(--text-dark); margin-top: 2px; }
        .whatsapp-btn { display: inline-flex; align-items: center; gap: 10px; margin-top: 2rem; background: #25d366; color: #fff; padding: 0.85rem 1.75rem; border-radius: 8px; font-weight: 600; font-size: 0.9rem; transition: all 0.2s; box-shadow: 0 4px 16px rgba(37,211,102,0.3); }
        .whatsapp-btn:hover { background: #1ebe59; transform: translateY(-2px); }
        .contact-form { background: #fff; padding: 2.75rem; border-radius: 16px; border: 1px solid var(--border); box-shadow: 0 4px 40px rgba(0,0,0,0.05); }
        .form-title { font-family: 'Cormorant Garamond', serif; font-size: 1.75rem; font-weight: 700; color: var(--text-dark); margin-bottom: 0.25rem; }
        .form-subtitle { font-size: 0.85rem; color: var(--text-light); margin-bottom: 2rem; font-weight: 300; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .form-group { margin-bottom: 1.1rem; }
        .form-label { display: block; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-mid); margin-bottom: 0.4rem; font-weight: 600; }
        .form-input { width: 100%; padding: 0.75rem 1rem; border: 1.5px solid #e0ece1; border-radius: 8px; font-family: 'Outfit', sans-serif; font-size: 0.9rem; color: var(--text-dark); outline: none; transition: border-color 0.2s; background: var(--cream); }
        .form-input:focus { border-color: var(--green-mid); background: #fff; }
        .form-textarea { resize: vertical; min-height: 110px; }
        .submit-btn { width: 100%; background: var(--green-mid); color: #fff; border: none; cursor: pointer; padding: 0.9rem; border-radius: 8px; font-size: 0.9rem; font-weight: 600; font-family: 'Outfit', sans-serif; transition: all 0.25s; margin-top: 0.5rem; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .submit-btn:hover:not(:disabled) { background: var(--green-deep); transform: translateY(-1px); box-shadow: 0 6px 20px rgba(45,106,53,0.3); }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .form-success { background: #e8f5e9; border: 1px solid #a5d6a7; border-radius: 10px; padding: 1.25rem 1.5rem; margin-top: 1rem; display: flex; align-items: center; gap: 10px; color: var(--green-deep); font-size: 0.92rem; font-weight: 500; }
        .form-error { background: #fdecea; border: 1px solid #f5c6c6; border-radius: 10px; padding: 1.25rem 1.5rem; margin-top: 1rem; display: flex; align-items: center; gap: 10px; color: #b71c1c; font-size: 0.92rem; font-weight: 500; }

        /* ── FOOTER ── */
        footer { background: var(--green-deep); padding: 4rem 2.5rem 2rem; border-top: 1px solid rgba(255,255,255,0.06); }
        .footer-top { max-width: 1280px; margin: 0 auto; display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 3rem; padding-bottom: 3rem; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .footer-brand-desc { color: rgba(255,255,255,0.4); font-size: 0.85rem; line-height: 1.7; margin-top: 1rem; font-weight: 300; }
        .footer-col-title { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.15em; color: var(--gold); font-weight: 700; margin-bottom: 1.25rem; }
        .footer-links { list-style: none; display: flex; flex-direction: column; gap: 0.6rem; }
        .footer-links a { font-size: 0.83rem; color: rgba(255,255,255,0.45); transition: color 0.2s; font-weight: 300; }
        .footer-links a:hover { color: rgba(255,255,255,0.85); }
        .footer-bottom { max-width: 1280px; margin: 2rem auto 0; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .footer-copy { font-size: 0.78rem; color: rgba(255,255,255,0.3); font-weight: 300; }

        /* ── MEDIA ── */
        @media (max-width: 1024px) {
          .hero-content { grid-template-columns: 1fr; }
          .hero-right { display: none; }
          .about-grid, .global-grid, .contact-grid { grid-template-columns: 1fr; gap: 3rem; }
          .about-images { height: 300px; }
          .products-grid { grid-template-columns: 1fr 1fr; }
          .services-grid { grid-template-columns: 1fr 1fr 1fr; }
          .footer-top { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 768px) {
          .nav-links, .nav-cta { display: none; }
          .hamburger { display: block; }
          .products-grid { grid-template-columns: 1fr; }
          .services-grid { grid-template-columns: 1fr 1fr; }
          .stats-row { grid-template-columns: 1fr 1fr; }
          .form-row { grid-template-columns: 1fr; }
          .footer-top { grid-template-columns: 1fr; }
          .hero-btns { flex-direction: column; }
          .process-strip { flex-direction: column; gap: 0.5rem; }
          .process-step::after { display: none; }
          .markets-grid { grid-template-columns: 1fr; }
        }

        .leaf-float { position: absolute; pointer-events: none; opacity: 0.06; font-size: 4rem; animation: floatLeaf 8s ease-in-out infinite; }
        @keyframes floatLeaf { 0%,100% { transform: rotate(-10deg) translateY(0); } 50% { transform: rotate(10deg) translateY(-20px); } }
      `}</style>

      {/* ── NAV ── */}
      <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-inner">
          <a href="#home" className="logo">
            <div className="logo-img">
              <Image src="/images/mdt_logo.jpeg" alt="MDT International Logo" fill sizes="44px" style={{ objectFit: "cover" }} />
            </div>
            <div>
              <div className="logo-name">MDT International</div>
              <div className="logo-tag">EXIM · Est. India</div>
            </div>
          </a>
          <ul className="nav-links">
            {navLinks.map(l => <li key={l}><a href={`#${l.toLowerCase()}`}>{l}</a></li>)}
          </ul>
          <button className="nav-cta">📞 Get Quote</button>
          <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="home" className="hero">
        <div className="hero-bg-leaves" />
        <div className="hero-grid" />
        <span className="leaf-float" style={{ top: "15%", right: "8%", animationDelay: "0s" }}>🌿</span>
        <span className="leaf-float" style={{ bottom: "20%", right: "20%", animationDelay: "3s" }}>🍃</span>
        <span className="leaf-float" style={{ top: "40%", left: "2%", animationDelay: "5s" }}>🌱</span>
        <div className="hero-content">
          <div className="hero-left">
            <div className="hero-badge">🌍 Trusted Global Export Partner from India</div>
            <h1 className="hero-title">
              MDT International
              <span className="accent">EXIM</span>
              <span className="light">Premium Agriculture Exports</span>
            </h1>
            <p className="hero-desc">
              A reliable and growing export-import company based in India. We specialize in supplying high-quality agricultural products to international markets with a strong commitment to trust, quality, and timely delivery.
            </p>
            <div className="hero-btns">
              <a href="#contact" className="btn-gold">Send Inquiry Now →</a>
              <a href="#products" className="btn-ghost">Explore Products</a>
            </div>
            <div className="hero-highlights">
              {["Global Export Services", "Premium Quality", "Competitive Pricing", "On-Time Delivery"].map(h => (
                <div className="hero-hl" key={h}><span className="hero-hl-dot" />{h}</div>
              ))}
            </div>
          </div>
          <div className="hero-right">
            <div className="hero-img-main">
              <Image src="/images/mango.jpg" alt="Alphonso Mango" fill loading="eager" sizes="(max-width: 1024px) 100vw, 33vw" style={{ objectFit: "cover" }} />
              <div className="hero-img-overlay"><span className="hero-img-label">Alphonso Mango · Maharashtra</span></div>
            </div>
            <div className="hero-img-a">
              <Image src="/images/grapes.jpg" alt="Fresh Grapes" fill sizes="(max-width: 1024px) 50vw, 17vw" style={{ objectFit: "cover" }} />
              <div className="hero-img-overlay"><span className="hero-img-label">Fresh Grapes</span></div>
            </div>
            <div className="hero-img-b">
              <Image src="/images/pomegranate.jpg" alt="Pomegranate" fill sizes="(max-width: 1024px) 50vw, 17vw" style={{ objectFit: "cover" }} />
              <div className="hero-img-overlay"><span className="hero-img-label">Pomegranate</span></div>
            </div>
          </div>
        </div>
        <div className="hero-ticker">
          <div className="hero-ticker-track">
            {[...Array(2)].map((_, i) => (
              <span key={i} style={{ display: "flex", gap: "4rem" }}>
                {"Fresh Grapes · Alphonso Mango · Red Onion · Indian Maize · Pomegranate · Fresh Potato · Spices · Pulses · Grains · Vegetables · Fruits · Premium Export Quality ·".split("·").map((t, j) => (
                  <span key={j}>{t.trim()} {j % 3 === 0 ? "🌾" : j % 3 === 1 ? "🥭" : "🍇"}</span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section id="about" className="about">
        <div className="section-inner">
          <div ref={aboutRef} className="about-grid">
            <div className={`reveal ${aboutVisible ? "in" : ""}`}>
              <div className="about-images">
                <div className="about-img-main">
                  <Image src="/images/onion.jpg" alt="Red Onion Fields" fill sizes="(max-width: 1024px) 72vw, 36vw" style={{ objectFit: "cover" }} />
                </div>
                <div className="about-img-accent">
                  <Image src="/images/maize.jpg" alt="Indian Maize" fill sizes="(max-width: 1024px) 52vw, 26vw" style={{ objectFit: "cover" }} />
                </div>
                <div className="about-badge">
                  <div className="about-badge-num">10+</div>
                  <div className="about-badge-label">Years of Trust</div>
                </div>
              </div>
            </div>
            <div>
              <div className={`reveal ${aboutVisible ? "in" : ""} reveal-delay-1`}>
                <div className="section-tag">About Us</div>
                <h2 className="section-title">MDT International EXIM</h2>
                <p className="section-desc">A dynamic export-import company dedicated to connecting India&apos;s finest agricultural produce with global markets.</p>
                <ul className="values-list">
                  <li><span className="vi">✓</span> Maintaining high product quality standards</li>
                  <li><span className="vi">✓</span> Delivering orders on time, every time</li>
                  <li><span className="vi">✓</span> Providing competitive pricing for all markets</li>
                  <li><span className="vi">✓</span> Building lasting trust with global clients</li>
                </ul>
                <div className="mission-box">
                  <div className="mission-label">Our Mission</div>
                  <div className="mission-text">To become a trusted global supplier by delivering quality agricultural products and reliable services, expanding our presence across international markets.</div>
                </div>
              </div>
              <div className={`stats-row reveal ${aboutVisible ? "in" : ""} reveal-delay-2`}>
                <div className="stat-card"><div className="stat-num"><Counter target={100} suffix="+" /></div><div className="stat-label">International Clients</div></div>
                <div className="stat-card"><div className="stat-num"><Counter target={15} suffix="+" /></div><div className="stat-label">Countries Reached</div></div>
                <div className="stat-card"><div className="stat-num"><Counter target={4} /></div><div className="stat-label">Global Regions</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRODUCTS ── */}
      <section id="products" className="products">
        <div className="section-inner">
          <div ref={productsRef}>
            <div className={`reveal ${productsVisible ? "in" : ""}`}>
              <div className="section-tag">Our Products</div>
              <h2 className="section-title">Farm-Fresh. Export-Ready.</h2>
              <p className="section-desc">Carefully sourced from India&apos;s best growing regions, processed and packed to meet international quality standards.</p>
            </div>
            <div className={`filter-bar reveal ${productsVisible ? "in" : ""} reveal-delay-1`}>
              {categories.map(cat => (
                <button key={cat} className={`filter-btn ${activeCategory === cat ? "active" : ""}`} onClick={() => setActiveCategory(cat)}>
                  {cat === "All" ? "🌿 All Products" : cat === "Fruits" ? "🍎 Fruits" : cat === "Vegetables" ? "🥦 Vegetables" : "🌾 Grains"}
                </button>
              ))}
            </div>
            <div className="products-grid">
              {filteredProducts.map((p, i) => (
                <div key={p.name} className={`product-card reveal ${productsVisible ? "in" : ""}`} style={{ transitionDelay: `${0.1 + i * 0.08}s` }}>
                  <div className="product-img">
                    <Image src={p.image} alt={p.name} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" style={{ objectFit: "cover" }} />
                    <div className="product-img-overlay" />
                    <span className="product-cat-badge">{p.category}</span>
                    <div className="product-origin">📍 {p.origin}</div>
                  </div>
                  <div className="product-body">
                    <div className="product-name">{p.name}</div>
                    <div className="product-desc">{p.desc}</div>
                    <div className="product-meta">
                      <span className="product-season">📅 {p.season}</span>
                      <a href="#contact"><button className="product-inquiry-btn">Inquire →</button></a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="services" className="services-section">
        <div className="section-inner">
          <div ref={servicesRef}>
            <div className={`reveal ${servicesVisible ? "in" : ""}`}>
              <div className="section-tag">Export Services</div>
              <h2 className="section-title">Complete Export Solutions</h2>
              <p className="section-desc">End-to-end export services ensuring smooth and hassle-free international trade from farm to destination.</p>
            </div>
            <div className={`services-grid reveal ${servicesVisible ? "in" : ""} reveal-delay-1`}>
              {services.map(s => (
                <div className="service-item" key={s.title}>
                  <span className="service-icon">{s.icon}</span>
                  <div className="service-title">{s.title}</div>
                  <div className="service-desc">{s.desc}</div>
                </div>
              ))}
            </div>
            <div className={`process-wrap reveal ${servicesVisible ? "in" : ""} reveal-delay-2`}>
              <div className="process-label">Our Export Process</div>
              <div className="process-strip">
                {steps.map(s => (
                  <div className="process-step" key={s.num}>
                    <div className="step-num">{s.num}</div>
                    <div className="step-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── GLOBAL / CERTS ── */}
      <section id="global" className="global-section">
        <div className="section-inner">
          <div ref={globalRef} className="global-grid">
            <div>
              <div className={`reveal ${globalVisible ? "in" : ""}`}>
                <div className="section-tag">Global Presence</div>
                <h2 className="section-title">Reaching Every Corner of the World</h2>
                <p className="section-desc">Serving clients across multiple countries, building strong long-term partnerships.</p>
              </div>
              <div className={`markets-grid reveal ${globalVisible ? "in" : ""} reveal-delay-1`}>
                {markets.map(m => (
                  <div className="market-card" key={m.name}>
                    <div className="market-flag">{m.flag}</div>
                    <div className="market-name">{m.name}</div>
                    <div className="market-countries">{m.countries}</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className={`reveal ${globalVisible ? "in" : ""} reveal-delay-1`}>
                <div className="section-tag">Certifications</div>
                <h2 className="section-title" style={{ fontSize: "2rem" }}>Certified &amp; Compliant</h2>
                <p className="section-desc">Operating with all required legal certifications and following international trade regulations.</p>
              </div>
              <div className={`certs-grid reveal ${globalVisible ? "in" : ""} reveal-delay-2`}>
                {certifications.map(c => (
                  <div className="cert-card" key={c.code}>
                    <span className="cert-icon">{c.icon}</span>
                    <div><div className="cert-code">{c.code}</div><div className="cert-name">{c.name}</div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="testimonials">
        <div className="section-inner" style={{ textAlign: "center" }}>
          <div className="section-tag" style={{ justifyContent: "center" }}>Testimonials</div>
          <h2 className="section-title" style={{ textAlign: "center" }}>What Our Clients Say</h2>
          <div style={{ marginTop: "3rem" }}>
            <div className="testimonial-track">
              {testimonials.map((t, i) => (
                <div key={i} className={`testimonial-slide ${i === activeTestimonial ? "active" : ""}`}>
                  <div className="testimonial-card">
                    <div className="testimonial-stars">{"★".repeat(t.rating)}</div>
                    <div className="testimonial-text">{t.text}</div>
                    <div className="testimonial-author">
                      <div className="testimonial-avatar">{t.author[0]}</div>
                      <div><div className="testimonial-name">{t.author}</div><div className="testimonial-country">{t.country}</div></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="testimonial-dots">
              {testimonials.map((_, i) => (
                <button key={i} className={`t-dot ${i === activeTestimonial ? "active" : ""}`} onClick={() => setActiveTestimonial(i)} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contact" className="contact-section">
        <div className="section-inner">
          <div ref={contactRef} className="contact-grid">
            <div>
              <div className={`reveal ${contactVisible ? "in" : ""}`}>
                <div className="section-tag">Get In Touch</div>
                <h2 className="section-title">Let&apos;s Start a Partnership</h2>
                <p className="section-desc">Send us your inquiry and we will get back to you within 24 hours. We welcome bulk orders and long-term partnerships.</p>
              </div>
              <div className={`contact-items reveal ${contactVisible ? "in" : ""} reveal-delay-1`}>
                <div className="contact-item">
                  <div className="contact-icon-wrap">📍</div>
                  <div><div className="c-label">Address</div><div className="c-val">Satara, Maharashtra, India</div></div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon-wrap">📞</div>
                  <div>
                    <div className="c-label">Phone</div>
                    <div className="c-val">+91 97641 90723</div>
                    <div className="c-val">+91 97358 73231</div>
                  </div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon-wrap">📧</div>
                  <div><div className="c-label">Email</div><div className="c-val">mdtexports@gmail.com</div></div>
                </div>
                <div className="contact-item">
                  <div className="contact-icon-wrap">⏰</div>
                  <div><div className="c-label">Response Time</div><div className="c-val">Within 24 hours</div></div>
                </div>
              </div>
              <a href="https://wa.me/919764190723" className={`whatsapp-btn reveal ${contactVisible ? "in" : ""} reveal-delay-2`} target="_blank" rel="noopener noreferrer">
                💬 WhatsApp Us Now
              </a>
            </div>

            {/* ── CONTACT FORM ── */}
            <div className={`reveal ${contactVisible ? "in" : ""} reveal-delay-1`}>
              <div className="contact-form">
                <div className="form-title">Send an Inquiry</div>
                <div className="form-subtitle">Fill out the form and our team will contact you shortly.</div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input className="form-input" type="text" name="name" placeholder="Your name" value={formData.name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <input className="form-input" type="text" name="company" placeholder="Company name" value={formData.company} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input className="form-input" type="email" name="email" placeholder="your@email.com" value={formData.email} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-input" type="text" name="country" placeholder="Your country" value={formData.country} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Product of Interest</label>
                  <select className="form-input" name="product" value={formData.product} onChange={handleChange}>
                    <option value="">Select a product</option>
                    {products.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                    <option value="Other">Other / Multiple Products</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Message *</label>
                  <textarea className="form-input form-textarea" name="message" placeholder="Tell us about your requirements, quantity, destination..." value={formData.message} onChange={handleChange} />
                </div>
                <button className="submit-btn" onClick={handleSubmit} disabled={formStatus === "sending"}>
                  {formStatus === "sending" ? "Sending…" : "Send Inquiry 🌾"}
                </button>
                {formStatus === "success" && (
                  <div className="form-success">✅ Inquiry sent! We&apos;ll get back to you within 24 hours.</div>
                )}
                {formStatus === "error" && (
                  <div className="form-error">❌ Something went wrong. Please try again or WhatsApp us directly.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer>
        <div className="footer-top">
          <div>
            <div className="logo">
              <div className="logo-img">
                <Image src="/images/mdt_logo.jpeg" alt="MDT International Logo" fill sizes="44px" style={{ objectFit: "cover" }} />
              </div>
              <div>
                <div className="logo-name">MDT International</div>
                <div className="logo-tag">EXIM · Est. India</div>
              </div>
            </div>
            <p className="footer-brand-desc">Connecting India&apos;s finest agricultural produce with the world. Quality, reliability, and trust — since day one.</p>
          </div>
          <div>
            <div className="footer-col-title">Navigation</div>
            <ul className="footer-links">{navLinks.map(l => <li key={l}><a href={`#${l.toLowerCase()}`}>{l}</a></li>)}</ul>
          </div>
          <div>
            <div className="footer-col-title">Products</div>
            <ul className="footer-links">{products.map(p => <li key={p.name}><a href="#products">{p.name}</a></li>)}</ul>
          </div>
          <div>
            <div className="footer-col-title">Contact</div>
            <ul className="footer-links">
              <li><a href="tel:+919764190723">+91 97641 90723</a></li>
              <li><a href="tel:+919735873231">+91 9730587231</a></li>
              <li><a href="mailto:mdtexports@gmail.com">mdtexports@gmail.com</a></li>
              <li><a href="#">96,Bhople Nagar Solapur</a></li>
              <li><a href="https://wa.me/919764190723" target="_blank" rel="noopener noreferrer">WhatsApp Us</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-copy">© {new Date().getFullYear()} MDT International EXIM. All rights reserved.</span>
          <span className="footer-copy">🌾 Made with pride in India</span>
        </div>
      </footer>
    </>
  );
}