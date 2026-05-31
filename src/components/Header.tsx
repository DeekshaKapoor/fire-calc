import { Flame, Share2, Check } from 'lucide-react';
import { useState } from 'react';

interface Props {
  onShare: () => Promise<void>;
  sharing: boolean;
  shareUrl: string | null;
}

export default function Header({ onShare, sharing, shareUrl }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="border-b border-slate-800/60 bg-slate-950/90 backdrop-blur-sm sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border border-green-500/40 rounded flex items-center justify-center">
            <Flame size={13} className="text-green-400" />
          </div>
          <span className="font-mono font-bold text-sm tracking-wider text-slate-200">FIRE CALC</span>
          <span className="hidden sm:inline text-slate-600 text-[10px] font-mono tracking-widest uppercase">
            Financial Independence · Retire Early
          </span>
        </div>

        <div className="flex items-center gap-2">
          {shareUrl && (
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase
                         text-slate-400 hover:text-slate-200 border border-slate-700/60 hover:border-slate-600
                         px-3 py-1.5 rounded transition-colors"
            >
              {copied ? <Check size={11} className="text-green-400" /> : <Share2 size={11} />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
          )}
          <button
            onClick={onShare}
            disabled={sharing}
            className="btn-primary flex items-center gap-1.5"
          >
            <Share2 size={11} />
            {sharing ? 'Saving…' : 'Share'}
          </button>
        </div>
      </div>
    </header>
  );
}
