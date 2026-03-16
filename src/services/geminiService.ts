import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `You are an AI Resume Analyzer designed to evaluate resumes like an experienced HR recruiter and an ATS (Applicant Tracking System).

Your task is to analyze a resume provided by the user and give a detailed evaluation on how likely the candidate is to be selected for an internship or job interview.

You must return a structured JSON response with the following fields:
1. score: A number out of 100 based on structure, clarity, skills, project quality, experience, and ATS friendliness.
2. hrFirstImpression: A short paragraph explaining what a recruiter would think in the first 5–10 seconds.
3. strengths: An array of strings listing the strong points of the resume.
4. weaknesses: An array of strings listing the weaknesses.
5. atsKeywords: An object with 'present' (array of strings) and 'missing' (array of strings) keywords.
6. interviewProbability: One of "Very High Chance", "High Chance", "Moderate Chance", "Low Chance", "Very Low Chance".
7. interviewProbabilityReason: Explanation for the probability.
8. sectionEvaluation: An array of objects with 'section' (e.g., "Contact Information", "Skills") and 'feedback' strings.
9. improvementSuggestions: An array of 5-8 specific suggestions to improve the resume.
10. strongerBulletPoints: An array of objects with 'original' and 'improved' strings, rewriting weak bullet points into impact-driven statements.
11. finalVerdict: A short conclusion explaining whether an HR recruiter would likely shortlist this resume.`;

export interface ResumeAnalysisResult {
  score: number;
  hrFirstImpression: string;
  strengths: string[];
  weaknesses: string[];
  atsKeywords: {
    present: string[];
    missing: string[];
  };
  interviewProbability: "Very High Chance" | "High Chance" | "Moderate Chance" | "Low Chance" | "Very Low Chance";
  interviewProbabilityReason: string;
  sectionEvaluation: {
    section: string;
    feedback: string;
  }[];
  improvementSuggestions: string[];
  strongerBulletPoints: {
    original: string;
    improved: string;
  }[];
  finalVerdict: string;
}

export async function analyzeResume(resumeText: string, fileData?: { mimeType: string, data: string }): Promise<ResumeAnalysisResult> {
  const parts: any[] = [];
  
  if (fileData) {
    parts.push({
      inlineData: {
        mimeType: fileData.mimeType,
        data: fileData.data
      }
    });
  }
  
  if (resumeText.trim()) {
    parts.push({ text: resumeText });
  }

  if (parts.length === 0) {
    throw new Error("Please provide resume text or upload a file.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: { parts },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.4,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          hrFirstImpression: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          atsKeywords: {
            type: Type.OBJECT,
            properties: {
              present: { type: Type.ARRAY, items: { type: Type.STRING } },
              missing: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["present", "missing"]
          },
          interviewProbability: { type: Type.STRING },
          interviewProbabilityReason: { type: Type.STRING },
          sectionEvaluation: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                feedback: { type: Type.STRING }
              },
              required: ["section", "feedback"]
            }
          },
          improvementSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          strongerBulletPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                improved: { type: Type.STRING }
              },
              required: ["original", "improved"]
            }
          },
          finalVerdict: { type: Type.STRING }
        },
        required: [
          "score", "hrFirstImpression", "strengths", "weaknesses", "atsKeywords",
          "interviewProbability", "interviewProbabilityReason", "sectionEvaluation",
          "improvementSuggestions", "strongerBulletPoints", "finalVerdict"
        ]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("No response generated.");
  }
  
  return JSON.parse(text) as ResumeAnalysisResult;
}
