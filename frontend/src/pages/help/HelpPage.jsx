import React, { useState } from 'react';
import { HelpCircle, Send, MessageSquare, BookOpen, Brain, Sparkles } from 'lucide-react';

const faqs = [
  { q: 'How does AI stock demand forecasting work?', a: 'We compile historical sales ledger patterns and seasonal timelines, feeding them into Prophet and Random Forest regression algorithms to output predicted stock targets.' },
  { q: 'What is customer segmentation clustering?', a: 'Using K-Means and DBSCAN grouping methods, we profile buyers into Premium, Frequent, Loyal, Churn Risk, and Dormant cohorts based on LTV scores and purchase frequencies.' },
  { q: 'How do product variant configurations work?', a: 'Store managers can add multiple variant combinations (sizes, colors, custom attributes) when creating catalog items in the Products management portal.' }
];

const HelpPage = () => {
  const [chat, setChat] = useState([
    { role: 'assistant', text: 'Hello! I am your ShopSense Shopping Consultant. Ask me for recommendations or help with navigating the marketplace.' }
  ]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userText = query;
    setChat((prev) => [...prev, { role: 'user', text: userText }]);
    setQuery('');
    setLoading(true);

    // Simulate AI Consulting response
    setTimeout(() => {
      let botResponse = "I matched that request against our catalogue. Try looking at Zenith Tech's latest electronics, or filters for clothing options!";
      if (userText.toLowerCase().includes('recommend') || userText.toLowerCase().includes('suggest')) {
        botResponse = "Based on trending transactions, the 'Wireless Headphones' and 'Smart Fitness Watch' from Zenith Tech are highly recommended matching similar buyers' affinity indexes.";
      } else if (userText.toLowerCase().includes('forecast') || userText.toLowerCase().includes('inventory')) {
        botResponse = "To view demand predictions, click on 'AI Forecasting' in the sidebar. You can also trigger pipeline runs there.";
      }
      setChat((prev) => [...prev, { role: 'assistant', text: botResponse }]);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="glass rounded-3xl p-8 border border-white/20 dark:border-white/10 flex items-center gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl text-teal-500"></div>
        <div className="p-3 bg-teal-500/20 text-teal-400 rounded-2xl">
          <HelpCircle size={28} />
        </div>
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight font-sans">Help & Shopping Consultant</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Read platform FAQ guidelines or consult with our real-time AI assistant.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* FAQs */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-6">
          <h3 className="text-base font-bold font-sans flex items-center gap-2 pb-3 border-b border-white/10">
            <BookOpen size={18} className="text-indigo-400" />
            Frequently Asked Questions
          </h3>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="space-y-1.5 text-xs">
                <p className="font-extrabold text-slate-200">{faq.q}</p>
                <p className="text-slate-400 font-medium leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* AI Consultation Chatbot */}
        <div className="glass rounded-3xl p-6 border border-white/20 dark:border-white/10 flex flex-col h-[500px]">
          <h3 className="text-base font-bold font-sans flex items-center gap-2 pb-3 border-b border-white/10 flex-shrink-0">
            <Sparkles size={18} className="text-teal-400 animate-pulse" />
            Consultant Chatbot
          </h3>

          {/* Chat logs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar text-xs font-semibold">
            {chat.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[80%] p-3 rounded-2xl leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white ml-auto rounded-tr-none'
                    : 'bg-white/5 border border-white/5 text-slate-300 mr-auto rounded-tl-none'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {loading && (
              <div className="bg-white/5 border border-white/5 text-slate-400 p-3 rounded-2xl mr-auto rounded-tl-none animate-pulse max-w-[50%]">
                Consultant is typing...
              </div>
            )}
          </div>

          {/* Input field */}
          <form onSubmit={handleSendChat} className="flex gap-2 p-2 border-t border-white/10 flex-shrink-0">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask for recommendations, top products..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900/50 border border-white/10 text-xs focus:outline-none focus:border-teal-500 text-slate-200"
            />
            <button type="submit" className="p-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white transition flex-shrink-0">
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
