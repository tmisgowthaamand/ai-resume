import React, { useState, useRef, Suspense, lazy } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { FileText, Target, CheckCircle2, XCircle, Lightbulb, TrendingUp, Loader2, Sparkles, BarChart3, AlertTriangle, Upload, X, FileUp, Zap, Star, Award, ArrowRight } from "lucide-react";

// Lazy load Spline for better performance
const Spline = lazy(() => import('@splinetool/react-spline'));

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -30 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const scaleIn = {
  initial: { scale: 0.9, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.9, opacity: 0 }
};

const slideInLeft = {
  initial: { x: -50, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 50, opacity: 0 }
};

const slideInRight = {
  initial: { x: 50, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -50, opacity: 0 }
};

// Floating orb component for background decoration
const FloatingOrb = ({ className, delay = 0 }) => (
  <motion.div
    className={`absolute rounded-full blur-3xl ${className}`}
    animate={{
      y: [0, -30, 0],
      x: [0, 15, 0],
      scale: [1, 1.1, 1],
    }}
    transition={{
      duration: 8,
      repeat: Infinity,
      ease: "easeInOut",
      delay,
    }}
  />
);

// Animated gradient background
const AnimatedBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden">
    {/* Base gradient */}
    <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
    
    {/* Animated mesh gradient */}
    <div className="absolute inset-0 opacity-30">
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
      <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent" />
    </div>
    
    {/* Floating orbs */}
    <FloatingOrb className="w-96 h-96 bg-teal-500/10 top-20 -left-48" delay={0} />
    <FloatingOrb className="w-80 h-80 bg-emerald-500/10 top-1/3 right-0" delay={2} />
    <FloatingOrb className="w-64 h-64 bg-cyan-500/10 bottom-20 left-1/4" delay={4} />
    <FloatingOrb className="w-72 h-72 bg-teal-400/10 -bottom-20 right-1/4" delay={1} />
    
    {/* Grid pattern overlay */}
    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNMzAgMzBtLTEgMGExIDEgMCAxIDAgMiAwYTEgMSAwIDEgMCAtMiAwIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9nPjwvc3ZnPg==')] opacity-40" />
  </div>
);

// 3D Spline Background Component
const SplineBackground = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  
  return (
    <div className="absolute inset-0 -z-5 overflow-hidden">
      <Suspense fallback={
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" />
        </div>
      }>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 0.7 : 0 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0"
        >
          <Spline
            scene="https://prod.spline.design/6Wq1Q7YGyM-iab9i/scene.splinecode"
            onLoad={() => setIsLoaded(true)}
            style={{ width: '100%', height: '100%' }}
          />
        </motion.div>
      </Suspense>
    </div>
  );
};

// Animated Score Circle with glow effect
const ScoreCircle = ({ score, label, size = "large" }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return { color: "#10b981", glow: "rgba(16, 185, 129, 0.4)" };
    if (score >= 60) return { color: "#f59e0b", glow: "rgba(245, 158, 11, 0.4)" };
    if (score >= 40) return { color: "#f97316", glow: "rgba(249, 115, 22, 0.4)" };
    return { color: "#ef4444", glow: "rgba(239, 68, 68, 0.4)" };
  };

  const { color, glow } = getScoreColor(score);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const sizeClass = size === "large" ? "w-36 h-36" : "w-24 h-24";
  const textSize = size === "large" ? "text-3xl" : "text-xl";

  return (
    <motion.div 
      className="flex flex-col items-center gap-2"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 15 }}
    >
      <div className={`relative ${sizeClass}`} style={{ filter: `drop-shadow(0 0 20px ${glow})` }}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeLinecap="round"
            initial={{ strokeDasharray: circumference, strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <motion.div 
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <span className={`${textSize} font-bold`} style={{ color }}>
            {score}%
          </span>
        </motion.div>
      </div>
      <span className="text-sm font-medium text-slate-300">{label}</span>
    </motion.div>
  );
};

// Animated Keyword Badge
const KeywordBadge = ({ keyword, type, index }) => {
  const styles = {
    match: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30",
    missing: "bg-red-500/20 text-red-300 border-red-500/30 hover:bg-red-500/30",
    extra: "bg-blue-500/20 text-blue-300 border-blue-500/30 hover:bg-blue-500/30"
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.05 }}
    >
      <Badge variant="outline" className={`${styles[type]} px-3 py-1 text-sm font-medium transition-all duration-300 backdrop-blur-sm`}>
        {keyword}
      </Badge>
    </motion.div>
  );
};

// Animated Recommendation Card
const RecommendationCard = ({ recommendation, index }) => {
  const priorityColors = {
    High: "bg-gradient-to-r from-red-500 to-rose-500",
    Medium: "bg-gradient-to-r from-amber-500 to-orange-500",
    Low: "bg-gradient-to-r from-blue-500 to-cyan-500"
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, x: 5 }}
      className="flex items-start gap-4 p-4 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300"
    >
      <div className={`w-1.5 h-full min-h-[60px] rounded-full ${priorityColors[recommendation.priority]}`} />
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="text-xs bg-white/10 text-white/80">{recommendation.category}</Badge>
          <Badge variant="outline" className={`text-xs border-white/20 ${
            recommendation.priority === 'High' ? 'text-red-400' :
            recommendation.priority === 'Medium' ? 'text-amber-400' :
            'text-blue-400'
          }`}>
            {recommendation.priority} Priority
          </Badge>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{recommendation.suggestion}</p>
      </div>
    </motion.div>
  );
};

// Glassmorphic Card component
const GlassCard = ({ children, className = "", ...props }) => (
  <motion.div
    className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl ${className}`}
    whileHover={{ borderColor: "rgba(255,255,255,0.2)" }}
    transition={{ duration: 0.3 }}
    {...props}
  >
    {children}
  </motion.div>
);

// Animated Button
const AnimatedButton = ({ children, className = "", onClick, disabled, ...props }) => (
  <motion.button
    className={`relative overflow-hidden group ${className}`}
    onClick={onClick}
    disabled={disabled}
    whileHover={{ scale: disabled ? 1 : 1.02 }}
    whileTap={{ scale: disabled ? 1 : 0.98 }}
    {...props}
  >
    <span className="absolute inset-0 bg-gradient-to-r from-teal-600 to-emerald-600" />
    <span className="absolute inset-0 bg-gradient-to-r from-teal-500 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <span className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.3)_0%,_transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    <span className="relative z-10 flex items-center justify-center gap-2">
      {children}
    </span>
  </motion.button>
);

// Feature card for hero section
const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    whileHover={{ y: -5, scale: 1.02 }}
    className="p-6 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-teal-500/30 transition-all duration-300"
  >
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center mb-4">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    <p className="text-sm text-slate-400">{description}</p>
  </motion.div>
);

const Home = () => {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.pdf') && !file.name.toLowerCase().endsWith('.txt')) {
        toast.error("Please upload a PDF or TXT file");
        return;
      }
      setUploadedFile(file);
      setResumeText("");
      toast.success(`File "${file.name}" selected`);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim() && !uploadedFile) {
      toast.error("Please enter resume text or upload a file");
      return;
    }
    if (!jobDescription.trim()) {
      toast.error("Please enter job description");
      return;
    }

    setIsLoading(true);
    try {
      let response;
      
      if (uploadedFile) {
        const formData = new FormData();
        formData.append("resume_file", uploadedFile);
        formData.append("job_description", jobDescription);
        formData.append("resume_text", "");
        
        response = await axios.post(`${API}/analyze-with-file`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await axios.post(`${API}/analyze`, {
          resume_text: resumeText,
          job_description: jobDescription
        });
      }
      
      setAnalysis(response.data);
      toast.success("Analysis complete!");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Analysis failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearAll = () => {
    setResumeText("");
    setJobDescription("");
    setAnalysis(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      <AnimatedBackground />
      
      {/* Spline 3D Background - Only show on landing */}
      {!analysis && <SplineBackground />}

      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl blur-lg opacity-40" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>ResumeAI</h1>
                <p className="text-xs text-slate-500">Smart ATS Analyzer</p>
              </div>
            </motion.div>
            {analysis && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Button 
                  variant="outline" 
                  onClick={clearAll} 
                  data-testid="clear-btn"
                  className="border-white/20 bg-white/5 hover:bg-white/10 text-white"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  New Analysis
                </Button>
              </motion.div>
            )}
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {!analysis ? (
            /* Input Section */
            <motion.div 
              key="input"
              className="space-y-12"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={staggerContainer}
            >
              {/* Hero Section */}
              <motion.div 
                className="text-center max-w-3xl mx-auto mb-16 pt-8"
                variants={fadeInUp}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-500/10 border border-teal-500/20 mb-6"
                >
                  <Zap className="w-4 h-4 text-teal-400" />
                  <span className="text-sm text-teal-300">AI-Powered Resume Analysis</span>
                </motion.div>
                
                <motion.h2 
                  className="text-5xl md:text-6xl font-bold mb-6 leading-tight"
                  style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                  variants={fadeInUp}
                >
                  <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                    Optimize Your Resume
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
                    for ATS Success
                  </span>
                </motion.h2>
                
                <motion.p 
                  className="text-lg text-slate-400 max-w-2xl mx-auto"
                  variants={fadeInUp}
                >
                  Get AI-powered insights on how well your resume matches the job description, 
                  identify missing keywords, and receive actionable recommendations.
                </motion.p>

                {/* Feature Cards */}
                <div className="grid md:grid-cols-3 gap-4 mt-12">
                  <FeatureCard 
                    icon={Target} 
                    title="Smart Matching" 
                    description="Compare your resume against job requirements instantly"
                    delay={0.2}
                  />
                  <FeatureCard 
                    icon={Award} 
                    title="ATS Optimization" 
                    description="Ensure your resume passes automated screening systems"
                    delay={0.3}
                  />
                  <FeatureCard 
                    icon={Lightbulb} 
                    title="Actionable Tips" 
                    description="Get personalized recommendations to improve your chances"
                    delay={0.4}
                  />
                </div>
              </motion.div>

              {/* Input Cards */}
              <motion.div 
                className="grid lg:grid-cols-2 gap-6"
                variants={staggerContainer}
              >
                <motion.div variants={slideInLeft}>
                  <GlassCard className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg text-white">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-white" />
                        </div>
                        Your Resume
                      </CardTitle>
                      <CardDescription className="text-slate-400">Paste your resume content or upload a PDF/TXT file</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {/* File Upload Section */}
                      <div className="mb-4">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept=".pdf,.txt"
                          className="hidden"
                          data-testid="file-input"
                        />
                        
                        {uploadedFile ? (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center justify-between p-4 bg-teal-500/10 border border-teal-500/30 rounded-xl"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center">
                                <FileUp className="w-5 h-5 text-teal-400" />
                              </div>
                              <div>
                                <p className="font-medium text-white">{uploadedFile.name}</p>
                                <p className="text-xs text-slate-400">
                                  {(uploadedFile.size / 1024).toFixed(1)} KB
                                </p>
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={removeFile}
                              className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                              data-testid="remove-file-btn"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </motion.div>
                        ) : (
                          <motion.div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center cursor-pointer hover:border-teal-500/50 hover:bg-teal-500/5 transition-all duration-300"
                            data-testid="upload-zone"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                          >
                            <Upload className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                            <p className="text-sm font-medium text-slate-300">Click to upload resume</p>
                            <p className="text-xs text-slate-500 mt-1">PDF or TXT (max 5MB)</p>
                          </motion.div>
                        )}
                      </div>

                      {/* Divider */}
                      {!uploadedFile && (
                        <div className="flex items-center gap-4 my-4">
                          <Separator className="flex-1 bg-white/10" />
                          <span className="text-xs text-slate-500 font-medium">OR PASTE TEXT</span>
                          <Separator className="flex-1 bg-white/10" />
                        </div>
                      )}

                      {/* Text Input */}
                      {!uploadedFile && (
                        <>
                          <Textarea
                            data-testid="resume-input"
                            placeholder="Paste your resume text here...\n\nInclude your skills, experience, education, and achievements."
                            value={resumeText}
                            onChange={(e) => setResumeText(e.target.value)}
                            className="min-h-[200px] resize-none bg-white/5 border-white/10 focus:border-teal-500/50 focus:ring-teal-500/20 text-white placeholder:text-slate-500"
                          />
                          <p className="text-xs text-slate-500 mt-2">{resumeText.length} characters</p>
                        </>
                      )}
                    </CardContent>
                  </GlassCard>
                </motion.div>

                <motion.div variants={slideInRight}>
                  <GlassCard className="h-full">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg text-white">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                          <Target className="w-4 h-4 text-white" />
                        </div>
                        Job Description
                      </CardTitle>
                      <CardDescription className="text-slate-400">Paste the target job description</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Textarea
                        data-testid="job-description-input"
                        placeholder="Paste the job description here...\n\nInclude requirements, responsibilities, and qualifications."
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                        className="min-h-[300px] resize-none bg-white/5 border-white/10 focus:border-emerald-500/50 focus:ring-emerald-500/20 text-white placeholder:text-slate-500"
                      />
                      <p className="text-xs text-slate-500 mt-2">{jobDescription.length} characters</p>
                    </CardContent>
                  </GlassCard>
                </motion.div>
              </motion.div>

              {/* Analyze Button */}
              <motion.div 
                className="flex justify-center"
                variants={fadeInUp}
              >
                <AnimatedButton
                  data-testid="analyze-btn"
                  onClick={analyzeResume}
                  disabled={isLoading || (!resumeText.trim() && !uploadedFile) || !jobDescription.trim()}
                  className="px-10 py-5 text-lg font-semibold rounded-xl text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-teal-500/25"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Analyze Resume
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </AnimatedButton>
              </motion.div>
            </motion.div>
          ) : (
            /* Results Section */
            <motion.div 
              key="results"
              className="space-y-8"
              initial="initial"
              animate="animate"
              exit="exit"
              variants={staggerContainer}
              data-testid="analysis-results"
            >
              {/* Score Overview */}
              <motion.div variants={scaleIn}>
                <GlassCard className="overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-900/80 to-slate-800/80 p-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                      <div className="flex items-center gap-8">
                        <ScoreCircle score={analysis.match_score} label="Match Score" />
                        <ScoreCircle score={analysis.ats_analysis.score} label="ATS Score" size="small" />
                      </div>
                      <motion.div 
                        className="flex-1 max-w-xl"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                          <BarChart3 className="w-5 h-5 text-teal-400" /> Analysis Summary
                        </h3>
                        <p className="text-slate-300 text-sm leading-relaxed">{analysis.summary}</p>
                      </motion.div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>

              {/* Detailed Analysis Tabs */}
              <motion.div variants={fadeInUp}>
                <Tabs defaultValue="keywords" className="w-full">
                  <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto bg-white/5 border border-white/10 p-1 rounded-xl">
                    <TabsTrigger value="keywords" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white text-slate-400">
                      Keywords
                    </TabsTrigger>
                    <TabsTrigger value="strengths" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white text-slate-400">
                      Strengths
                    </TabsTrigger>
                    <TabsTrigger value="ats" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white text-slate-400">
                      ATS Check
                    </TabsTrigger>
                    <TabsTrigger value="recommendations" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-teal-500 data-[state=active]:to-emerald-500 data-[state=active]:text-white text-slate-400">
                      Tips
                    </TabsTrigger>
                  </TabsList>

                  {/* Keywords Tab */}
                  <TabsContent value="keywords" className="mt-6">
                    <div className="grid md:grid-cols-3 gap-6">
                      <GlassCard className="border-emerald-500/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 text-emerald-400">
                            <CheckCircle2 className="w-5 h-5" />
                            Matching Keywords ({analysis.keyword_analysis.matching_keywords.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[200px]">
                            <div className="flex flex-wrap gap-2" data-testid="matching-keywords">
                              {analysis.keyword_analysis.matching_keywords.map((keyword, i) => (
                                <KeywordBadge key={i} keyword={keyword} type="match" index={i} />
                              ))}
                              {analysis.keyword_analysis.matching_keywords.length === 0 && (
                                <p className="text-sm text-slate-500">No matching keywords found</p>
                              )}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </GlassCard>

                      <GlassCard className="border-red-500/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 text-red-400">
                            <XCircle className="w-5 h-5" />
                            Missing Keywords ({analysis.keyword_analysis.missing_keywords.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[200px]">
                            <div className="flex flex-wrap gap-2" data-testid="missing-keywords">
                              {analysis.keyword_analysis.missing_keywords.map((keyword, i) => (
                                <KeywordBadge key={i} keyword={keyword} type="missing" index={i} />
                              ))}
                              {analysis.keyword_analysis.missing_keywords.length === 0 && (
                                <p className="text-sm text-slate-500">No missing keywords</p>
                              )}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </GlassCard>

                      <GlassCard className="border-blue-500/20">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 text-blue-400">
                            <TrendingUp className="w-5 h-5" />
                            Extra Skills ({analysis.keyword_analysis.additional_resume_keywords.length})
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[200px]">
                            <div className="flex flex-wrap gap-2" data-testid="extra-keywords">
                              {analysis.keyword_analysis.additional_resume_keywords.map((keyword, i) => (
                                <KeywordBadge key={i} keyword={keyword} type="extra" index={i} />
                              ))}
                              {analysis.keyword_analysis.additional_resume_keywords.length === 0 && (
                                <p className="text-sm text-slate-500">No extra keywords</p>
                              )}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </GlassCard>
                    </div>
                  </TabsContent>

                  {/* Strengths & Weaknesses Tab */}
                  <TabsContent value="strengths" className="mt-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <GlassCard>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 text-emerald-400">
                            <CheckCircle2 className="w-5 h-5" />
                            Strengths
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-3" data-testid="strengths-list">
                            {analysis.strength_weakness.strengths.map((strength, i) => (
                              <motion.li 
                                key={i} 
                                className="flex items-start gap-3 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-slate-300">{strength}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </CardContent>
                      </GlassCard>

                      <GlassCard>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2 text-amber-400">
                            <AlertTriangle className="w-5 h-5" />
                            Areas to Improve
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-3" data-testid="weaknesses-list">
                            {analysis.strength_weakness.weaknesses.map((weakness, i) => (
                              <motion.li 
                                key={i} 
                                className="flex items-start gap-3 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-slate-300">{weakness}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </CardContent>
                      </GlassCard>
                    </div>
                  </TabsContent>

                  {/* ATS Analysis Tab */}
                  <TabsContent value="ats" className="mt-6">
                    <GlassCard>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-2 text-white">
                            <Target className="w-5 h-5 text-teal-400" />
                            ATS Compatibility Analysis
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-400">Score:</span>
                            <motion.span 
                              className={`text-2xl font-bold ${
                                analysis.ats_analysis.score >= 80 ? 'text-emerald-400' :
                                analysis.ats_analysis.score >= 60 ? 'text-amber-400' : 'text-red-400'
                              }`}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 200 }}
                            >
                              {analysis.ats_analysis.score}%
                            </motion.span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-6">
                          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${
                                analysis.ats_analysis.score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                                analysis.ats_analysis.score >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                                'bg-gradient-to-r from-red-500 to-rose-500'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${analysis.ats_analysis.score}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                            />
                          </div>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium text-white mb-3 flex items-center gap-2">
                              <XCircle className="w-4 h-4 text-red-400" />
                              Formatting Issues
                            </h4>
                            <ul className="space-y-2" data-testid="formatting-issues">
                              {analysis.ats_analysis.formatting_issues.map((issue, i) => (
                                <motion.li 
                                  key={i} 
                                  className="text-sm text-slate-400 pl-4 border-l-2 border-red-500/50"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: i * 0.1 }}
                                >
                                  {issue}
                                </motion.li>
                              ))}
                              {analysis.ats_analysis.formatting_issues.length === 0 && (
                                <li className="text-sm text-emerald-400">No formatting issues found!</li>
                              )}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium text-white mb-3 flex items-center gap-2">
                              <Lightbulb className="w-4 h-4 text-amber-400" />
                              ATS Improvements
                            </h4>
                            <ul className="space-y-2" data-testid="ats-improvements">
                              {analysis.ats_analysis.improvements.map((improvement, i) => (
                                <motion.li 
                                  key={i} 
                                  className="text-sm text-slate-400 pl-4 border-l-2 border-amber-500/50"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  transition={{ delay: i * 0.1 }}
                                >
                                  {improvement}
                                </motion.li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </GlassCard>
                  </TabsContent>

                  {/* Recommendations Tab */}
                  <TabsContent value="recommendations" className="mt-6">
                    <GlassCard>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white">
                          <Lightbulb className="w-5 h-5 text-amber-400" />
                          Actionable Recommendations
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          Prioritized suggestions to improve your resume match
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4" data-testid="recommendations-list">
                          {analysis.recommendations.map((rec, i) => (
                            <RecommendationCard key={i} recommendation={rec} index={i} />
                          ))}
                        </div>
                      </CardContent>
                    </GlassCard>
                  </TabsContent>
                </Tabs>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <motion.footer 
        className="border-t border-white/10 mt-16 py-6 bg-slate-950/80 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm text-slate-500">
            Powered by AI to help you land your dream job
          </p>
        </div>
      </motion.footer>

      <Toaster position="top-center" richColors theme="dark" />
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
