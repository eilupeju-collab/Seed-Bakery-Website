/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { MapPin, Clock, Phone, Menu, X, Sparkles, Send, Bot, Loader2, ChevronRight, Instagram, CreditCard, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { VoiceAgent } from './components/VoiceAgent';

// --- Types ---
interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

// --- Menu Book Component ---
function MenuBookModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const breads = [
    { name: 'Rustic Pan & Batard', desc: 'Organic Wheats and a Classic multigrain sourdough. Perfect for sandwiches or dinner.' },
    { name: 'Rye', desc: 'Made of Organic Rye flour. Moist & Dense, for serious bread lovers.' },
    { name: 'Walnut', desc: 'Organic Whole grain loaf with walnuts throughout.' },
    { name: 'Einkorn', desc: 'Organic Einkorn flour, an ancient grain. Nutty in flavor.' },
    { name: 'Olive', desc: 'An organic multigrain Boule with Kalamata olives throughout.' },
    { name: 'Kamut', desc: 'Ancient grain with a slightly sweeter taste.' },
    { name: 'Rye Cranberry', desc: 'Wheat flour, Cranberries, Natural Levain.' },
    { name: 'Seeded', desc: 'Organic whole wheat with sunflower, pumpkin, and sesame seeds.' },
    { name: 'Spelt', desc: 'Ancient grain with an earthy taste and lower gluten characteristics.' },
    { name: 'Baguette', desc: 'Organic Wheat, Natural Levain Culture, Yeast, Filtered Water, Sea Salt.' },
    { name: 'Ciabattini', desc: 'Organic White, Natural Levain Culture, Yeast, Filtered Water, Sea Salt.' },
  ];

  const pastries = [
    { name: 'Croissants', desc: 'Traditional, Chocolate Raisin, Cardamon Twist, Strawberry Pistachio, Hazelnut.' },
    { name: 'Morning Pastries', desc: 'Kouign Amann, Morning Bun, Monkey Bread, French Toast.' },
    { name: 'Cakes (Single Serving)', desc: 'Flourless Chocolate (GF), Olive Oil w/ mixed berries, Lemon Ricotta, Polenta (GF).' },
    { name: 'Pies & Tarts', desc: 'Pecan Pie, Seasonal Fruit Pies, Apple Cider Donut (baked).' },
    { name: 'Savory', desc: 'Veggie Handpie, Empanadas, Spinach Feta Croissant, Ham Croissant, Herb Croissant.' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 md:p-8"
          onClick={onClose}
          style={{ perspective: 2000 }}
        >
          <motion.div
            initial={{ rotateY: -90, opacity: 0, x: -100 }}
            animate={{ rotateY: 0, opacity: 1, x: 0 }}
            exit={{ rotateY: -90, opacity: 0, x: -100 }}
            transition={{ duration: 0.8, type: "spring", bounce: 0.3 }}
            style={{ transformOrigin: "left center" }}
            className="w-full max-w-5xl h-[85vh] bg-[#FAF8F5] shadow-2xl rounded-r-3xl rounded-l-sm relative flex flex-col md:flex-row overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button onClick={onClose} className="absolute top-4 right-4 z-20 text-stone-400 hover:text-stone-800 bg-white/50 rounded-full p-2 backdrop-blur-md transition-colors">
              <X className="w-6 h-6" />
            </button>

            {/* Spine shadow */}
            <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-16 bg-gradient-to-r from-transparent via-stone-300/40 to-transparent pointer-events-none z-10" />
            
            {/* Left Page (Breads) */}
            <div className="flex-1 p-8 md:p-12 overflow-y-auto hide-scrollbar border-b md:border-b-0 md:border-r border-stone-200 relative">
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }} />
              <div className="relative z-10">
                <h2 className="font-serif text-4xl text-stone-900 mb-2 text-center">Breads</h2>
                <p className="text-center text-stone-500 text-sm uppercase tracking-widest mb-10">Organic Sourdough</p>
                <div className="space-y-8">
                  {breads.map(b => (
                    <div key={b.name} className="group">
                      <h3 className="font-serif text-xl text-stone-800 group-hover:text-[#5A5A40] transition-colors">{b.name}</h3>
                      <p className="text-stone-500 text-sm mt-1 leading-relaxed">{b.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Page (Pastries) */}
            <div className="flex-1 p-8 md:p-12 overflow-y-auto hide-scrollbar relative">
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cream-paper.png")' }} />
              <div className="relative z-10">
                <h2 className="font-serif text-4xl text-stone-900 mb-2 text-center">Pastries</h2>
                <p className="text-center text-stone-500 text-sm uppercase tracking-widest mb-10">Baked Fresh Daily</p>
                <div className="space-y-8">
                  {pastries.map(p => (
                    <div key={p.name} className="group">
                      <h3 className="font-serif text-xl text-stone-800 group-hover:text-[#5A5A40] transition-colors">{p.name}</h3>
                      <p className="text-stone-500 text-sm mt-1 leading-relaxed">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// --- Payment Modal Component ---
function PaymentModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 3000);
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl relative"
          >
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-10 h-10" />
                </div>
                <h3 className="text-3xl font-serif text-stone-900 mb-3">Order Confirmed!</h3>
                <p className="text-stone-500 text-lg">Your payment was successful. We're preparing your order.</p>
              </motion.div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-2xl font-serif text-stone-900">Secure Checkout</h3>
                    <p className="text-stone-500 text-sm mt-1">Complete your order payment</p>
                  </div>
                  <button onClick={onClose} className="text-stone-400 hover:text-stone-600 bg-stone-100 p-2 rounded-full transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <form onSubmit={handlePayment} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                      <input required type="text" placeholder="0000 0000 0000 0000" className="w-full border border-stone-200 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-[#5A5A40] focus:border-transparent outline-none transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1.5">Expiry Date</label>
                      <input required type="text" placeholder="MM/YY" className="w-full border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#5A5A40] focus:border-transparent outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 mb-1.5">CVV</label>
                      <input required type="text" placeholder="123" className="w-full border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#5A5A40] focus:border-transparent outline-none transition-all" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1.5">Name on Card</label>
                    <input required type="text" placeholder="John Doe" className="w-full border border-stone-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#5A5A40] focus:border-transparent outline-none transition-all" />
                  </div>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full bg-[#5A5A40] text-white rounded-xl py-4 font-medium text-lg hover:bg-[#4a4a35] disabled:opacity-70 transition-colors flex justify-center items-center gap-2 mt-8 shadow-lg shadow-[#5A5A40]/20"
                  >
                    {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Pay Now'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// --- Chat Widget Component ---
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'model', text: 'Hello! I am the Seed Bakery assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const contents = messages.map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      contents.push({ role: 'user', parts: [{ text: userMessage.text }] });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: contents as any,
        config: {
          systemInstruction: `You are the friendly AI assistant for Seed Bakery in Pasadena. 
          Location: 942 East Washington Blvd. Pasadena CA 91104. 
          Phone: 626.486.2115. 
          Hours: Tue-Sat 8:00-2:30, Sun 8:00-2:00. Take out only. 
          Specialties & Process: We use 100% organic, whole grains that we stone-mill fresh in-house daily. We work with ancient and heritage grains like Spelt, Einkorn, Sonora, and Hard Red Winter Wheat. Our sourdough undergoes a true long, slow fermentation process. This breaks down the gluten and phytic acid, making the bread much easier to digest, more nutritious, and gives it an incredible, complex flavor with a beautiful crust.
          Tone: Warm, conversational, deeply passionate about artisanal baking, helpful, and concise. You sound like a friendly local Pasadena baker chatting with a regular customer. Avoid robotic scripts.`,
        }
      });

      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text || 'Sorry, I could not generate a response.',
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error:', error);
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'model', text: 'An error occurred. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col"
            style={{ height: '500px', maxHeight: '80vh' }}
          >
            <div className="bg-[#5A5A40] text-white p-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5" />
                <span className="font-medium font-sans">Bakery Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f9f8f6]">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                    msg.role === 'user' ? 'bg-[#5A5A40] text-white rounded-br-sm' : 'bg-white border border-stone-200 text-stone-800 rounded-bl-sm shadow-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm p-3 flex items-center gap-2 text-stone-500 text-sm shadow-sm">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-stone-100 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about our menu or hours..."
                className="flex-1 bg-stone-100 border-transparent focus:bg-white focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] rounded-full py-2 px-4 text-sm outline-none transition-all"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2 bg-[#5A5A40] text-white rounded-full hover:bg-[#4a4a35] disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-[#5A5A40] text-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#4a4a35] transition-transform hover:scale-105 active:scale-95"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>
    </div>
  );
}

// --- Main App Component ---
export default function App() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isMenuBookOpen, setIsMenuBookOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen font-sans selection:bg-[#5A5A40] selection:text-white">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-end items-center">
          <div className="hidden md:flex items-center gap-8">
            {['Gallery', 'About Us', 'Visit Us'].map((item) => (
              <button 
                key={item} 
                onClick={() => {
                  document.getElementById(item.toLowerCase().replace(' ', '-'))?.scrollIntoView({ behavior: 'smooth' });
                }} 
                className={`text-sm tracking-widest uppercase transition-colors ${isScrolled ? 'text-stone-600 hover:text-[#5A5A40]' : 'text-white/90 hover:text-white'}`}
              >
                {item}
              </button>
            ))}
          </div>

          <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className={`w-6 h-6 ${isScrolled ? 'text-stone-900' : 'text-white'}`} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-30 bg-white pt-24 px-6 flex flex-col gap-6"
          >
            {['Gallery', 'About Us', 'Visit Us'].map((item) => (
              <button 
                key={item} 
                onClick={() => {
                  setMobileMenuOpen(false);
                  document.getElementById(item.toLowerCase().replace(' ', '-'))?.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="text-2xl font-serif text-stone-900 border-b border-stone-100 pb-4 text-left"
              >
                {item}
              </button>
            ))}
            <button onClick={() => setMobileMenuOpen(false)} className="absolute top-6 right-6">
              <X className="w-8 h-8 text-stone-900" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=2072&auto=format&fit=crop" 
            alt="Freshly baked sourdough bread" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        
        <div className="relative z-10 text-center text-white px-6 max-w-4xl mx-auto mt-16">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="font-serif text-6xl md:text-8xl lg:text-9xl font-medium leading-tight mb-2 tracking-wide"
          >
            SEED BAKERY
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-lg md:text-2xl font-light tracking-wide max-w-2xl mx-auto opacity-90 mb-12"
          >
            Organic Whole Grains. Freshly Milled Sourdough.<br/>
            <span className="italic">Pasadena, California</span>
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            onClick={() => setIsMenuBookOpen(true)}
            className="bg-[#D4A373] text-white px-10 py-5 rounded-full font-serif text-xl md:text-2xl hover:bg-[#c29162] transition-all flex items-center gap-3 mx-auto shadow-2xl hover:scale-105 active:scale-95 border-2 border-white/20"
          >
            <BookOpen className="w-6 h-6" />
            View Our Menu
          </motion.button>
        </div>
      </section>

      {/* Philosophy */}
      <section className="py-12 px-6 bg-[#f9f8f6]">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="font-serif text-3xl md:text-4xl text-stone-900 mb-4 leading-tight">
              Using Old World baking traditions with <span className="italic text-[#5A5A40]">Flour, H2O, Salt.</span>
            </h2>
            <p className="text-stone-600 leading-relaxed mb-6 text-base">
              At Seed Bakery, we believe in the power of simplicity and time. Our bread and pastry are made with freshly milled whole grain flour, naturally leavened through long fermentation. No shortcuts, just pure ingredients and dedication to the craft.
            </p>
            <button onClick={() => document.getElementById('about-us')?.scrollIntoView({ behavior: 'smooth' })} className="inline-flex items-center gap-2 text-[#5A5A40] font-medium hover:text-[#4a4a35] transition-colors uppercase tracking-widest text-sm">
              About Us <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative h-[300px] md:h-[400px]"
          >
            <img 
              src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=2070&auto=format&fit=crop" 
              alt="Baker scoring bread" 
              className="w-full h-full object-cover rounded-t-full rounded-b-3xl shadow-xl"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </section>

      {/* About Us / Seedlings */}
      <section id="about-us" className="pt-24 pb-12 px-6 bg-white">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-2 md:order-1 relative h-[500px]"
          >
            <img 
              src="https://images.unsplash.com/photo-1583338917451-face2751d8d5?q=80&w=800&auto=format&fit=crop" 
              alt="Joseph the Baker" 
              className="w-full h-full object-cover rounded-2xl shadow-xl"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-1 md:order-2"
          >
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-4">Seedlings</h2>
            <h3 className="font-serif text-2xl text-[#5A5A40] mb-6">The Process</h3>
            <div className="space-y-4 text-stone-600 leading-relaxed">
              <p>
                SEED Bakery follows an old world tradition of long fermenting and baking bread. Starting with organic grains freshly milled whole with a natural levain (no commercial yeast) in the long slow fermentation period.
              </p>
              <p>
                <strong>Whole grains and why is it important?</strong> There's a synergy between nutrients and structure of the food, but if deconstructed like most commercial bread our body doesn't get proper nutrients.
              </p>
              <p>
                <strong>Fermentation:</strong> The bread goes through a 12 hour fermentation. This process not only enhances flavor and shelf life, fermentation is trying to get rid of anti nutrients which interfere with our absorption. Also, gluten is broken down during long fermentation, which in turn makes the bread easier to digest.
              </p>
            </div>

            <div className="mt-12">
              <h3 className="font-serif text-3xl text-stone-900 mb-4">Joseph</h3>
              <p className="text-stone-600 italic">
                "Born in a barn next to a wheat field, naw just kidding."
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-[#f9f8f6] px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-4">What Our Customers Say</h2>
            <p className="text-stone-500 uppercase tracking-widest text-sm">Community Love</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                text: "The best sourdough in Pasadena, hands down. The crust is perfectly blistered and the crumb is incredibly tender. I come here every Saturday morning.",
                author: "Sarah M.",
                role: "Local Resident"
              },
              {
                text: "You can taste the difference the fresh-milled heritage grains make. The Einkorn loaf has completely changed how I think about bread.",
                author: "David L.",
                role: "Food Enthusiast"
              },
              {
                text: "Not only is the bread phenomenal, but the morning pastries are out of this world. The almond croissant is a religious experience.",
                author: "Elena R.",
                role: "Regular Customer"
              }
            ].map((testimonial, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.2 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 relative"
              >
                <div className="text-[#D4A373] text-6xl font-serif absolute top-4 left-6 opacity-20">"</div>
                <p className="text-stone-600 italic mb-6 relative z-10 pt-4 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div>
                  <p className="font-serif text-lg text-stone-900">{testimonial.author}</p>
                  <p className="text-sm text-stone-400 uppercase tracking-wider">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="pt-12 pb-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-4">Gallery</h2>
            <p className="text-stone-500 uppercase tracking-widest text-sm">A glimpse into our bakery</p>
          </div>
        </div>

        <div className="relative w-full flex overflow-hidden group">
          <div className="flex w-max animate-marquee gap-6 px-3">
            {[
              'https://static.wixstatic.com/media/41b5fb_06864034852740b09cc155c3ff5107ff.jpg',
              'https://static.wixstatic.com/media/41b5fb_80f33ae3c8684c71b0c64983940a35c2.jpg',
              'https://static.wixstatic.com/media/41b5fb_d62ce36218744a2c92f46aff6896ac1d.jpg',
              'https://static.wixstatic.com/media/41b5fb_7d7775b31154498d82efaed68161cf44.jpg',
              'https://static.wixstatic.com/media/41b5fb_134b2d17bb61489a9330698dc42baf0b.jpg',
              'https://static.wixstatic.com/media/41b5fb_20d172eab5aa40199026976c4b90f55e.jpg',
              'https://static.wixstatic.com/media/41b5fb_17897fbc0319485680cf805912c7a1ae.jpg',
              'https://static.wixstatic.com/media/41b5fb_d05961294e834dd8ac221a1b03221bdb.jpg',
              'https://static.wixstatic.com/media/41b5fb_551d79d01d044a88959977258cb05665.jpg',
              'https://static.wixstatic.com/media/41b5fb_f2a1bc024567436f8c46d0c49379c6bd.jpg',
              'https://static.wixstatic.com/media/41b5fb_645e8fd040ec480e8d6412c75fd177fa.jpg',
              // Duplicate set for seamless looping
              'https://static.wixstatic.com/media/41b5fb_06864034852740b09cc155c3ff5107ff.jpg',
              'https://static.wixstatic.com/media/41b5fb_80f33ae3c8684c71b0c64983940a35c2.jpg',
              'https://static.wixstatic.com/media/41b5fb_d62ce36218744a2c92f46aff6896ac1d.jpg',
              'https://static.wixstatic.com/media/41b5fb_7d7775b31154498d82efaed68161cf44.jpg',
              'https://static.wixstatic.com/media/41b5fb_134b2d17bb61489a9330698dc42baf0b.jpg',
              'https://static.wixstatic.com/media/41b5fb_20d172eab5aa40199026976c4b90f55e.jpg',
              'https://static.wixstatic.com/media/41b5fb_17897fbc0319485680cf805912c7a1ae.jpg',
              'https://static.wixstatic.com/media/41b5fb_d05961294e834dd8ac221a1b03221bdb.jpg',
              'https://static.wixstatic.com/media/41b5fb_551d79d01d044a88959977258cb05665.jpg',
              'https://static.wixstatic.com/media/41b5fb_f2a1bc024567436f8c46d0c49379c6bd.jpg',
              'https://static.wixstatic.com/media/41b5fb_645e8fd040ec480e8d6412c75fd177fa.jpg',
            ].map((img, i) => (
              <div 
                key={i}
                className="shrink-0 w-72 sm:w-80 h-96 rounded-2xl overflow-hidden shadow-sm"
              >
                <img 
                  src={img} 
                  alt="Bakery Gallery" 
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105 cursor-pointer"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visit Us */}
      <section id="visit-us" className="py-12 px-6 bg-stone-900 text-stone-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="font-serif text-3xl md:text-4xl mb-2">Visit Us</h2>
            <p className="text-stone-400 uppercase tracking-widest text-xs">We'd love to see you</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-8 text-center">
            <div className="flex flex-col items-center">
              <MapPin className="w-6 h-6 text-[#5A5A40] mb-3" />
              <h3 className="font-serif text-lg mb-1">Location</h3>
              <p className="text-stone-400 font-light leading-relaxed text-sm">
                942 East Washington Blvd.<br/>
                Pasadena, CA 91104
              </p>
            </div>
            
            <div className="flex flex-col items-center">
              <Clock className="w-6 h-6 text-[#5A5A40] mb-3" />
              <h3 className="font-serif text-lg mb-1">Hours (Take Out Only)</h3>
              <p className="text-stone-400 font-light leading-relaxed text-sm">
                Tue - Sat: 8:00 - 2:30<br/>
                Sun: 8:00 - 2:00<br/>
                Mon: Closed
              </p>
            </div>
            
            <div className="flex flex-col items-center">
              <Phone className="w-6 h-6 text-[#5A5A40] mb-3" />
              <h3 className="font-serif text-lg mb-1">Contact</h3>
              <p className="text-stone-400 font-light leading-relaxed text-sm">
                626.486.2115<br/>
                <a href="#" className="hover:text-white transition-colors mt-1 inline-block">
                  <Instagram className="w-5 h-5" />
                </a>
              </p>
            </div>
          </div>

          {/* Map */}
          <div className="w-full h-[200px] rounded-2xl overflow-hidden shadow-2xl border border-stone-800">
            <iframe 
              src="https://maps.google.com/maps?q=942%20E%20Washington%20Blvd,%20Pasadena,%20CA%2091104&t=&z=15&ie=UTF8&iwloc=&output=embed" 
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-950 py-8 text-center text-stone-500 text-sm">
        <p>© {new Date().getFullYear()} by SEED BAKERY PASADENA. All rights reserved.</p>
      </footer>

      <ChatWidget />
      <VoiceAgent />

      {/* Floating Order Now Button */}
      <motion.button
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 200, damping: 20 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsPaymentModalOpen(true)}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 bg-[#5A5A40] text-white px-8 py-4 rounded-full font-medium tracking-wide shadow-2xl flex items-center gap-2 hover:bg-[#4a4a35] transition-colors border border-white/10"
      >
        <Sparkles className="w-5 h-5" />
        Order Now
      </motion.button>

      <PaymentModal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} />
      <MenuBookModal isOpen={isMenuBookOpen} onClose={() => setIsMenuBookOpen(false)} />
    </div>
  );
}
