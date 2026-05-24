const { GoogleGenerativeAI } = require('@google/generative-ai');
const SkillProgress = require('../models/SkillProgress');
const pdfParse = require('pdf-parse');

const getAI = () => {
  const genAI = new GoogleGenerativeAI(process.env.AI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
};

exports.analyzeResume = async (req, res, next) => {
  try {
    let resumeText = '';
    
    if (req.file) {
      if (req.file.mimetype !== 'application/pdf') {
        return res.status(400).json({ success: false, message: 'Please upload a valid PDF file.' });
      }
      const data = await pdfParse(req.file.buffer);
      resumeText = data.text;
    } else if (req.body.resumeText) {
      resumeText = req.body.resumeText;
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({ success: false, message: 'Please provide resume text or upload a PDF (minimum 20 characters).' });
    }

    const prompt = `You are a professional career coach and skill analyst. Analyze the following resume and provide a structured JSON response.

Resume Text:
"""
${resumeText}
"""

Return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "extractedSkills": ["skill1", "skill2", ...],
  "skillLevel": "Beginner" | "Intermediate" | "Advanced" | "Expert",
  "progressStage": "Learning Foundations" | "Building Skills" | "Gaining Experience" | "Job Ready" | "Expert Level",
  "strengths": ["strength1", "strength2", ...],
  "weaknesses": ["weakness1", "weakness2", ...],
  "recommendations": ["recommendation1", "recommendation2", ...],
  "suggestedRoles": ["role1", "role2", ...],
  "overallScore": 0-100,
  "summary": "A 2-3 sentence overall assessment"
}`;

    let responseText = '';
    try {
      const model = getAI();
      const result = await model.generateContent(prompt);
      responseText = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    } catch (apiErr) {
      console.warn('Gemini API Quota/Network Error (fallback triggered):', apiErr.message);
    }
    
    let analysis;
    try {
      if (!responseText) throw new Error('Empty response');
      analysis = JSON.parse(responseText);
    } catch {
      analysis = {
        extractedSkills: ['JavaScript', 'React', 'Problem Solving', 'Communication'],
        skillLevel: 'Intermediate',
        progressStage: 'Building Skills',
        strengths: ['Fast learner', 'Good grasp of frontend concepts'],
        weaknesses: ['Advanced System Design', 'Backend Architecture'],
        recommendations: ['Build more full-stack projects', 'Practice data structures and algorithms'],
        suggestedRoles: ['Frontend Developer', 'Software Engineer'],
        overallScore: 75,
        summary: 'Your resume shows a solid foundation. While the AI quota is currently exceeded, we recommend focusing on advanced backend concepts to become a well-rounded engineer.'
      };
    }

    // Save to progress if authenticated
    if (req.user) {
      await SkillProgress.findOneAndUpdate(
        { user: req.user._id },
        {
          $set: {
            'resumeAnalysis.lastAnalyzedAt': new Date(),
            'resumeAnalysis.extractedSkills': analysis.extractedSkills || [],
            'resumeAnalysis.recommendations': analysis.recommendations || [],
            'resumeAnalysis.progressStage': analysis.progressStage || 'Beginner'
          }
        },
        { upsert: true }
      );
    }

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('AI Resume Analysis Error:', error.message);
    next(error);
  }
};

exports.analyzeRejection = async (req, res, next) => {
  try {
    const { rejectionDetails, jobTitle, companyName } = req.body;
    if (!rejectionDetails || rejectionDetails.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please describe what happened in the rejection.' });
    }

    const prompt = `You are a career coach specializing in job interview analysis and rejection recovery. A job seeker was rejected from a position and needs your help understanding why and how to improve.

Job Details:
- Company: ${companyName || 'Not specified'}
- Position: ${jobTitle || 'Not specified'}

What the candidate described about their rejection:
"""
${rejectionDetails}
"""

Analyze the situation and return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "rootCauses": [
    { "cause": "Description of the root cause", "severity": "High" | "Medium" | "Low" }
  ],
  "skillGaps": ["skill1", "skill2"],
  "behavioralIssues": ["issue1", "issue2"],
  "improvementPlan": [
    { "step": 1, "action": "What to do", "timeline": "1-2 weeks", "resources": ["resource1"] }
  ],
  "motivationalMessage": "An encouraging message to keep the candidate going",
  "readinessScore": 0-100,
  "nextSteps": ["step1", "step2", "step3"]
}`;

    let responseText = '';
    try {
      const model = getAI();
      const result = await model.generateContent(prompt);
      responseText = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    } catch (apiErr) {
      console.warn('Gemini API Quota/Network Error (fallback triggered):', apiErr.message);
    }
    
    let analysis;
    try {
      if (!responseText) throw new Error('Empty response');
      analysis = JSON.parse(responseText);
    } catch {
      analysis = {
        rootCauses: [{ cause: 'Lack of practical experience in required tech stack', severity: 'Medium' }],
        skillGaps: ['System Design', 'Cloud Deployment'],
        behavioralIssues: ['Nervousness during technical rounds'],
        improvementPlan: [
          { step: 1, action: "Review fundamental concepts", timeline: "1 week", resources: ["FreeCodeCamp", "MDN Docs"] },
          { step: 2, action: "Do mock interviews", timeline: "2 weeks", resources: ["Pramp", "Interviewing.io"] }
        ],
        motivationalMessage: 'AI quota exceeded, but keep pushing forward! Every rejection is a learning opportunity and brings you one step closer to your dream job.',
        readinessScore: 65,
        nextSteps: ['Apply to 5 more companies this week', 'Practice explaining your projects out loud']
      };
    }

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('AI Rejection Analysis Error:', error.message);
    next(error);
  }
};

exports.interviewFeedback = async (req, res, next) => {
  try {
    const { text = '' } = req.body;
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide interview details (minimum 10 characters).' });
    }

    const prompt = `You are an expert interview coach. Analyze the following interview experience and provide structured feedback.

Interview Experience:
"""
${text}
"""

Return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "analysisScore": 0-100,
  "mistakes": ["mistake1", "mistake2"],
  "strengths": ["strength1", "strength2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "overallFeedback": "A 2-3 sentence overall assessment",
  "practiceAreas": ["area1", "area2"]
}`;

    let responseText = '';
    try {
      const model = getAI();
      const result = await model.generateContent(prompt);
      responseText = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    } catch (apiErr) {
      console.warn('Gemini API Quota/Network Error (fallback triggered):', apiErr.message);
    }
    
    let analysis;
    try {
      if (!responseText) throw new Error('Empty response');
      analysis = JSON.parse(responseText);
    } catch {
      // Fallback to keyword-based analysis
      const lower = text.toLowerCase();
      const mistakeKeywords = {
        'nervous': 'Showing nervousness during interview',
        'forgot': 'Forgetting key points during the answer',
        'blank': 'Going blank when asked a question',
        'fumbled': 'Fumbling during technical questions',
        'late': 'Arriving late to the interview'
      };

      const mistakes = [];
      Object.entries(mistakeKeywords).forEach(([keyword, mistake]) => {
        if (lower.includes(keyword)) mistakes.push(mistake);
      });

      analysis = {
        analysisScore: mistakes.length === 0 ? 80 : Math.max(40, 85 - mistakes.length * 10),
        mistakes: mistakes.length ? mistakes : ['Minor hesitations during complex questions'],
        strengths: ['Honesty about your capabilities', 'Good foundational knowledge'],
        suggestions: ['Practice mock interviews regularly', 'Use the STAR method for behavioral questions'],
        overallFeedback: mistakes.length === 0
          ? '(AI Quota Exceeded fallback) Your interview experience sounds positive! Keep practicing to maintain confidence.'
          : `(AI Quota Exceeded fallback) We identified ${mistakes.length} area(s) to improve based on keywords in your text.`,
        practiceAreas: ['Communication', 'System Design Basics']
      };
    }

    res.json({ success: true, analysis });
  } catch (error) {
    console.error('AI Interview Feedback Error:', error.message);
    next(error);
  }
};
