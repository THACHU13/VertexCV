import React, { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Lightbulb, Target, Briefcase, FileText, Save, Download } from "lucide-react";
import { ResumeAnalysisResult } from "../services/geminiService";
import { ProgressCircle } from "../components/ui/ProgressCircle";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useAuth } from "../contexts/AuthContext";
import html2pdf from "html2pdf.js";

export default function ResultsPage() {
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("resumeAnalysis");
    if (stored) {
      try {
        setResult(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored analysis", e);
        navigate("/");
      }
    } else {
      navigate("/");
    }
  }, [navigate]);

  const handleDownloadPDF = () => {
    if (!reportRef.current) return;
    
    setIsDownloading(true);
    
    const element = reportRef.current;
    const opt = {
      margin:       [10, 10, 10, 10] as [number, number, number, number],
      filename:     'VertexCV_Resume_Analysis.pdf',
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      setIsDownloading(false);
    }).catch((err: any) => {
      console.error("Failed to generate PDF", err);
      setIsDownloading(false);
    });
  };

  if (!result) return null;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans pt-8">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-5xl mx-auto px-6 pb-20"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(currentUser ? "/dashboard/history" : "/")} className="px-3">
              <ArrowLeft size={18} />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
              <p className="text-gray-500">Here's how your resume performed.</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 self-end md:self-auto">
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 border-gray-200 text-gray-700 hover:bg-gray-50"
              onClick={handleDownloadPDF}
              isLoading={isDownloading}
            >
              <Download size={16} />
              Download PDF
            </Button>
            
            {/* Login Prompt for Guests */}
            {!currentUser && (
              <div className="hidden md:flex items-center gap-4 bg-emerald-50 px-5 py-3 rounded-xl border border-emerald-100">
                <div className="flex items-center gap-2 text-emerald-600">
                  <Save size={18} />
                  <span className="text-sm font-medium">Want to save this analysis?</span>
                </div>
                <Link to="/login">
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                    Log in to store insights
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Login Prompt */}
        {!currentUser && (
          <div className="md:hidden flex flex-col items-center gap-3 bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-8 text-center">
            <div className="flex items-center gap-2 text-emerald-600">
              <Save size={18} />
              <span className="text-sm font-medium">Want to save this analysis?</span>
            </div>
            <Link to="/login" className="w-full">
              <Button size="sm" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Log in to store insights
              </Button>
            </Link>
          </div>
        )}

        <div ref={reportRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#F9FAFB] p-1 rounded-xl">
          {/* Left Column: Score & Summary */}
          <div className="lg:col-span-4 space-y-6">
            <motion.div variants={itemVariants}>
              <Card className="text-center py-8 bg-gradient-to-b from-white to-[#F9FAFB] border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                <CardContent className="flex flex-col items-center justify-center p-0">
                  <h3 className="text-lg font-semibold text-gray-700 mb-6">Overall Score</h3>
                  <ProgressCircle score={result.score} size={160} strokeWidth={12} />
                  <div className="mt-6 px-6">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-green-50 text-emerald-500 mb-3">
                      <Target size={14} /> {result.interviewProbability}
                    </span>
                    <p className="text-sm text-gray-600 leading-relaxed">{result.interviewProbabilityReason}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-500">
                    <CheckCircle2 size={18} /> Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3">
                    {result.strengths.map((strength, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle size={18} /> Weaknesses
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-3">
                    {result.weaknesses.map((weakness, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column: Detailed Feedback */}
          <div className="lg:col-span-8 space-y-6">
            <motion.div variants={itemVariants}>
              <Card className="border-emerald-100 shadow-emerald-50/50">
                <CardHeader className="bg-emerald-50/50 border-b border-emerald-50">
                  <CardTitle className="flex items-center gap-2 text-emerald-900">
                    <Briefcase size={18} className="text-emerald-600" /> HR First Impression
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-gray-700 leading-relaxed text-lg">{result.hrFirstImpression}</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target size={18} className="text-emerald-600" /> ATS Keyword Match
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-sm font-semibold text-emerald-500 mb-3 flex items-center gap-1.5">
                        <CheckCircle2 size={14} /> Keywords Found
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.atsKeywords.present.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-md border border-green-100">
                            {kw}
                          </span>
                        ))}
                        {result.atsKeywords.present.length === 0 && <span className="text-sm text-gray-500">None detected.</span>}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-red-600 mb-3 flex items-center gap-1.5">
                        <XCircle size={14} /> Missing Keywords
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.atsKeywords.missing.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-md border border-red-100">
                            {kw}
                          </span>
                        ))}
                        {result.atsKeywords.missing.length === 0 && <span className="text-sm text-gray-500">None suggested.</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb size={18} className="text-amber-500" /> Improvement Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ul className="space-y-4">
                    {result.improvementSuggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-start gap-3 bg-amber-50/50 p-4 rounded-xl border border-amber-100/50">
                        <div className="mt-0.5 bg-amber-100 text-amber-700 font-bold text-xs w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                          {i + 1}
                        </div>
                        <span className="text-sm text-gray-800 leading-relaxed">{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText size={18} className="text-emerald-600" /> Section-by-Section Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-4">
                  {result.sectionEvaluation.map((section, i) => (
                    <div key={i} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <h4 className="text-sm font-bold text-gray-900 mb-1">{section.section}</h4>
                      <p className="text-sm text-gray-600 leading-relaxed">{section.feedback}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText size={18} className="text-teal-600" /> Stronger Bullet Points
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-6">
                  {result.strongerBulletPoints.map((bp, i) => (
                    <div key={i} className="grid md:grid-cols-2 gap-4">
                      <div className="bg-red-50/50 p-4 rounded-xl border border-red-100">
                        <span className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2 block">Original (Weak)</span>
                        <p className="text-sm text-gray-700 line-through decoration-red-300">{bp.original}</p>
                      </div>
                      <div className="bg-green-50/50 p-4 rounded-xl border border-green-100 relative">
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-gray-200 flex items-center justify-center shadow-sm hidden md:flex z-10">
                          <ArrowLeft size={12} className="text-gray-400 rotate-180" />
                        </div>
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2 block">Improved (Impactful)</span>
                        <p className="text-sm text-gray-900 font-medium">{bp.improved}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Card className="bg-[#111827] text-white border-gray-800 shadow-xl">
                <CardContent className="p-8 text-center">
                  <h3 className="text-xl font-bold mb-4">Final HR Verdict</h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{result.finalVerdict}</p>
                </CardContent>
              </Card>
            </motion.div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}
