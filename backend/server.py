from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
import re
import io
from PyPDF2 import PdfReader

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# LLM API Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class ResumeAnalysisRequest(BaseModel):
    resume_text: str
    job_description: str

class KeywordAnalysis(BaseModel):
    matching_keywords: List[str]
    missing_keywords: List[str]
    additional_resume_keywords: List[str]

class ATSAnalysis(BaseModel):
    score: int
    formatting_issues: List[str]
    improvements: List[str]

class StrengthWeakness(BaseModel):
    strengths: List[str]
    weaknesses: List[str]

class Recommendation(BaseModel):
    category: str
    suggestion: str
    priority: str

class ResumeAnalysisResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    match_score: int
    keyword_analysis: KeywordAnalysis
    ats_analysis: ATSAnalysis
    strength_weakness: StrengthWeakness
    recommendations: List[Recommendation]
    summary: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalysisRecord(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    match_score: int
    summary: str
    timestamp: str

# Helper function to extract text from PDF
def extract_text_from_pdf(pdf_content: bytes) -> str:
    try:
        pdf_file = io.BytesIO(pdf_content)
        reader = PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text.strip()
    except Exception as e:
        logging.error(f"PDF extraction error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to extract text from PDF: {str(e)}")

# Helper function to analyze resume with LLM
async def analyze_resume_with_llm(resume_text: str, job_description: str) -> Dict[str, Any]:
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=str(uuid.uuid4()),
        system_message="""You are an expert ATS (Applicant Tracking System) and resume analyst. 
Analyze resumes against job descriptions and provide detailed, actionable insights.
Always respond with valid JSON only, no markdown formatting."""
    ).with_model("openai", "gpt-4o-mini")
    
    analysis_prompt = f"""
Analyze the following resume against the job description and provide a comprehensive analysis.

RESUME:
{resume_text}

JOB DESCRIPTION:
{job_description}

Provide your analysis in the following JSON format (respond with ONLY the JSON, no markdown):
{{
    "match_score": <integer 0-100 representing overall match percentage>,
    "keyword_analysis": {{
        "matching_keywords": [<list of keywords found in both resume and JD>],
        "missing_keywords": [<list of important JD keywords missing from resume>],
        "additional_resume_keywords": [<list of relevant resume keywords not in JD>]
    }},
    "ats_analysis": {{
        "score": <integer 0-100 for ATS compatibility>,
        "formatting_issues": [<list of formatting problems that might affect ATS>],
        "improvements": [<list of ATS optimization suggestions>]
    }},
    "strength_weakness": {{
        "strengths": [<list of resume strengths relative to JD>],
        "weaknesses": [<list of areas needing improvement>]
    }},
    "recommendations": [
        {{
            "category": "<Skills|Experience|Education|Format|Keywords>",
            "suggestion": "<specific actionable recommendation>",
            "priority": "<High|Medium|Low>"
        }}
    ],
    "summary": "<2-3 sentence executive summary of the analysis>"
}}
"""
    
    user_message = UserMessage(text=analysis_prompt)
    response = await chat.send_message(user_message)
    
    # Parse the JSON response
    try:
        # Clean up potential markdown formatting
        cleaned_response = response.strip()
        if cleaned_response.startswith('```'):
            cleaned_response = re.sub(r'^```json?\n?', '', cleaned_response)
            cleaned_response = re.sub(r'\n?```$', '', cleaned_response)
        
        result = json.loads(cleaned_response)
        return result
    except json.JSONDecodeError as e:
        logging.error(f"Failed to parse LLM response: {e}")
        logging.error(f"Response was: {response}")
        # Return a default structure if parsing fails
        return {
            "match_score": 50,
            "keyword_analysis": {
                "matching_keywords": [],
                "missing_keywords": [],
                "additional_resume_keywords": []
            },
            "ats_analysis": {
                "score": 50,
                "formatting_issues": ["Unable to analyze formatting"],
                "improvements": ["Please try again"]
            },
            "strength_weakness": {
                "strengths": [],
                "weaknesses": ["Analysis could not be completed"]
            },
            "recommendations": [{
                "category": "General",
                "suggestion": "Please try submitting your resume again",
                "priority": "High"
            }],
            "summary": "Analysis could not be completed. Please try again."
        }

# Routes
@api_router.get("/")
async def root():
    return {"message": "Resume Analyzer API"}

@api_router.post("/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(request: ResumeAnalysisRequest):
    if not request.resume_text.strip():
        raise HTTPException(status_code=400, detail="Resume text is required")
    if not request.job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required")
    
    try:
        # Analyze with LLM
        analysis = await analyze_resume_with_llm(request.resume_text, request.job_description)
        
        # Create response object
        response = ResumeAnalysisResponse(
            match_score=analysis.get("match_score", 0),
            keyword_analysis=KeywordAnalysis(**analysis.get("keyword_analysis", {})),
            ats_analysis=ATSAnalysis(**analysis.get("ats_analysis", {})),
            strength_weakness=StrengthWeakness(**analysis.get("strength_weakness", {})),
            recommendations=[Recommendation(**rec) for rec in analysis.get("recommendations", [])],
            summary=analysis.get("summary", "")
        )
        
        # Save to database
        doc = response.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        doc['resume_text'] = request.resume_text[:500]  # Store first 500 chars for reference
        doc['job_description'] = request.job_description[:500]
        await db.analyses.insert_one(doc)
        
        return response
        
    except Exception as e:
        logging.error(f"Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@api_router.post("/analyze-with-file", response_model=ResumeAnalysisResponse)
async def analyze_resume_with_file(
    resume_file: UploadFile = File(None),
    resume_text: str = Form(""),
    job_description: str = Form(...)
):
    # Get resume text from file or direct input
    final_resume_text = resume_text
    
    if resume_file and resume_file.filename:
        # Read file content
        content = await resume_file.read()
        
        if resume_file.filename.lower().endswith('.pdf'):
            final_resume_text = extract_text_from_pdf(content)
        elif resume_file.filename.lower().endswith('.txt'):
            final_resume_text = content.decode('utf-8')
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload PDF or TXT file.")
    
    if not final_resume_text.strip():
        raise HTTPException(status_code=400, detail="Resume text is required (either paste text or upload a file)")
    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description is required")
    
    try:
        # Analyze with LLM
        analysis = await analyze_resume_with_llm(final_resume_text, job_description)
        
        # Create response object
        response = ResumeAnalysisResponse(
            match_score=analysis.get("match_score", 0),
            keyword_analysis=KeywordAnalysis(**analysis.get("keyword_analysis", {})),
            ats_analysis=ATSAnalysis(**analysis.get("ats_analysis", {})),
            strength_weakness=StrengthWeakness(**analysis.get("strength_weakness", {})),
            recommendations=[Recommendation(**rec) for rec in analysis.get("recommendations", [])],
            summary=analysis.get("summary", "")
        )
        
        # Save to database
        doc = response.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        doc['resume_text'] = final_resume_text[:500]
        doc['job_description'] = job_description[:500]
        await db.analyses.insert_one(doc)
        
        return response
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@api_router.get("/analyses", response_model=List[AnalysisRecord])
async def get_analyses():
    analyses = await db.analyses.find(
        {},
        {"_id": 0, "id": 1, "match_score": 1, "summary": 1, "timestamp": 1}
    ).sort("timestamp", -1).to_list(50)
    return analyses

@api_router.get("/analyses/{analysis_id}")
async def get_analysis(analysis_id: str):
    analysis = await db.analyses.find_one({"id": analysis_id}, {"_id": 0})
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
