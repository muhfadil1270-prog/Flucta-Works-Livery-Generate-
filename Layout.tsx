import React from 'react';
import { Phone, MessageSquare, Instagram, MessageCircle } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e5e5e5] flex flex-col font-sans selection:bg-blue-500/30">
      <header className="border-b border-white/5 px-6 py-4 flex justify-between items-center bg-[#0d0d0d]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center font-black text-xl italic shadow-lg shadow-blue-900/20 ring-1 ring-white/10">F</div>
          <div>
            <h1 className="text-xl font-black tracking-tighter uppercase leading-none bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">Flucta Works</h1>
            <p className="text-[9px] uppercase tracking-[0.3em] text-blue-500 font-bold">Automatic Livery Maker</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <a 
              href="https://wa.me/6285821005057" 
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-blue-500/10 text-blue-400 rounded-full border border-blue-500/30 hover:bg-blue-500/20 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-blue-500/5"
              title="WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a 
              href="https://instagram.com/dilz.onyx" 
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 bg-pink-500/10 text-pink-400 rounded-full border border-pink-500/30 hover:bg-pink-500/20 transition-all hover:scale-110 active:scale-95 shadow-lg shadow-pink-500/5"
              title="Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
          </div>
          <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-mono text-zinc-500 hidden sm:block">
            STABLE v2.5.2
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-68px)] overflow-hidden">
        {children}
      </main>
      <footer className="border-t border-white/5 px-6 py-3 bg-[#0a0a0a] flex justify-between items-center text-[10px] text-zinc-600 uppercase tracking-widest">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="font-bold">&copy; 2024 Flucta Works.</span>
            <span className="text-[8px] text-zinc-700 mt-0.5">Website Design By Muh Fadil</span>
          </div>
          <div className="flex gap-4 items-center">
            <span className="text-zinc-800">|</span>
            <div className="flex gap-3">
              <a href="https://wa.me/6285821005057" target="_blank" className="hover:text-blue-500 transition-colors">
                 <MessageCircle className="w-3.5 h-3.5" />
              </a>
              <a href="https://instagram.com/dilz.onyx" target="_blank" className="hover:text-pink-500 transition-colors">
                 <Instagram className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span>Engine Authorized by</span>
          <span className="text-white font-black italic tracking-tighter px-2 py-0.5 bg-zinc-900 rounded border border-white/5">fad!L</span>
        </div>
      </footer>
    </div>
  );
};