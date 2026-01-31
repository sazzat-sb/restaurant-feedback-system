
import React from 'react';
import { QrCode, Download, ExternalLink, Printer } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

interface QRCodeToolProps {
  restaurantSlug: string;
  restaurantName: string;
  logoUrl?: string;
}

const QRCodeTool: React.FC<QRCodeToolProps> = ({ restaurantSlug, restaurantName, logoUrl }) => {
  // Generate the full URL for the customer rating page
  // Using path-based routing as defined in App.tsx
  const feedbackUrl = `${window.location.origin}/${restaurantSlug}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="text-center">
      <div className="bg-amber-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 no-print">
        <QrCode className="text-amber-700" size={32} />
      </div>
      <h2 className="text-2xl font-serif font-bold text-gray-800 mb-2 no-print">Guest QR Portal</h2>
      <p className="text-gray-500 text-sm mb-6 no-print">Download or print this QR code for your tables. Scanning it takes guests directly to your rating page.</p>

      {/* Real QR Code Container */}
      <div className="bg-white p-8 rounded-3xl mb-8 flex flex-col items-center justify-center border-2 border-amber-100 shadow-inner">
        <div className="bg-white p-5 rounded-2xl shadow-xl border border-amber-50 flex items-center justify-center mb-6">
           <QRCodeCanvas 
             value={feedbackUrl} 
             size={250}
             level={"H"}
             includeMargin={true}
             imageSettings={logoUrl ? {
               src: logoUrl,
               x: undefined,
               y: undefined,
               height: 50,
               width: 50,
               excavate: true,
             } : undefined}
           />
        </div>
        <div className="text-center">
            <p className="text-[#4a2c2a] font-serif font-bold text-2xl mb-1">{restaurantName}</p>
            <p className="text-[10px] text-amber-800 font-mono break-all px-4 opacity-40 uppercase tracking-widest">{feedbackUrl}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 no-print">
        <button 
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 bg-[#4a2c2a] text-white py-4 rounded-2xl hover:bg-[#5d3a38] transition-all font-black text-[10px] uppercase tracking-widest shadow-xl shadow-amber-900/10"
        >
          <Printer size={18} /> Print QR
        </button>
        <button 
          className="flex items-center justify-center gap-2 bg-amber-50 text-amber-900 py-4 rounded-2xl hover:bg-amber-100 transition-all font-black text-[10px] uppercase tracking-widest border border-amber-200"
          onClick={() => window.open(feedbackUrl, '_blank')}
        >
          <ExternalLink size={18} /> Test URL
        </button>
      </div>
      
      <p className="mt-6 text-[10px] text-gray-400 uppercase tracking-widest no-print font-bold">
        Tip: Higher quality prints ensure faster scans for guests
      </p>
    </div>
  );
};

export default QRCodeTool;
