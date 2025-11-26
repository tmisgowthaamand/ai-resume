import { useState, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Toaster, toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { FileText, Target, CheckCircle2, XCircle, Lightbulb, TrendingUp, Loader2, Sparkles, BarChart3, AlertTriangle, Upload, X, FileUp } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ScoreCircle = ({ score, label, size = "large" }) => {
  const getScoreColor = (score) => {
    if (score >= 80) return "#10b981";
    if (score >= 60) return "#f59e0b";
    if (score >= 40) return "#f97316";
    return "#ef4444";
  };

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  const sizeClass = size === "large" ? "w-36 h-36" : "w-24 h-24";
  const textSize = size === "large" ? "text-3xl" : "text-xl";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`relative ${sizeClass}`}>
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke="#e5e7eb"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            stroke={getScoreColor(score)}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`${textSize} font-bold`} style={{ color: getScoreColor(score) }}>
            {score}%
          </span>
        </div>
      </div>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
  );
};

const KeywordBadge = ({ keyword, type }) => {
  const styles = {
    match: "bg-emerald-50 text-emerald-700 border-emerald-200",
    missing: "bg-red-50 text-red-700 border-red-200",
    extra: "bg-blue-50 text-blue-700 border-blue-200"
  };

  return (
    <Badge variant="outline" className={`${styles[type]} px-3 py-1 text-sm font-medium`}>
      {keyword}
    </Badge>
  );
};

const RecommendationCard = ({ recommendation }) => {
  const priorityColors = {
    High: "bg-red-500",
    Medium: "bg-amber-500",
    Low: "bg-blue-500"
  };

  return (
    <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
      <div className={`w-2 h-full min-h-[60px] rounded-full ${priorityColors[recommendation.priority]}`} />
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="text-xs">{recommendation.category}</Badge>
          <Badge variant="outline" className={`text-xs ${
            recommendation.priority === 'High' ? 'text-red-600 border-red-200' :
            recommendation.priority === 'Medium' ? 'text-amber-600 border-amber-200' :
            'text-blue-600 border-blue-200'
          }`}>
            {recommendation.priority} Priority
          </Badge>
        </div>
        <p className="text-slate-700 text-sm leading-relaxed">{recommendation.suggestion}</p>
      </div>
    </div>
  );
};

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
      setResumeText(""); // Clear text input when file is uploaded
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
        // Use FormData for file upload
        const formData = new FormData();
        formData.append("resume_file", uploadedFile);
        formData.append("job_description", jobDescription);
        formData.append("resume_text", "");
        
        response = await axios.post(`${API}/analyze-with-file`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        // Use JSON for text input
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>ResumeAI</h1>
                <p className="text-xs text-slate-500">Smart ATS Analyzer</p>
              </div>
            </div>
            {analysis && (
              <Button variant="outline" onClick={clearAll} data-testid="clear-btn">
                New Analysis
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!analysis ? (
          /* Input Section */
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-4xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Optimize Your Resume for ATS
              </h2>
              <p className="text-lg text-slate-600">
                Get AI-powered insights on how well your resume matches the job description, 
                identify missing keywords, and receive actionable recommendations.
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="w-5 h-5 text-teal-600" />
                    Your Resume
                  </CardTitle>
                  <CardDescription>Paste your resume content or upload a PDF/TXT file</CardDescription>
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
                      <div className="flex items-center justify-between p-4 bg-teal-50 border border-teal-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                            <FileUp className="w-5 h-5 text-teal-600" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900">{uploadedFile.name}</p>
                            <p className="text-xs text-slate-500">
                              {(uploadedFile.size / 1024).toFixed(1)} KB
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={removeFile}
                          className="text-slate-500 hover:text-red-500"
                          data-testid="remove-file-btn"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/50 transition-colors"
                        data-testid="upload-zone"
                      >
                        <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-slate-600">Click to upload resume</p>
                        <p className="text-xs text-slate-400 mt-1">PDF or TXT (max 5MB)</p>
                      </div>
                    )}
                  </div>

                  {/* Divider */}
                  {!uploadedFile && (
                    <div className="flex items-center gap-4 my-4">
                      <Separator className="flex-1" />
                      <span className="text-xs text-slate-400 font-medium">OR PASTE TEXT</span>
                      <Separator className="flex-1" />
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
                        className="min-h-[200px] resize-none border-slate-200 focus:border-teal-500 focus:ring-teal-500"
                      />
                      <p className="text-xs text-slate-400 mt-2">{resumeText.length} characters</p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Target className="w-5 h-5 text-emerald-600" />
                    Job Description
                  </CardTitle>
                  <CardDescription>Paste the target job description</CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    data-testid="job-description-input"
                    placeholder="Paste the job description here...\n\nInclude requirements, responsibilities, and qualifications."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="min-h-[300px] resize-none border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                  <p className="text-xs text-slate-400 mt-2">{jobDescription.length} characters</p>
                </CardContent>
              </Card>
            </div>

            <div className="flex justify-center">
              <Button
                data-testid="analyze-btn"
                onClick={analyzeResume}
                disabled={isLoading || (!resumeText.trim() && !uploadedFile) || !jobDescription.trim()}
                className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-teal-500/25"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze Resume
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          /* Results Section */
          <div className="space-y-8" data-testid="analysis-results">
            {/* Score Overview */}
            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-8">
                    <ScoreCircle score={analysis.match_score} label="Match Score" />
                    <ScoreCircle score={analysis.ats_analysis.score} label="ATS Score" size="small" />
                  </div>
                  <div className="flex-1 max-w-xl">
                    <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" /> Analysis Summary
                    </h3>
                    <p className="text-slate-300 text-sm leading-relaxed">{analysis.summary}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Detailed Analysis Tabs */}
            <Tabs defaultValue="keywords" className="w-full">
              <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto bg-slate-100 p-1 rounded-xl">
                <TabsTrigger value="keywords" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  Keywords
                </TabsTrigger>
                <TabsTrigger value="strengths" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  Strengths
                </TabsTrigger>
                <TabsTrigger value="ats" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  ATS Check
                </TabsTrigger>
                <TabsTrigger value="recommendations" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  Tips
                </TabsTrigger>
              </TabsList>

              {/* Keywords Tab */}
              <TabsContent value="keywords" className="mt-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="border-emerald-200 bg-emerald-50/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-emerald-700">
                        <CheckCircle2 className="w-5 h-5" />
                        Matching Keywords ({analysis.keyword_analysis.matching_keywords.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        <div className="flex flex-wrap gap-2" data-testid="matching-keywords">
                          {analysis.keyword_analysis.matching_keywords.map((keyword, i) => (
                            <KeywordBadge key={i} keyword={keyword} type="match" />
                          ))}
                          {analysis.keyword_analysis.matching_keywords.length === 0 && (
                            <p className="text-sm text-slate-500">No matching keywords found</p>
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card className="border-red-200 bg-red-50/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-red-700">
                        <XCircle className="w-5 h-5" />
                        Missing Keywords ({analysis.keyword_analysis.missing_keywords.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        <div className="flex flex-wrap gap-2" data-testid="missing-keywords">
                          {analysis.keyword_analysis.missing_keywords.map((keyword, i) => (
                            <KeywordBadge key={i} keyword={keyword} type="missing" />
                          ))}
                          {analysis.keyword_analysis.missing_keywords.length === 0 && (
                            <p className="text-sm text-slate-500">No missing keywords</p>
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>

                  <Card className="border-blue-200 bg-blue-50/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-blue-700">
                        <TrendingUp className="w-5 h-5" />
                        Extra Skills ({analysis.keyword_analysis.additional_resume_keywords.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-[200px]">
                        <div className="flex flex-wrap gap-2" data-testid="extra-keywords">
                          {analysis.keyword_analysis.additional_resume_keywords.map((keyword, i) => (
                            <KeywordBadge key={i} keyword={keyword} type="extra" />
                          ))}
                          {analysis.keyword_analysis.additional_resume_keywords.length === 0 && (
                            <p className="text-sm text-slate-500">No extra keywords</p>
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Strengths & Weaknesses Tab */}
              <TabsContent value="strengths" className="mt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="border-slate-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-emerald-600">
                        <CheckCircle2 className="w-5 h-5" />
                        Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3" data-testid="strengths-list">
                        {analysis.strength_weakness.strengths.map((strength, i) => (
                          <li key={i} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                            <CheckCircle2 className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-slate-700">{strength}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-slate-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2 text-amber-600">
                        <AlertTriangle className="w-5 h-5" />
                        Areas to Improve
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-3" data-testid="weaknesses-list">
                        {analysis.strength_weakness.weaknesses.map((weakness, i) => (
                          <li key={i} className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg">
                            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-slate-700">{weakness}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* ATS Analysis Tab */}
              <TabsContent value="ats" className="mt-6">
                <Card className="border-slate-200">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-teal-600" />
                        ATS Compatibility Analysis
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500">Score:</span>
                        <span className={`text-2xl font-bold ${
                          analysis.ats_analysis.score >= 80 ? 'text-emerald-600' :
                          analysis.ats_analysis.score >= 60 ? 'text-amber-600' : 'text-red-600'
                        }`}>{analysis.ats_analysis.score}%</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6">
                      <Progress value={analysis.ats_analysis.score} className="h-3" />
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                          <XCircle className="w-4 h-4 text-red-500" />
                          Formatting Issues
                        </h4>
                        <ul className="space-y-2" data-testid="formatting-issues">
                          {analysis.ats_analysis.formatting_issues.map((issue, i) => (
                            <li key={i} className="text-sm text-slate-600 pl-4 border-l-2 border-red-200">
                              {issue}
                            </li>
                          ))}
                          {analysis.ats_analysis.formatting_issues.length === 0 && (
                            <li className="text-sm text-emerald-600">No formatting issues found!</li>
                          )}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-slate-900 mb-3 flex items-center gap-2">
                          <Lightbulb className="w-4 h-4 text-amber-500" />
                          ATS Improvements
                        </h4>
                        <ul className="space-y-2" data-testid="ats-improvements">
                          {analysis.ats_analysis.improvements.map((improvement, i) => (
                            <li key={i} className="text-sm text-slate-600 pl-4 border-l-2 border-amber-200">
                              {improvement}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Recommendations Tab */}
              <TabsContent value="recommendations" className="mt-6">
                <Card className="border-slate-200">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-amber-500" />
                      Actionable Recommendations
                    </CardTitle>
                    <CardDescription>
                      Prioritized suggestions to improve your resume match
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4" data-testid="recommendations-list">
                      {analysis.recommendations.map((rec, i) => (
                        <RecommendationCard key={i} recommendation={rec} />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-16 py-6 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm text-slate-500">
            Powered by AI to help you land your dream job
          </p>
        </div>
      </footer>

      <Toaster position="top-center" richColors />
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
