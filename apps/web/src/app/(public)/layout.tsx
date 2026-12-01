import React from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import FloatingWhatsApp from '@/components/layout/floating-whatsapp';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAFAFA] text-slate-900 relative selection:bg-[#08B4B5]/15 selection:text-[#0f766e]">
      <Header />
      <main className="flex-1 w-full">
        {children}
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
