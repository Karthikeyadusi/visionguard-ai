import React from 'react';
import { 
  Shield, 
  Search, 
  Lock, 
  Activity, 
  Video, 
  Cloud, 
  Code, 
  CheckCircle, 
  ArrowRight,
  Terminal,
  Cpu
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

export default function LandingPage({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="bg-surface text-on-surface font-sans selection:bg-primary selection:text-on-primary min-h-screen overflow-x-hidden">
      {/* TopNavBar */}
      <nav className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl flex justify-between items-center px-8 py-4 max-w-full mx-auto">
        <div className="text-xl font-black tracking-tighter text-on-background">VisionGuard AI</div>
        <div className="hidden md:flex gap-8 items-center">
          <a className="font-headline tracking-tighter text-xs font-bold uppercase text-on-background/70 hover:text-primary transition-colors" href="#">Features</a>
          <a className="font-headline tracking-tighter text-xs font-bold uppercase text-on-background/70 hover:text-primary transition-colors" href="#">Technology</a>
          <a className="font-headline tracking-tighter text-xs font-bold uppercase text-on-background/70 hover:text-primary transition-colors" href="#">Case Studies</a>
          <a className="font-headline tracking-tighter text-xs font-bold uppercase text-on-background/70 hover:text-primary transition-colors" href="#">Pricing</a>
        </div>
        <div className="flex items-center gap-6">
          <button className="font-headline tracking-tighter text-xs font-bold uppercase text-on-background/70 hover:text-primary transition-colors">Login</button>
          <button 
            onClick={onEnter}
            className="primary-gradient text-on-primary px-6 py-2 rounded-full font-headline text-xs font-bold uppercase tracking-tighter hover:scale-95 transition-transform shadow-[0_0_20px_rgba(75,226,119,0.3)]"
          >
            Request Demo
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden min-h-screen flex items-center">
        <div className="absolute top-1/4 -right-1/4 w-[600px] h-[600px] emerald-glow rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 -left-1/4 w-[600px] h-[600px] emerald-glow rounded-full blur-[100px] pointer-events-none"></div>
        <div className="container mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative z-10"
          >
            <span className="inline-block font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-primary mb-6">Securing Global Logistics</span>
            <h1 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tighter leading-[0.9] text-on-background mb-8">
              VisionGuard AI: The New Standard in Container Intelligence
            </h1>
            <p className="text-lg md:text-xl text-on-surface/70 leading-relaxed mb-10 max-w-xl">
              A high-performance real-time container inspection system powered by the Sentinel AI unit. Detect damage, verify seals, and ensure 100% compliance in seconds.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={onEnter}
                className="primary-gradient text-on-primary px-8 py-4 rounded-full font-headline text-sm font-bold uppercase tracking-tighter hover:scale-95 transition-transform"
              >
                Request Demo
              </button>
              <button className="bg-transparent border border-outline-variant/30 text-primary px-8 py-4 rounded-full font-headline text-sm font-bold uppercase tracking-tighter hover:bg-primary/5 transition-colors">
                Watch Overview
              </button>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative lg:-mr-32"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-outline-variant/20">
              <img 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCFdXpyV6vX3DFqPbd8pRAmyRWiHnYOIB6Fm-eag4x1pInVRmU9ldoMhSYKZtaj61_HUkVJ2mdSFhBpd2xKV_st2BDQpCbHIN8g0DKGdrLeS8l3zABGDlqDP88ikhOPsYmJg6Kn2SylSPaKqjoqgEF1ZIIdErqWFLYws2_gsPO98HNgTb51tjtlozvc7cv32OSOPnPvJj309-s5_qLYqiKClGzvKHhDLs5hU5r3AdN53DIshKmS8SzOBORHw-9l8bG0483Hw-Ic_0A"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 pointer-events-none border-[12px] border-primary/10"></div>
              <div className="absolute top-10 left-10 p-4 glass-card rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 bg-primary rounded-full animate-pulse"></span>
                  <span className="font-sans text-[10px] tracking-widest uppercase text-primary">Sentinel Active</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-surface-container-low relative">
        <div className="container mx-auto px-8">
          <div className="flex flex-col items-center text-center mb-24">
            <h2 className="font-headline text-4xl md:text-6xl font-extrabold tracking-tighter text-on-background mb-6">From Manual Errors to Machine Precision</h2>
            <div className="w-1 h-10 bg-outline-variant/30 my-8"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Search className="text-primary w-8 h-8" />}
              title="Instant Damage Detection"
              description="Identify structural flaws, corrosion, and dents with 99.2% accuracy in milliseconds."
              label="Precision Rating: 99.2%"
            />
            <FeatureCard 
              icon={<Lock className="text-primary w-8 h-8" />}
              title="Automated Seal Verification"
              description="Eliminate manual logs. Sentinel verifies security seals instantly through ultra-high res imaging."
              label="No more manual logs"
            />
            <FeatureCard 
              icon={<Activity className="text-primary w-8 h-8" />}
              title="Real-Time Dashboard"
              description="Centralize all port movements and terminal data into the Sentinel OS operational interface."
              label="The Sentinel OS"
            />
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-32 bg-surface relative overflow-hidden">
        <div className="container mx-auto px-8">
          <div className="flex flex-col lg:flex-row gap-20 items-center">
            <div className="flex-1">
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-primary mb-6">The Workflow</span>
              <h2 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tighter text-on-background mb-12">Three Steps to Total Terminal Control.</h2>
              <div className="space-y-12">
                <StepItem 
                  number="01" 
                  title="Capture" 
                  desc="Sentinel nodes capture 4K multimodal data from high-speed camera arrays as containers pass through the terminal gates." 
                />
                <StepItem 
                  number="02" 
                  title="Analyze" 
                  desc="Our proprietary AI models process surface geometry and security markers, identifying anomalies that human eyes often miss." 
                />
                <StepItem 
                  number="03" 
                  title="Resolve" 
                  desc="Operational data is instantly synced to the dashboard, allowing for immediate clearance or manual intervention." 
                />
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="aspect-square bg-surface-container-high rounded-xxl border border-outline-variant/10 p-8 flex items-center justify-center relative">
                <div className="absolute inset-0 primary-gradient opacity-5 blur-[100px] rounded-full"></div>
                <div className="relative z-10 w-full h-full border border-primary/20 rounded-xl overflow-hidden shadow-2xl">
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6Et4Ie3AOk-t1kTE-pOD1cOjTxwi18_cbwkSRCTcB-Xtp6KnR0RpWmJcWWqwNaHNAn85uy1m_IywiTvfMkSq_WO0CisBzv1zOG7VPVst1NkhZ-UBhns5Asx-8meL2MQgw4hU9Ek3jw4maGk36exQmMx-O_SwhqnZfweWV9YeCuZHzvyiUwyC0NA2ESggboHexzpyxhxMYhsqdUoHU1YH3yoe5L7OZN4E69GPDdQ7CYHtuBKc2KO7I2VwtlqCalYPLWaFg2Icc5bk" 
                    alt="AI analysis visualization"
                    className="w-full h-full object-cover opacity-80"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-primary/10 flex items-center justify-center">
                    <div className="w-32 h-32 border-2 border-primary rounded-full animate-ping opacity-20"></div>
                    <div className="w-16 h-16 border-2 border-primary rounded-full animate-ping opacity-40"></div>
                    <Shield className="text-primary w-12 h-12" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-32 bg-surface">
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <div className="grid grid-cols-2 gap-4">
                <IntegrationItem icon={<Video />} title="CCTV Feed" desc="Plug-and-play with existing networks." />
                <IntegrationItem icon={<Cloud />} title="Cloud Edge" desc="Processing at the source." className="mt-8" />
                <IntegrationItem icon={<Code />} title="REST API" desc="Simple ERP integration." />
                <IntegrationItem icon={<Shield />} title="Compliant" desc="Meets maritime standards." className="mt-8" />
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <span className="font-sans text-[10px] font-medium uppercase tracking-[0.2em] text-primary mb-6">Seamless Connectivity</span>
              <h2 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tighter text-on-background mb-8 leading-[1]">Works with your existing CCTV and infrastructure.</h2>
              <p className="text-lg text-on-surface/70 mb-10 leading-relaxed">VisionGuard is designed for minimal friction. Our software layers over your existing hardware, transforming standard security cameras into intelligent inspection nodes without costly upgrades.</p>
              <a className="inline-flex items-center gap-2 font-headline font-bold text-xs tracking-tighter text-primary uppercase group" href="#">
                Explore Integration Docs
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-8">
          <div className="glass-card rounded-[2rem] p-16 md:p-24 text-center relative overflow-hidden">
            <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-primary/10 blur-[120px] rounded-full pointer-events-none"></div>
            <h2 className="font-headline text-5xl md:text-7xl font-extrabold tracking-tighter text-on-background mb-10">Secure Your Port Operations Today.</h2>
            <div className="flex flex-col md:flex-row justify-center gap-6 items-center">
              <button 
                onClick={onEnter}
                className="primary-gradient text-on-primary px-12 py-5 rounded-full font-headline text-lg font-bold uppercase tracking-tighter hover:scale-95 transition-transform"
              >
                Request Demo
              </button>
              <button className="text-on-surface font-headline font-bold uppercase tracking-tighter border-b border-primary/50 pb-1 hover:text-primary transition-colors">
                Talk to an Intelligence Expert
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface-container-lowest w-full border-t border-outline-variant/20 flex flex-col md:flex-row justify-between items-center px-12 py-16 gap-8">
        <div className="flex flex-col gap-4 items-center md:items-start">
          <div className="text-lg font-black text-on-background">VisionGuard AI</div>
          <p className="font-headline tracking-widest text-[10px] uppercase text-on-surface/50">© 2024 VisionGuard AI. Kinetic Vault Security.</p>
        </div>
        <div className="flex gap-8">
          <a className="font-headline tracking-widest text-[10px] uppercase text-on-surface/50 hover:text-white transition-opacity" href="#">Privacy Policy</a>
          <a className="font-headline tracking-widest text-[10px] uppercase text-on-surface/50 hover:text-white transition-opacity" href="#">Terms of Service</a>
          <a className="font-headline tracking-widest text-[10px] uppercase text-on-surface/50 hover:text-white transition-opacity" href="#">Contact Support</a>
        </div>
        <div className="flex gap-4">
          <div className="w-8 h-8 rounded-full border border-outline-variant/30 flex items-center justify-center text-on-surface/50 hover:text-primary hover:border-primary transition-all cursor-pointer">
            <Terminal size={14} />
          </div>
          <div className="w-8 h-8 rounded-full border border-outline-variant/30 flex items-center justify-center text-on-surface/50 hover:text-primary hover:border-primary transition-all cursor-pointer">
            <Cpu size={14} />
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, label }: { icon: React.ReactNode, title: string, description: string, label: string }) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="glass-card p-10 rounded-2xl group hover:bg-surface-container-highest/60 transition-all duration-500"
    >
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-8">
        {icon}
      </div>
      <h3 className="font-headline text-2xl font-bold tracking-tight text-on-background mb-4">{title}</h3>
      <p className="text-on-surface/60 leading-relaxed mb-6">{description}</p>
      <div className="font-sans text-[10px] tracking-widest text-primary/80 uppercase">{label}</div>
    </motion.div>
  );
}

function IntegrationItem({ icon, title, desc, className }: { icon: React.ReactNode, title: string, desc: string, className?: string }) {
  return (
    <div className={cn("bg-surface-container rounded-xl p-8 border border-outline-variant/10", className)}>
      <div className="text-primary/40 mb-4">{icon}</div>
      <div className="font-headline font-bold text-lg mb-2">{title}</div>
      <p className="text-[10px] text-on-surface/50">{desc}</p>
    </div>
  );
}

function StepItem({ number, title, desc }: { number: string, title: string, desc: string }) {
  return (
    <div className="flex gap-8 group">
      <div className="font-headline text-4xl font-black text-primary/20 group-hover:text-primary transition-colors duration-500">
        {number}
      </div>
      <div>
        <h3 className="font-headline text-xl font-bold text-on-background mb-2">{title}</h3>
        <p className="text-on-surface/60 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
