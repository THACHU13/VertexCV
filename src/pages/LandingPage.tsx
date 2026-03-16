import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, CheckCircle, Zap, Target, ArrowRight, Star, Shield, Clock, History, Upload, FileUp, Trash2, AlertCircle } from "lucide-react";
import { Button } from "../components/ui/Button";
import { analyzeResume } from "../services/geminiService";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

export default function LandingPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf" || selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || selectedFile.type === "text/plain") {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Please upload a valid PDF or DOCX file.");
        setFile(null);
      }
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a resume file.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(",")[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const fileData = {
        mimeType: file.type,
        data: base64,
      };

      const analysis = await analyzeResume("", fileData);
      
      // Store result in sessionStorage for current view
      sessionStorage.setItem("resumeAnalysis", JSON.stringify(analysis));
      
      // Save to Firestore if user is logged in
      if (currentUser) {
        await addDoc(collection(db, "resumeAnalyses"), {
          userId: currentUser.uid,
          fileName: file.name,
          score: analysis.score,
          interviewProbability: analysis.interviewProbability,
          interviewProbabilityReason: analysis.interviewProbabilityReason,
          hrFirstImpression: analysis.hrFirstImpression,
          strengths: analysis.strengths,
          weaknesses: analysis.weaknesses,
          atsKeywords: analysis.atsKeywords,
          sectionEvaluation: analysis.sectionEvaluation,
          improvementSuggestions: analysis.improvementSuggestions,
          strongerBulletPoints: analysis.strongerBulletPoints,
          finalVerdict: analysis.finalVerdict,
          createdAt: new Date().toISOString()
        });
      }
      
      // Navigate to results
      navigate("/results");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred during analysis.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] font-sans selection:bg-emerald-500/20">
      {/* Navbar */}
      <nav className="border-b border-gray-200/50 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-200">
              <FileText size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">VertexCV</span>
          </div>
          <div className="flex items-center gap-4">
            {currentUser ? (
              <Link to="/dashboard/history">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-emerald-600 transition-colors">
                  Log in
                </Link>
                <Link to="/signup">
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-200">Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-50 via-[#F9FAFB] to-[#F9FAFB] -z-10"></div>
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 mb-6 leading-tight">
              VertexCV – <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">AI Resume Analyzer</span>
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
              Get instant HR-level feedback, ATS score, and improvement suggestions.
            </p>

            {/* Upload Box */}
            <div className="bg-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 max-w-2xl mx-auto">
              <div
                className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200 cursor-pointer relative
                  ${file ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-gray-50/50"}`}
                onClick={() => !file && fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                />
                {file ? (
                  <div className="flex flex-col items-center gap-3 text-emerald-700">
                    <div className="bg-emerald-100 p-4 rounded-full">
                      <CheckCircle size={32} className="text-emerald-600" />
                    </div>
                    <span className="font-semibold text-xl truncate max-w-[300px]">{file.name}</span>
                    <button
                      onClick={clearFile}
                      className="mt-4 text-sm flex items-center gap-1.5 text-red-500 hover:text-red-700 font-medium px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={16} /> Remove File
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-gray-500">
                    <div className="bg-white p-5 rounded-full shadow-sm border border-gray-100 mb-2">
                      <FileUp size={36} className="text-emerald-600" />
                    </div>
                    <span className="font-semibold text-gray-700 text-xl">Upload PDF or DOCX</span>
                    <span className="text-sm text-gray-400">Drag and drop or click to browse</span>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-6 bg-red-50 text-red-700 p-4 rounded-xl text-sm flex items-start gap-3 border border-red-100 text-left">
                  <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
                  <p className="font-medium">{error}</p>
                </div>
              )}

              <div className="mt-8">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !file}
                  className="w-full h-14 text-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-200"
                  isLoading={isAnalyzing}
                >
                  {isAnalyzing ? "Analyzing Resume..." : "Analyze Resume"}
                </Button>
                <p className="text-sm text-gray-500 mt-4 font-medium">No signup required.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600">Three simple steps to a perfect resume.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-emerald-100 via-emerald-200 to-emerald-100 -z-10"></div>
            
            <div className="text-center relative">
              <div className="w-24 h-24 mx-auto bg-white border-4 border-gray-50 shadow-xl rounded-full flex items-center justify-center text-2xl font-bold text-emerald-600 mb-6">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Upload Resume</h3>
              <p className="text-gray-600">Securely upload your PDF or DOCX resume to our platform.</p>
            </div>
            
            <div className="text-center relative">
              <div className="w-24 h-24 mx-auto bg-white border-4 border-gray-50 shadow-xl rounded-full flex items-center justify-center text-2xl font-bold text-emerald-600 mb-6">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI Analysis</h3>
              <p className="text-gray-600">Our AI scans your resume against thousands of successful profiles.</p>
            </div>
            
            <div className="text-center relative">
              <div className="w-24 h-24 mx-auto bg-white border-4 border-gray-50 shadow-xl rounded-full flex items-center justify-center text-2xl font-bold text-emerald-600 mb-6">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Get Feedback</h3>
              <p className="text-gray-600">Receive an instant score, ATS keywords, and actionable tips.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything you need to land the interview</h2>
            <p className="text-lg text-gray-600">Our AI acts as a senior recruiter and ATS system combined.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Target className="text-emerald-600" size={24} />}
              title="ATS Keyword Analysis"
              description="Find out which industry keywords you're missing to pass automated screening systems."
            />
            <FeatureCard 
              icon={<Zap className="text-teal-600" size={24} />}
              title="Impactful Bullet Points"
              description="Get your weak experience bullets rewritten into strong, measurable achievements."
            />
            <FeatureCard 
              icon={<CheckCircle className="text-emerald-500" size={24} />}
              title="HR First Impression"
              description="Understand exactly what a human recruiter thinks in the first 6 seconds of reading."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-1.5 rounded-lg text-white">
              <FileText size={18} />
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">VertexCV</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} VertexCV. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg hover:border-emerald-100 transition-all">
      <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}
