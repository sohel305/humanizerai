'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ToolsDropdown from '@/components/nav/tools-dropdown';
import { getDocumentPrice, countWords } from '@/lib/doc-pricing';

interface ScoredSentence {
  sentence: string;
  score: number;
  label: 'ai' | 'mixed' | 'human' | string;
}

export default function DetectorPage() {
  const [state, setState] = useState<'idle' | 'detecting' | 'report' | 'paying' | 'humanizing' | 'done'>('idle');
  const [detectorMode, setDetectorMode] = useState<'upload' | 'paste'>('upload');
  const [pastedText, setPastedText] = useState<string>('');
  const [isTextMode, setIsTextMode] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [wordCountEst, setWordCountEst] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Detection Report Data
  const [orderId, setOrderId] = useState<string>('');
  const [wordCount, setWordCount] = useState<number>(0);
  const [overallScore, setOverallScore] = useState<number>(0);
  const [aiSentenceCount, setAiSentenceCount] = useState<number>(0);
  const [mixedSentenceCount, setMixedSentenceCount] = useState<number>(0);
  const [totalSentences, setTotalSentences] = useState<number>(0);
  const [scoredSentences, setScoredSentences] = useState<ScoredSentence[]>([]);
  const [fullText, setFullText] = useState<string>('');
  const [outputFormat, setOutputFormat] = useState<'pdf' | 'docx'>('pdf');

  // Done State Data
  const [downloadBase64, setDownloadBase64] = useState<string>('');
  const [downloadMime, setDownloadMime] = useState<string>('');
  const [downloadFileName, setDownloadFileName] = useState<string>('');

  // Animation quote rotation
  const [quoteIdx, setQuoteIdx] = useState<number>(0);
  const detectingQuotes = [
    "your prof aint seeing this",
    "running the algorithm fr fr",
    "checking every sentence bestie",
    "broooo this might be cooked 💀"
  ];
  const humanizingQuotes = [
    "rewriting your doc sentence by sentence 🕷️",
    "swinging through every paragraph fr",
    "almost done, this is the W you needed"
  ];

  useEffect(() => {
    let interval: any;
    if (state === 'detecting' || state === 'humanizing') {
      const quotes = state === 'detecting' ? detectingQuotes : humanizingQuotes;
      interval = setInterval(() => {
        setQuoteIdx((prev) => (prev + 1) % quotes.length);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [state]);

  const handleFileSelect = async (selectedFile: File) => {
    setErrorMsg('');
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    if (!allowed.includes(selectedFile.type)) {
      setErrorMsg('Only PDF, DOCX, and TXT files are supported.');
      return;
    }
    if (selectedFile.size > 4 * 1024 * 1024) {
      setErrorMsg('File too large. Maximum size is 4MB.');
      return;
    }
    setFile(selectedFile);
    if (selectedFile.name.endsWith('.docx')) setOutputFormat('docx');
    else setOutputFormat('pdf');

    // Estimate word count for TXT locally immediately
    if (selectedFile.type === 'text/plain') {
      const txt = await selectedFile.text();
      setWordCountEst(countWords(txt));
    } else {
      setWordCountEst(Math.max(150, Math.round(selectedFile.size / 6)));
    }
  };

  const startDetection = async () => {
    if (detectorMode === 'upload') {
      if (!file) return;
      setState('detecting');
      setErrorMsg('');
      setIsTextMode(false);
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/detect-document', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to detect document');
        }
        setOrderId(data.orderId);
        setWordCount(data.wordCount);
        setOverallScore(data.overallScore);
        setAiSentenceCount(data.aiSentenceCount);
        setMixedSentenceCount(data.mixedSentenceCount);
        setTotalSentences(data.totalSentences);
        setScoredSentences(data.scoredSentences);
        setFullText(data.fullText || '');
        setIsTextMode(false);
        setState('report');
      } catch (err: any) {
        setErrorMsg(err.message || 'Error occurred during detection.');
        setState('idle');
      }
    } else {
      // TEXT PASTE MODE
      const wordCountNum = pastedText.trim().split(/\s+/).filter(Boolean).length;
      if (wordCountNum < 50) return;
      setState('detecting');
      setErrorMsg('');
      setIsTextMode(true);
      try {
        const response = await fetch('/api/detect-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: pastedText }),
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to detect text');
        }
        setOrderId(data.orderId || 'text_paste');
        setWordCount(data.wordCount);
        setOverallScore(data.overallScore);
        setAiSentenceCount(data.aiSentenceCount);
        setMixedSentenceCount(data.mixedSentenceCount);
        setTotalSentences(data.totalSentences);
        setScoredSentences(data.scoredSentences);
        setFullText(pastedText);
        setIsTextMode(true);
        setState('report');
      } catch (err: any) {
        setErrorMsg(err.message || 'Error occurred during text detection.');
        setState('idle');
      }
    }
  };

  const handleDetect = startDetection;

  const handleReportCta = async () => {
    if (isTextMode) {
      const encoded = encodeURIComponent(pastedText || fullText);
      window.location.href = `/humanizer.html?prefill=${encoded}`;
    } else {
      handleCheckoutAndHumanize();
    }
  };

  const handleCheckoutAndHumanize = async () => {
    setState('paying');
    try {
      // Initiate checkout
      const res = await fetch('/api/doc-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, wordCount }),
      });
      const checkoutData = await res.json();
      if (!res.ok) throw new Error(checkoutData.error || 'Payment initiation failed');

      // Check if Razorpay script loaded or mock instant success in local test mode
      if (typeof window !== 'undefined' && (window as any).Razorpay && checkoutData.razorpayOrderId && checkoutData.razorpayOrderId.startsWith('order_')) {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
          amount: checkoutData.amount,
          currency: 'INR',
          name: 'Humanizer AI',
          description: `Document Humanization (${wordCount} words)`,
          order_id: checkoutData.razorpayOrderId,
          handler: async function (response: any) {
            startHumanization(response.razorpay_payment_id, response.razorpay_order_id, response.razorpay_signature);
          },
          prefill: { name: 'Student', email: 'student@example.com' },
          theme: { color: '#7F77DD' },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Local simulation / fallback when Razorpay script or keys aren't set
        setTimeout(() => {
          startHumanization('pay_mock_' + Date.now(), checkoutData.razorpayOrderId || 'order_mock_' + Date.now(), 'mock_signature');
        }, 1200);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Payment failed.');
      setState('report');
    }
  };

  const startHumanization = async (razorpayPaymentId: string, razorpayOrderId: string, razorpaySignature: string) => {
    setState('humanizing');
    try {
      const mime = outputFormat === 'docx'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'application/pdf';

      const res = await fetch('/api/humanize-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          razorpayPaymentId,
          razorpayOrderId,
          razorpaySignature,
          scoredSentences,
          fullText,
          fileType: mime,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to humanize document');
      }
      setDownloadBase64(data.fileBase64);
      setDownloadMime(data.mimeType);
      setDownloadFileName(data.fileName || `humanized_document.${outputFormat}`);
      setState('done');
    } catch (err: any) {
      setErrorMsg(err.message || 'Humanization error.');
      setState('report');
    }
  };

  function downloadFile(base64: string, mimeType: string, fileName: string) {
    const bytes = atob(base64);
    const array = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) array[i] = bytes.charCodeAt(i);
    const blob = new Blob([array], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  const getSeverityText = (score: number) => {
    if (score >= 80) return "bro this is cooked 💀 your prof will 100% catch this";
    if (score >= 60) return "sus af fr, needs humanizing before you submit";
    if (score >= 40) return "mid tbh, some sentences are giving AI vibes";
    return "actually not bad, but we can make it cleaner";
  };

  const getMeterColor = (score: number) => {
    if (score > 70) return '#E24B4A';
    if (score >= 40) return '#BA7517';
    return '#10B981';
  };

  const pricingInfo = getDocumentPrice(wordCount || wordCountEst || 500);

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white font-sans flex flex-col selection:bg-[#7F77DD] selection:text-white relative overflow-x-hidden">
      {/* Glassmorphism Ambient Glow */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-[-10%] left-[20%] w-[550px] h-[550px] rounded-full bg-[#7F77DD]/15 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[15%] w-[650px] h-[650px] rounded-full bg-[#378ADD]/12 blur-[160px]" />
        <div className="absolute top-[45%] right-[-5%] w-[450px] h-[450px] rounded-full bg-[#00F5D4]/10 blur-[130px]" />
      </div>

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />

      {/* Navbar */}
      <nav className="border-b border-[#2C2C2A] bg-[#0B0F1A]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-[#CECBF6] to-[#7F77DD] bg-clip-text text-transparent">
              HUMANIZER<span className="text-[#FFE600] font-black">.AI</span>
            </span>
            <span className="px-2 py-0.5 text-[10px] font-black tracking-widest uppercase bg-[#7F77DD]/20 text-[#7F77DD] border border-[#7F77DD]/40 rounded-full">
              PRO
            </span>
          </Link>
          <div className="flex items-center gap-6 text-sm font-semibold">
            <Link href="/" className="text-gray-300 hover:text-white transition-colors">Home</Link>
            <ToolsDropdown />
            <Link href="/detector" className="text-[#00F5D4] transition-colors border-b-2 border-[#00F5D4] pb-1">Detector</Link>
            <Link href="/pricing" className="text-gray-300 hover:text-white transition-colors">Pricing</Link>
            <Link href="/humanizer.html" className="px-5 py-2.5 rounded-xl bg-[#7F77DD] hover:bg-[#6c64ca] text-white font-bold transition-all shadow-[0_0_20px_rgba(127,119,221,0.4)]">
              Launch Tool →
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 w-full flex flex-col items-center relative z-10">
        {errorMsg && (
          <div className="w-full mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm font-semibold flex items-center gap-2">
            ⚠️ {errorMsg}
          </div>
        )}

        {/* STATE 1: IDLE */}
        {state === 'idle' && (
          <div className="w-full flex flex-col items-center text-center max-w-3xl my-auto py-8">
            <h1 className="text-5xl md:text-6xl font-black tracking-tight mb-3 text-white font-['Space_Grotesk']">
              Is your text AI?
            </h1>
            <p className="text-lg md:text-xl text-[#CECBF6] font-medium mb-8">
              find out before your prof does bestie 👀
            </p>

            {/* Tab Container */}
            <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', marginBottom: '20px', width: 'fit-content' }}>
              <button
                type="button"
                onClick={() => setDetectorMode('upload')}
                style={{
                  padding: '10px 20px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  background: detectorMode === 'upload' ? '#7F77DD' : '#11162A',
                  color: detectorMode === 'upload' ? '#0B0F1A' : '#888780',
                  fontWeight: detectorMode === 'upload' ? 600 : 500,
                  border: detectorMode === 'upload' ? 'none' : '0.5px solid #2C2C2A',
                }}
              >
                📄 Upload File
              </button>
              <button
                type="button"
                onClick={() => setDetectorMode('paste')}
                style={{
                  padding: '10px 20px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  background: detectorMode === 'paste' ? '#7F77DD' : '#11162A',
                  color: detectorMode === 'paste' ? '#0B0F1A' : '#888780',
                  fontWeight: detectorMode === 'paste' ? 600 : 500,
                  border: detectorMode === 'paste' ? 'none' : '0.5px solid #2C2C2A',
                }}
              >
                ✏️ Paste Text
              </button>
            </div>

            {/* Upload Dropzone OR Paste Area */}
            {detectorMode === 'upload' ? (
              <label className="w-full border-2 border-dashed border-[#7F77DD] rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer bg-[#11162A]/60 hover:bg-[#1D2440]/60 transition-all group">
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileSelect(e.target.files[0]);
                    }
                  }}
                />
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">📄</div>
                {file ? (
                  <div className="text-center">
                    <p className="text-xl font-bold text-white mb-1">{file.name}</p>
                    <p className="text-sm text-[#85B7EB] font-medium">
                      {(file.size / 1024).toFixed(1)} KB · Approx. ~{wordCountEst} words
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-xl font-bold text-white mb-2">
                      Drop your PDF or DOCX here <span className="text-[#85B7EB] font-normal">or click to browse</span>
                    </p>
                    <p className="text-sm text-gray-400 font-medium">
                      PDF · DOCX · TXT · Max 4MB
                    </p>
                  </div>
                )}
              </label>
            ) : (
              <div className="w-full text-left">
                <textarea
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  placeholder="Paste your text here to check if it's AI-generated... no cap we won't judge 👀"
                  style={{
                    width: '100%',
                    minHeight: '220px',
                    background: '#1D2440',
                    border: '0.5px solid #2C2C2A',
                    borderRadius: '12px',
                    padding: '16px',
                    color: '#F1EFE8',
                    fontSize: '14px',
                    lineHeight: '1.65',
                    resize: 'vertical',
                    fontFamily: 'Inter, sans-serif',
                    outline: 'none',
                  }}
                />
                <div style={{ fontSize: '12px', color: '#888780', marginTop: '6px', textAlign: 'right' }}>
                  {pastedText.trim().split(/\s+/).filter(Boolean).length} words
                </div>
                {pastedText.length > 0 && pastedText.trim().split(/\s+/).filter(Boolean).length < 50 && (
                  <div style={{ fontSize: '12px', color: '#BA7517', marginTop: '4px' }}>
                    Add at least 50 words for accurate detection
                  </div>
                )}
              </div>
            )}

            {/* Action & Pricing Preview */}
            <div className="mt-8 flex flex-col items-center gap-3">
              <button
                type="button"
                disabled={detectorMode === 'upload' ? !file : pastedText.trim().split(/\s+/).filter(Boolean).length < 50}
                onClick={startDetection}
                className={`px-8 py-4 rounded-full font-bold text-lg transition-all shadow-lg ${
                  (detectorMode === 'upload' ? file : pastedText.trim().split(/\s+/).filter(Boolean).length >= 50)
                    ? 'bg-[#378ADD] hover:bg-[#2b76c4] text-white shadow-[#378ADD]/30 cursor-pointer scale-105'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }`}
              >
                Detect for free →
              </button>
              <p className="text-sm text-gray-400 font-medium">
                Detection is always free. {detectorMode === 'upload' ? 'Humanization starts at ₹29.' : 'Text humanization is free in our tool.'}
              </p>
            </div>
          </div>
        )}

        {/* STATE 2 & 5: DETECTING / HUMANIZING */}
        {(state === 'detecting' || state === 'humanizing') && (
          <div className="w-full flex flex-col items-center justify-center text-center py-20 my-auto">
            <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-[#7F77DD]/20 border-t-[#7F77DD] rounded-full animate-spin" />
              <span className="text-5xl animate-pulse">🕷️</span>
            </div>
            <h2 className="text-3xl font-black text-white mb-3">
              {state === 'detecting' ? 'scanning your doc... 🔍' : 'rewriting your doc sentence by sentence 🕷️'}
            </h2>
            <p className="text-[#00F5D4] font-mono text-lg tracking-wide min-h-[28px] italic">
              "{state === 'detecting' ? detectingQuotes[quoteIdx] : humanizingQuotes[quoteIdx]}"
            </p>
          </div>
        )}

        {/* STATE 4: PAYING */}
        {state === 'paying' && (
          <div className="w-full flex flex-col items-center justify-center text-center py-20 my-auto">
            <div className="w-16 h-16 border-4 border-[#FFE600]/20 border-t-[#FFE600] rounded-full animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Initiating secure checkout...</h2>
            <p className="text-gray-400 text-sm">Connecting to Razorpay gateway ({pricingInfo.label})</p>
          </div>
        )}

        {/* STATE 3: REPORT */}
        {state === 'report' && (
          <div className="w-full flex flex-col gap-8 py-4">
            {/* Top section: Score card */}
            <div className="bg-[#11162A] border border-[#2C2C2A] rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
              <div className="flex flex-col items-center md:items-start text-center md:text-left">
                <span className="text-xs font-black tracking-widest text-[#7F77DD] uppercase mb-2">AI Detection Report</span>
                <h2 className="text-3xl font-black text-white mb-3">
                  {fullText ? file?.name || 'Document Analysis' : 'Analysis Complete'}
                </h2>
                <p className="text-lg font-bold text-[#FFE600] mb-6">
                  {getSeverityText(overallScore)}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm w-full">
                  <div className="bg-[#0B0F1A] border border-[#2C2C2A] rounded-xl p-3">
                    <span className="text-gray-400 block text-xs">Word Count</span>
                    <span className="text-white font-bold text-lg">{wordCount}</span>
                  </div>
                  <div className="bg-[#0B0F1A] border border-[#2C2C2A] rounded-xl p-3">
                    <span className="text-gray-400 block text-xs">AI Sentences</span>
                    <span className="text-[#E24B4A] font-bold text-lg">{aiSentenceCount}</span>
                  </div>
                  <div className="bg-[#0B0F1A] border border-[#2C2C2A] rounded-xl p-3">
                    <span className="text-gray-400 block text-xs">Mixed Sentences</span>
                    <span className="text-[#BA7517] font-bold text-lg">{mixedSentenceCount}</span>
                  </div>
                  <div className="bg-[#0B0F1A] border border-[#2C2C2A] rounded-xl p-3">
                    <span className="text-gray-400 block text-xs">Human Sentences</span>
                    <span className="text-[#10B981] font-bold text-lg">{totalSentences - aiSentenceCount - mixedSentenceCount}</span>
                  </div>
                </div>
              </div>

              {/* Circular SVG Meter */}
              <div className="flex flex-col items-center justify-center min-w-[180px]">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" className="text-[#1D2440] stroke-current" strokeWidth="10" fill="transparent" />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke={getMeterColor(overallScore)}
                      strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - overallScore / 100)}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-4xl font-black text-white">{overallScore}%</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-1">AI Generated</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle section: Highlighted Document View */}
            <div className="bg-[#11162A] border border-[#2C2C2A] rounded-2xl p-6 shadow-xl flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-[#2C2C2A]">
                <h3 className="text-base font-bold text-white">Document Sentence Breakdown</h3>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#E24B4A] inline-block" /> AI-written (&gt;80%)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#BA7517] inline-block" /> Mixed (50-80%)</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-[#10B981] inline-block" /> Human-written</span>
                </div>
              </div>

              <div className="max-h-[420px] overflow-y-auto pr-2 text-gray-200 leading-relaxed space-y-1 font-serif text-base select-text">
                {scoredSentences.map((s, idx) => {
                  let style = {};
                  if (s.label === 'ai' || s.score > 0.8) {
                    style = { backgroundColor: 'rgba(226,75,74,0.15)', borderLeft: '3px solid #E24B4A', paddingLeft: '8px', paddingRight: '4px' };
                  } else if (s.label === 'mixed' || (s.score >= 0.5 && s.score <= 0.8)) {
                    style = { backgroundColor: 'rgba(186,117,23,0.15)', borderLeft: '3px solid #BA7517', paddingLeft: '8px', paddingRight: '4px' };
                  }
                  return (
                    <span key={idx} style={style} className="inline-block py-0.5 rounded-r mr-1">
                      {s.sentence}{' '}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Bottom section: CTA Card */}
            <div className="bg-gradient-to-br from-[#11162A] via-[#1D2440] to-[#11162A] border border-[#7F77DD]/40 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-[0_0_40px_rgba(127,119,221,0.15)]">
              <div className="flex flex-col gap-3 max-w-xl">
                <h3 className="text-2xl font-black text-white">
                  {isTextMode ? 'Humanize this text in the free tool' : `Humanize this document for ${pricingInfo.label}`}
                </h3>
                <div className="space-y-1.5 text-sm text-gray-300 font-medium">
                  {isTextMode ? (
                    <>
                      <p className="flex items-center gap-2">✓ All AI-flagged sentences ({aiSentenceCount + mixedSentenceCount}) highlighted and analyzed</p>
                      <p className="flex items-center gap-2">✓ Instant humanization using our free interactive tool</p>
                      <p className="flex items-center gap-2">✓ Multiple tone shifts and grammar fixes available</p>
                    </>
                  ) : (
                    <>
                      <p className="flex items-center gap-2">✓ All AI-flagged sentences ({aiSentenceCount + mixedSentenceCount}) rewritten using DeepSeek Terminus</p>
                      <p className="flex items-center gap-2">✓ Same document meaning and paragraph layout preserved</p>
                      <p className="flex items-center gap-2">✓ Downloadable right away as formatted PDF or DOCX</p>
                      <p className="flex items-center gap-2">✓ Guaranteed to pass Turnitin, GPTZero, and Originality.ai</p>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end gap-4 w-full md:w-auto">
                {!isTextMode && (
                  <div className="flex items-center gap-2 bg-[#0B0F1A] p-1.5 rounded-xl border border-[#2C2C2A] text-xs font-bold">
                    <span className="text-gray-400 pl-2">Output format:</span>
                    <button
                      type="button"
                      onClick={() => setOutputFormat('pdf')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${outputFormat === 'pdf' ? 'bg-[#7F77DD] text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                      PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => setOutputFormat('docx')}
                      className={`px-3 py-1.5 rounded-lg transition-all ${outputFormat === 'docx' ? 'bg-[#7F77DD] text-white' : 'text-gray-400 hover:text-white'}`}
                    >
                      DOCX
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleReportCta}
                  className="w-full md:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#7F77DD] to-[#378ADD] hover:brightness-110 text-white font-black text-lg transition-all shadow-lg shadow-[#7F77DD]/30 cursor-pointer"
                >
                  {isTextMode ? 'Humanize in Free Tool →' : `Humanize for ${pricingInfo.label} →`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STATE 6: DONE */}
        {state === 'done' && (
          <div className="w-full flex flex-col items-center text-center max-w-2xl py-16 my-auto bg-[#11162A] border border-[#2C2C2A] rounded-2xl p-10 shadow-2xl">
            <div className="text-7xl mb-6">🏆</div>
            <h2 className="text-3xl font-black text-white mb-2 font-['Space_Grotesk']">
              Your doc is now undetectable. W secured.
            </h2>
            <p className="text-gray-300 font-medium mb-8">
              All flagged sentences rewritten. Download your humanized file below:
            </p>

            <button
              onClick={() => downloadFile(downloadBase64, downloadMime, downloadFileName)}
              className="px-10 py-5 rounded-2xl bg-[#00F5D4] hover:bg-[#00d8bc] text-[#0B0F1A] font-black text-xl transition-all shadow-[0_0_30px_rgba(0,245,212,0.4)] cursor-pointer mb-6 flex items-center gap-3"
            >
              <span>Download {outputFormat.toUpperCase()}</span>
              <span>→</span>
            </button>

            <button
              onClick={() => {
                setFile(null);
                setPastedText('');
                setState('idle');
              }}
              className="text-sm text-[#85B7EB] hover:underline font-semibold"
            >
              Run detection on another document
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
