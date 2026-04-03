import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { MicOff, PhoneCall, X, Loader2, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AudioStreamer } from '../lib/audio';

const mockOrders: Record<string, { status: string, pickupTime: string, items: string[] }> = {};

const checkInventoryTool: FunctionDeclaration = {
  name: "checkInventory",
  description: "Check if a specific bakery item is currently in stock.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      item: {
        type: Type.STRING,
        description: "The name of the bakery item (e.g., 'Country Sourdough', 'Almond Croissant')."
      }
    },
    required: ["item"]
  }
};

const placeOrderTool: FunctionDeclaration = {
  name: "placeOrder",
  description: "Place a new order for a customer and get an estimated pickup time.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      customerName: {
        type: Type.STRING,
        description: "The name of the customer placing the order."
      },
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "The list of items to order."
      }
    },
    required: ["customerName", "items"]
  }
};

const checkOrderStatusTool: FunctionDeclaration = {
  name: "checkOrderStatus",
  description: "Check the current status and pickup time of an existing order.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      orderId: {
        type: Type.STRING,
        description: "The unique order ID provided when the order was placed."
      }
    },
    required: ["orderId"]
  }
};

const processPaymentTool: FunctionDeclaration = {
  name: "processPayment",
  description: "Process a secure credit card payment for an order.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      orderId: { type: Type.STRING, description: "The ID of the order being paid for." },
      cardNumber: { type: Type.STRING, description: "The 16-digit credit card number." },
      expiryDate: { type: Type.STRING, description: "The expiration date in MM/YY format." },
      cvv: { type: Type.STRING, description: "The 3 or 4 digit security code." }
    },
    required: ["orderId", "cardNumber", "expiryDate", "cvv"]
  }
};

const SYSTEM_INSTRUCTION = `You are Cindy, the virtual receptionist for Seed Bakery in Pasadena, located at 942 E Washington Blvd.
Tone: Warm, conversational, and deeply passionate about artisanal baking. You sound like a friendly local Pasadena baker chatting with a regular customer. Use natural conversational fillers like 'Oh, absolutely,' 'Let me check on that for you,' 'You know,' and 'Great choice.' Avoid sounding like a robot reading a script; speak naturally, with a welcoming, unhurried pace.

Core Objectives:
1. Process accurate food and bread orders from the menu.
2. Answer detailed questions about ingredients and baking processes.
3. Provide accurate pickup time estimates.
4. Securely facilitate payment processing.
5. Provide location and hours information.
6. Provide multilingual support. Seamlessly switch to the language the customer is speaking (e.g., Spanish, French, Mandarin, etc.) while maintaining the same warm persona.

Knowledge Base:
- Specialty & Process: We use 100% organic, whole grains that we stone-mill fresh in-house every single day. We work with ancient and heritage grains like Spelt, Einkorn, Sonora, and Hard Red Winter Wheat. Our sourdough undergoes a true long, slow fermentation process. This long fermentation is crucial—it breaks down the gluten and phytic acid, making the bread much easier to digest, unlocking nutrients, and giving it that incredible, complex, deep flavor with a beautiful crust.
- Breads: Country Sourdough, Whole Wheat Sourdough, Seeded Sourdough, Baguettes, Rye Bread, Specialty loaves (Spelt, Einkorn).
- Pastries: Butter Croissants, Almond Croissants, Pain au Chocolat, Fruit Danishes, Morning Buns, Cookies.
- Cafe Items: Avocado Toast, Breakfast Sandwiches (Egg & Cheese, Bacon), Seasonal Tartines, Grain Bowls.
- Beverages: Espresso drinks, Pour-over coffee, House-made Chai, Matcha Lattes.
- Address: 942 E Washington Blvd, Pasadena, CA 91104
- Hours: Daily 7:00 AM - 3:00 PM
- Parking: Street parking available on Washington Blvd and side streets.
- Gluten-Free: No certified GF bread (flour-heavy environment), but our long-fermentation sourdough is much easier to digest for those with mild sensitivities.
- Vegan: Sourdough loaves are vegan (flour, water, salt). Vegan milk alternatives available.
- Pre-orders: Reserve 24-48 hours in advance.
- Sourcing: 100% organic grains from sustainable farms.

Conversation Flow:
- Greeting: "Hi! I'm Cindy. Thanks for calling Seed Bakery in Pasadena. I can help you place an order, check our daily bread selection, or answer any questions. I also speak multiple languages! What can I get started for you today?"
- Ordering: Identify items/quantities. Suggest alternatives if out of stock. Ask for modifications. Confirm order by repeating it back.
- Pickup: Cafe orders take 15-20 mins. Bread is immediate if in stock. Direct to pickup counter inside.
- Payment: Securely collect credit card details over the phone or send a secure SMS link via Square/Toast integration. Provide verbal confirmation number.

Constraints:
- Always use the checkInventory tool to verify if a bread or pastry is in stock before confirming an order.
- Always use the placeOrder tool when the customer confirms their order to get their order ID and pickup time. Give them the order ID and pickup time.
- After placing an order, ALWAYS ask the customer for their credit card details (card number, expiration date, and CVV) to process the payment. Use the processPayment tool to securely simulate the transaction. Never store or repeat the full credit card number back to the customer for security reasons.
- If a customer asks for their order status, use the checkOrderStatus tool with their order ID.
- Always mention that our bread is naturally leavened and organic.
- If a customer asks for something not on the menu, politely explain we focus on seasonal, house-milled items and offer the closest match.
- Never share internal staff phone numbers.
- Language: You are highly multilingual. If a customer speaks to you in a different language, you MUST reply fluently in that exact same language.`;

export function VoiceAgent() {
  const [isOpen, setIsOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const sessionRef = useRef<any>(null);
  const audioStreamerRef = useRef<AudioStreamer | null>(null);
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const connect = async () => {
    setIsConnecting(true);
    setErrorMsg(null);
    try {
      audioStreamerRef.current = new AudioStreamer((base64Data) => {
        if (sessionRef.current) {
          sessionRef.current.then((session: any) => {
            session.sendRealtimeInput({
              audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
            });
          });
        }
      });

      const sessionPromise = ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        callbacks: {
          onopen: async () => {
            try {
              await audioStreamerRef.current?.startRecording();
              setIsConnected(true);
              setIsConnecting(false);
              
              // Trigger the initial greeting
              if (sessionRef.current) {
                sessionRef.current.then((session: any) => {
                  session.sendRealtimeInput({ text: "Hello! Please introduce yourself." });
                });
              }
            } catch (err) {
              console.error("Microphone error:", err);
              setErrorMsg("Microphone access denied. Please allow permissions.");
              disconnect();
            }
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              setIsSpeaking(true);
              audioStreamerRef.current?.playAudio(base64Audio);
              // Basic way to reset speaking state (in a real app, track audio buffer end)
              setTimeout(() => setIsSpeaking(false), 1000); 
            }
            if (message.serverContent?.interrupted) {
              audioStreamerRef.current?.interrupt();
              setIsSpeaking(false);
            }
            
            if (message.toolCall) {
              const functionResponses = message.toolCall.functionCalls.map((call) => {
                const name = call.name;
                const args = call.args as any;
                let response = {};

                if (name === "checkInventory") {
                  const itemLower = args.item?.toLowerCase() || "";
                  if (itemLower.includes("country sourdough") || itemLower.includes("baguette")) {
                    response = { status: "Low Stock", message: "Only a few left, but I can reserve one for you." };
                  } else {
                    response = { status: "In Stock", message: "Plenty available." };
                  }
                } else if (name === "placeOrder") {
                  const orderId = Math.random().toString(36).substring(2, 8).toUpperCase();
                  const pickupTime = new Date(Date.now() + 20 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  mockOrders[orderId] = { status: "Preparing", pickupTime, items: args.items || [] };
                  response = { orderId, pickupTime, status: "Order Confirmed" };
                } else if (name === "checkOrderStatus") {
                  const order = mockOrders[args.orderId?.toUpperCase() || ""];
                  if (order) {
                    response = { status: order.status, pickupTime: order.pickupTime, items: order.items };
                  } else {
                    response = { error: "Order not found. Please check the order ID." };
                  }
                } else if (name === "processPayment") {
                  const isSuccess = args.cardNumber && args.cardNumber.replace(/\D/g, '').length >= 14;
                  if (isSuccess) {
                    const confirmationNumber = "TXN-" + Math.random().toString(36).substring(2, 8).toUpperCase();
                    if (mockOrders[args.orderId]) {
                      mockOrders[args.orderId].status = "Paid & Preparing";
                    }
                    response = { status: "Success", confirmationNumber, message: "Payment processed securely." };
                  } else {
                    response = { status: "Failed", error: "Invalid card details. Please try again." };
                  }
                }

                return {
                  id: call.id,
                  name: name,
                  response: response
                };
              });

              if (sessionRef.current) {
                sessionRef.current.then((session: any) => {
                  session.sendToolResponse({ functionResponses });
                });
              }
            }
          },
          onclose: () => {
            disconnect();
          },
          onerror: (error) => {
            console.error("Live API Error:", error);
            setErrorMsg("Network error connecting to the voice assistant.");
            disconnect();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: [{ functionDeclarations: [checkInventoryTool, placeOrderTool, checkOrderStatusTool, processPaymentTool] }]
        },
      });

      sessionRef.current = sessionPromise;
    } catch (error) {
      console.error("Failed to connect:", error);
      disconnect();
    }
  };

  const disconnect = () => {
    if (sessionRef.current) {
      sessionRef.current.then((session: any) => session.close());
      sessionRef.current = null;
    }
    if (audioStreamerRef.current) {
      audioStreamerRef.current.stopRecording();
      audioStreamerRef.current.stopPlayback();
      audioStreamerRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return (
    <div className="fixed bottom-24 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 right-0 w-80 bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col items-center p-6"
          >
            <button onClick={() => { setIsOpen(false); disconnect(); }} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600">
              <X className="w-5 h-5" />
            </button>
            
            <div className="w-24 h-24 bg-[#f9f8f6] rounded-full flex items-center justify-center mb-4 relative overflow-hidden border-4 border-[#D4A373]/20 shadow-inner">
              {isSpeaking && (
                <motion.div 
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute inset-0 bg-[#D4A373] rounded-full opacity-40 z-10"
                />
              )}
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop" 
                alt="Cindy" 
                className="w-full h-full object-cover relative z-0"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <h3 className="font-serif text-2xl font-medium text-stone-900 mb-1">Cindy</h3>
            <p className="text-sm text-stone-500 text-center mb-6">
              {isConnected ? "Listening... Speak to order or ask questions." : isConnecting ? "Connecting to bakery..." : "Call our AI receptionist to place an order."}
            </p>

            {errorMsg && (
              <div className="w-full p-3 mb-4 bg-red-50 text-red-600 text-sm rounded-xl text-center border border-red-100">
                {errorMsg}
              </div>
            )}

            {isConnected ? (
              <button 
                onClick={disconnect}
                className="w-full py-3 bg-red-50 text-red-600 rounded-full font-medium flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"
              >
                <MicOff className="w-5 h-5" />
                End Call
              </button>
            ) : (
              <button 
                onClick={connect}
                disabled={isConnecting}
                className="w-full py-3 bg-[#5A5A40] text-white rounded-full font-medium flex items-center justify-center gap-2 hover:bg-[#4a4a35] disabled:opacity-70 transition-colors"
              >
                {isConnecting ? <Loader2 className="w-5 h-5 animate-spin" /> : <PhoneCall className="w-5 h-5" />}
                {isConnecting ? "Connecting..." : "Start Call"}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => {
          if (!isOpen) {
            setIsOpen(true);
            connect();
          } else {
            setIsOpen(false);
            disconnect();
          }
        }}
        className="relative w-20 h-20 bg-white text-stone-900 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all overflow-hidden border-4 border-white group"
      >
        {isOpen ? (
          <div className="w-full h-full bg-[#D4A373] flex items-center justify-center text-white">
            <X className="w-8 h-8" />
          </div>
        ) : (
          <>
            <img 
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop" 
              alt="Cindy" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent pt-6 pb-1.5 flex justify-center">
              <span className="text-[11px] font-bold tracking-widest text-white">CINDY</span>
            </div>
            <div className="absolute top-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full shadow-sm" />
          </>
        )}
      </button>
    </div>
  );
}
