import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Lock, EyeOff, Activity, Users, Stethoscope, CheckCircle2, HeartPulse, Brain, ClipboardList, Sprout, Handshake } from 'lucide-react';

export const Landing = () => {
  const fadeUp = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };
  
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="bg-[#F4F8FB] text-[#0F172A] font-sans overflow-hidden relative">
      
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row items-center gap-12 min-h-[80vh]">
        <motion.div 
          initial="hidden" animate="visible" variants={staggerContainer}
          className="flex-1 space-y-6"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-bold shadow-sm">
            Intelligent Clinical Wellbeing
          </motion.div>
          
          <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl font-bold leading-tight tracking-tight">
            Clarity for your mental health.
          </motion.h1>
          
          <motion.p variants={fadeUp} className="text-base md:text-lg text-slate-600 leading-relaxed font-medium max-w-lg">
            Understand exactly how you are feeling and build a personalized path forward using scientifically validated assessments and AI-driven insights.
          </motion.p>
          
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <Link to="/signup" className="w-full sm:w-auto flex justify-center items-center gap-2 bg-[#0F172A] text-white px-6 py-3 rounded-lg font-bold hover:bg-black hover:shadow-md transition-all duration-200 text-sm">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="#features" className="w-full sm:w-auto flex justify-center items-center gap-2 bg-white text-[#0F172A] px-6 py-3 rounded-lg font-bold border border-gray-200 hover:bg-gray-50 shadow-sm transition-all duration-200 text-sm">
              Explore Features
            </a>
          </motion.div>
          
          <motion.div variants={fadeUp} className="pt-4 flex items-center gap-5 text-xs font-bold text-slate-500 uppercase tracking-widest">
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#0F172A]"/> 100% Private</span>
            <span className="flex items-center gap-2"><Lock className="w-4 h-4 text-[#0F172A]"/> HIPAA Secure</span>
          </motion.div>
        </motion.div>
        
        {/* HERO IMAGE/UI BLOCK */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="flex-1 w-full flex justify-center lg:justify-end"
        >
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 w-full max-w-md">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
               <div>
                 <h3 className="font-bold text-lg mb-0.5">Your Wellness Plan</h3>
                 <p className="text-xs font-medium text-slate-500">Day 14 of 30</p>
               </div>
               <div className="w-10 h-10 bg-[#0F172A] rounded-lg flex items-center justify-center">
                 <Activity className="w-5 h-5 text-white" />
               </div>
            </div>

            <div className="space-y-3 mb-6">
               {[
                 { title: "Morning Check-in", time: "8:00 AM", done: true },
                 { title: "Complete PHQ-9 Assessment", time: "12:00 PM", done: false },
                 { title: "Read: Managing Stress", time: "Anytime", done: false }
               ].map((task, i) => (
                 <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-[#F4F8FB]">
                   <div className="flex items-center gap-3">
                     <div className={`w-5 h-5 rounded-full flex items-center justify-center ${task.done ? 'bg-[#0F172A]' : 'border-2 border-gray-300'}`}>
                       {task.done && <CheckCircle2 className="w-3 h-3 text-white" />}
                     </div>
                     <span className={`font-bold text-sm ${task.done ? 'text-slate-400 line-through' : 'text-[#0F172A]'}`}>{task.title}</span>
                   </div>
                   <span className="text-[10px] font-bold text-slate-400">{task.time}</span>
                 </div>
               ))}
            </div>

            <div className="bg-[#0F172A] rounded-lg p-4 text-white text-center">
              <h4 className="font-bold text-sm mb-1">AI Wellness Companion</h4>
              <p className="text-xs text-slate-300 font-medium">Your daily check-in is ready. Let's reflect on your progress.</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-white relative border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeUp}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-3 tracking-tight">
              A structured approach to mental clarity.
            </h2>
            <p className="text-base text-slate-600 font-medium leading-relaxed">
              We guide you through a step-by-step process using proven clinical methodologies.
            </p>
          </motion.div>
          
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={staggerContainer}
            className="grid md:grid-cols-4 gap-4"
          >
            {[
              { num: '01', title: 'Discovery', desc: 'Complete an initial onboarding questionnaire to share your current feelings and goals.' },
              { num: '02', title: 'Assessments', desc: 'Our engine assigns specific, clinically-validated psychological assessments to gauge symptoms.' },
              { num: '03', title: 'Personalization', desc: 'We analyze your scores to generate a Snapshot and formulate a structured care plan.' },
              { num: '04', title: 'Progress', desc: 'Log your mood daily, complete guided exercises, and securely track your recovery.' }
            ].map((step, i) => (
              <motion.div key={i} variants={fadeUp} className="relative p-5 bg-[#F4F8FB] rounded-2xl border border-[#F4F8FB] hover:bg-white hover:shadow-md transition-all duration-200">
                <div className="text-3xl font-bold text-[#0F172A]/10 mb-3">{step.num}</div>
                <h3 className="text-lg font-bold text-[#0F172A] mb-2">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 bg-[#F4F8FB] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="mb-12 text-center"
          >
            <h2 className="text-2xl md:text-3xl font-bold mb-3 tracking-tight">Everything you need, built for you.</h2>
            <p className="text-base text-slate-600 max-w-2xl mx-auto font-medium">
              We combined advanced AI with clinically validated tools to provide a complete wellness ecosystem.
            </p>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {[
              { icon: <Brain className="w-5 h-5 text-white" />, title: "AI Wellness Companion", desc: "Personalized AI support that understands your goals, assessment results, current wellness plan, check-ins, and progress to provide contextual guidance and daily support." },
              { icon: <ClipboardList className="w-5 h-5 text-white" />, title: "Smart Wellness Assessment", desc: "A personalized assessment engine that analyzes your wellness needs and recommends relevant validated assessments (PHQ-9, GAD-7, PSS-10), then uses the results to build your profile." },
              { icon: <Sprout className="w-5 h-5 text-white" />, title: "Personalized Wellness Plan", desc: "Creates a personalized 15/20/30-day wellness plan based on your goals and assessment results. Complete daily activities, track your progress, perform check-ins, and view your improvement." },
              { icon: <Handshake className="w-5 h-5 text-white" />, title: "Professional & Safe Support", desc: "Connects you with mental-health professionals and your support circle, including professional discovery, appointments, and secure communication, while maintaining privacy and safety." }
            ].map((feat, i) => (
              <motion.div key={i} variants={fadeUp} className="flex flex-col bg-white p-6 rounded-2xl border border-gray-100 shadow-sm transition-all duration-200">
                <div className="w-10 h-10 bg-[#0F172A] rounded-lg flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h3 className="text-base font-bold mb-2 leading-snug">{feat.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ASSESSMENTS SECTION */}
      <section id="assessments" className="py-20 bg-white relative border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-12 items-center">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="flex-1 space-y-6"
          >
            <motion.div variants={fadeUp}>
              <div className="inline-block px-3 py-1 rounded-full bg-[#F4F8FB] border border-blue-50 text-[10px] font-bold text-[#0F172A] uppercase tracking-widest mb-3">
                Clinical Rigor
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-3 tracking-tight">Clinically Validated Assessments</h2>
              <p className="text-base text-slate-600 leading-relaxed font-medium">
                We rely strictly on established clinical questionnaires used by medical professionals worldwide to ensure perfect accuracy.
              </p>
            </motion.div>
            
            <div className="space-y-3">
              {[
                { title: 'PHQ-9 (Depression)', desc: 'The standard 9-question instrument used by medical professionals to diagnose and measure the severity of depression.' },
                { title: 'GAD-7 (Anxiety)', desc: 'A reliable 7-item scale designed to screen for and assess the severity of Generalized Anxiety Disorder.' },
                { title: 'PSS-10 (Stress)', desc: 'The most widely used psychological instrument for measuring the perception of stress.' }
              ].map((assessment, i) => (
                <motion.div key={i} variants={fadeUp} className="flex items-start gap-3 p-4 rounded-xl bg-[#F4F8FB] border border-[#F4F8FB]">
                  <div className="bg-white p-2 rounded-lg shadow-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#0F172A]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#0F172A] mb-0.5">{assessment.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{assessment.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex-1 w-full flex justify-center"
          >
            <div className="bg-[#0F172A] p-8 rounded-3xl w-full max-w-sm flex flex-col items-center text-center shadow-lg relative overflow-hidden">
              <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center mb-6 relative z-10 border border-white/10">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 relative z-10 tracking-tight">Evidence-Based Engine</h3>
              <p className="text-slate-300 leading-relaxed relative z-10 font-medium text-xs">All data generated in your wellness snapshot is derived directly from validated clinical formats, processed securely and privately.</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROFESSIONALS SECTION */}
      <section id="professionals" className="py-20 bg-[#0F172A] text-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row gap-12 items-center relative z-10">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="flex-1 space-y-5"
          >
            <motion.div variants={fadeUp} className="inline-block px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold text-white uppercase tracking-widest shadow-sm">
              Clinical Providers
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
              For Mental Health Professionals
            </motion.h2>
            <motion.p variants={fadeUp} className="text-base text-slate-300 leading-relaxed max-w-lg font-medium">
              Connect with people seeking support. Expand your practice and manage your clients effectively with deep clinical insights.
            </motion.p>
            <motion.div variants={fadeUp} className="pt-4">
              <Link to="/signup" className="inline-flex items-center gap-2 bg-white text-[#0F172A] px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition-all text-sm">
                Apply as a Provider <ArrowRight className="w-4 h-4"/>
              </Link>
            </motion.div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex-1 w-full flex justify-center"
          >
            <div className="bg-white/5 rounded-3xl p-8 border border-white/10 w-full max-w-sm flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10 shadow-inner mb-6">
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <p className="text-white font-bold text-lg tracking-wide mb-1">Provider Dashboard</p>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">HIPAA Compliant Portal</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CONTACT & PRIVACY */}
      <section id="contact" className="py-20 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 lg:gap-20">
          
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
            <motion.h2 variants={fadeUp} className="text-2xl md:text-3xl font-bold text-[#0F172A] mb-4 tracking-tight">Strict clinical privacy.</motion.h2>
            <motion.p variants={fadeUp} className="text-base text-slate-600 mb-8 leading-relaxed font-medium">
              Designed around privacy, patient control, and completely secure access to your health information.
            </motion.p>
            
            <div className="space-y-6">
              {[
                { icon: <EyeOff className="w-5 h-5 text-[#0F172A]" />, title: "Private by Default", desc: "Your personal wellbeing information is highly confidential and encrypted." },
                { icon: <ShieldCheck className="w-5 h-5 text-[#0F172A]" />, title: "You Are In Control", desc: "You decide exactly what information you share and with whom." }
              ].map((item, i) => (
                <motion.div variants={fadeUp} key={i} className="flex gap-4">
                  <div className="w-12 h-12 bg-[#F4F8FB] rounded-xl flex items-center justify-center flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-[#0F172A] mb-1">{item.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease: "easeOut" }}
            className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-md"
          >
            <h3 className="text-xl font-bold text-[#0F172A] mb-1">Get in touch</h3>
            <p className="text-slate-500 mb-6 text-xs font-medium">Questions about our approach? Reach out.</p>
            
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input type="text" placeholder="First Name" className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-medium" />
                </div>
                <div>
                  <input type="text" placeholder="Last Name" className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-medium" />
                </div>
              </div>
              <input type="email" placeholder="Email Address" className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0F172A] font-medium" />
              <textarea rows={3} placeholder="Your message..." className="w-full border border-gray-200 bg-gray-50 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#0F172A] resize-none font-medium"></textarea>
              <button className="w-full bg-[#0F172A] text-white font-bold py-3 rounded-lg hover:bg-black text-sm mt-2">
                Send Message
              </button>
            </form>
          </motion.div>

        </div>
      </section>

    </div>
  );
};
