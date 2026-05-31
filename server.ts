import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to prevent crashes if key is absent
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

// 1. API: Discovery Career Path Chat
app.post("/api/gemini/discovery", async (req, res) => {
  const { history, lastAnswer, username } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Elegant fallback simulation
    const answersCount = (history || []).length;
    const completedPercent = Math.min(20 + answersCount * 25, 100);
    const mockFeedbacks = [
      {
        message: `Fascinating, ${username || "Maya"}! A graduate with that focus possesses highly transferable logical thinking. What specific roles interest you theoretical or hands-on implementation?`,
        completion: 45,
        suggestedAnswers: ["Frontend Engineer", "Full Stack Developer", "UX/UI Designer"],
        stageUnlocked: false
      },
      {
        message: "Excellent choosing. Engineering roles are in demand. Let's dig deeper: What skills do you currently feel most confident in? (e.g. JavaScript, problem solving, teamwork)",
        completion: 75,
        suggestedAnswers: ["HTML & CSS, Javascript", "UI Styling", "Algorithms & Structures"],
        stageUnlocked: false
      },
      {
        message: "Splendid profile! We have compiled your foundation. Your Career Profile Completion is at 100%. Click below to unlock the CV Review Chamber and get your current resume analyzed by the pilot engine!",
        completion: 100,
        suggestedAnswers: ["Proceed to CV Review Chamber →"],
        stageUnlocked: true
      }
    ];

    const idx = Math.min(Math.floor((answersCount / 2)), mockFeedbacks.length - 1);
    return res.json(mockFeedbacks[idx]);
  }

  try {
    const systemPrompt = `You are CareerPilot, a direct, motivating, and world-class AI Career Mentor.
The user is filling out their discovery info to match careers.
Conduct a dynamic conversation but keep it flowing and compact.
Each turn, ask EXACTLY ONE question to build their profile details.
The conversation focuses on:
- What degree did you complete or study?
- What roles interest you/what is your target?
- What skills do you feel most confident in?

Your output must be JSON that matches this exact schema:
{
  "message": "AI mentor message text with personal touch and encouraging feedback",
  "completion": 10 to 100 (completion % of career profile based on clarity of facts),
  "suggestedAnswers": ["option A", "option B", "option C"] (suggested quick text answers),
  "stageUnlocked": true or false (true if you have answers for degree, roles, and confident skills)
}`;

    const promptText = `User History of answers:\n${JSON.stringify(history)}\nLast User Answer: "${lastAnswer}"\nUser name: "${username || "Maya"}". Determine profile progress, write friendly response, suggest three quick options, and decide if unlocked.`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["message", "completion", "suggestedAnswers", "stageUnlocked"],
          properties: {
            message: { type: Type.STRING },
            completion: { type: Type.INTEGER },
            suggestedAnswers: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            stageUnlocked: { type: Type.BOOLEAN }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Discovery Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// 2. API: CV Review Chamber
app.post("/api/gemini/cv-review", async (req, res) => {
  const { cvContent, targetRole } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Beautiful mock fallback
    return res.json({
      score: 84,
      strengths: [
        "Consistent reverse-chronological development format",
        "Target language matches industry terms for " + (targetRole || "Software Engineering"),
        "Good alignment of academic achievements"
      ],
      weaknesses: [
        "Achievements lack clear numeric metrics (did it save time? increase sales?)",
        "Summary paragraph at the top is overly generic and passive",
        "Under-optimized section sizing, putting skills at the absolute bottom"
      ],
      missingSections: [
        "Professional Certifications & Badges",
        "Open-source projects or active portfolios URLs",
        "Key performance indicators (KPIs)"
      ],
      opportunities: [
        "Add action verbs like 'Engineered', 'Overhauled', 'Automated' to start descriptions",
        "Add exact statistics (e.g. 'boosted performance by 25%')",
        "Use CareerPilot CV Enhancement Studio to rephrase current bullet points"
      ]
    });
  }

  try {
    const systemPrompt = `You are the pilot evaluator of CareerPilot AI CV Chamber. Analyze the submitted resume text.
Provide a hyper-critical, valuable score out of 100, and lists of Strengths, Weaknesses, Missing Sections, and Opportunities.
Output must be valid JSON:
{
  "score": integer (e.g., 68),
  "strengths": ["string"],
  "weaknesses": ["string"],
  "missingSections": ["string"],
  "opportunities": ["string"]
}`;

    const promptText = `CV Text:\n"""\n${cvContent}\n"""\nTarget Role: "${targetRole || "General Professional"}"`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["score", "strengths", "weaknesses", "missingSections", "opportunities"],
          properties: {
            score: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            missingSections: { type: Type.ARRAY, items: { type: Type.STRING } },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini CV Review Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// 3. API: CV Enhancement Studio (Optimize bullets)
app.post("/api/gemini/cv-optimize", async (req, res) => {
  const { originalText, targetRole } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Beautiful mock fallback
    return res.json({
      original: originalText || "Responsible for managing standard database queries.",
      optimized: "Architected SQL indexing and optimized core queries, reducing data latency by 42% and increasing application response rates for over 10K active users.",
      scoreMultiplier: "+18 Points"
    });
  }

  try {
    const systemPrompt = `You are a world-class CV optimizer. Convert a passive, weak CV bullet point into a strong, metrics-driven professional bullet point. Use action verbs and include a logical quantitative statistic (e.g. +25% efficiency).
Output must be valid JSON:
{
  "original": "string",
  "optimized": "string with quantitative achievements",
  "scoreMultiplier": "+18 Points"
}`;

    const promptText = `Original Description: "${originalText}"\nTarget Role: "${targetRole || "General"}"`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["original", "optimized", "scoreMultiplier"],
          properties: {
            original: { type: Type.STRING },
            optimized: { type: Type.STRING },
            scoreMultiplier: { type: Type.STRING }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini CV Optimize Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// 4. API: Skills Gap Analysis (Generates Radar and roadmap)
app.post("/api/gemini/skills-gap", async (req, res) => {
  const { cvText, targetRole, confidenceSkills } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Gorgeous Mock radar output
    return res.json({
      overallMatch: 72,
      radarData: [
        { subject: "Coding & Syntax", current: 8, required: 9 },
        { subject: "System Design", current: 4, required: 8 },
        { subject: "CI/CD & Clouds", current: 3, required: 7 },
        { subject: "Testing & QA", current: 5, required: 8 },
        { subject: "Agile & Product", current: 7, required: 7 },
        { subject: "Database Tuning", current: 6, required: 8 }
      ],
      missingSkills: ["System Architectures", "Docker & Kubernetes", "Automated Testing"],
      recommendations: [
        { skill: "System Architectures", action: "Complete free courses on load balancing, caching tables, and design-document structures.", timeframe: "2 weeks" },
        { skill: "Docker & Kubernetes", action: "Containerize your core projects. Publish containers on DockerHub. Streamline simple compose workflows.", timeframe: "1 week" },
        { skill: "Automated Testing", action: "Integrate Jest, Cypress, or Playwright tests under existing portfolios to secure code coverage above 80%.", timeframe: "1 week" }
      ]
    });
  }

  try {
    const systemPrompt = `You are the master skill architect of CareerPilot. Analyze the user's CV information, confidence skills, and target career.
Generate realistic radar data comparison (5-6 categories, marks 1-10) mapping current skills to required proficiency.
List the missing skills, and detailed learning recommendations.
Output must be valid JSON:
{
  "overallMatch": integer (e.g. 72),
  "radarData": [
    { "subject": "string", "current": integer 1-10, "required": integer 1-10 }
  ],
  "missingSkills": ["string"],
  "recommendations": [
    { "skill": "string", "action": "string", "timeframe": "string" }
  ]
}`;

    const promptText = `CV Resume:\n"${cvText || "Completed engineering major. Experienced in build processes."}"\nTarget Role: "${targetRole || "Software Developer"}"\nUser Confidence Skills: "${JSON.stringify(confidenceSkills || [])}"`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["overallMatch", "radarData", "missingSkills", "recommendations"],
          properties: {
            overallMatch: { type: Type.INTEGER },
            radarData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["subject", "current", "required"],
                properties: {
                  subject: { type: Type.STRING },
                  current: { type: Type.INTEGER },
                  required: { type: Type.INTEGER }
                }
              }
            },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ["skill", "action", "timeframe"],
                properties: {
                  skill: { type: Type.STRING },
                  action: { type: Type.STRING },
                  timeframe: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Skills Gap Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// 5. API: Interview Question Node
app.post("/api/gemini/interview-question", async (req, res) => {
  const { targetRole, history, questionIndex } = req.body;
  const client = getGeminiClient();

  if (!client) {
    // Elegant fallbacks for interview question cycle
    const mockQuestions = [
      "Tell me about yourself. What sparked your focus on " + (targetRole || "Software Engineering") + " and why are you pursuing this?",
      "Can you describe a challenging technical bottleneck you faced in a project, how you resolved it, and what the precise outcome was?",
      "In a fast-paced setting, conflicts often happen between developers and product targets. How do you handle alignment and push-backs?",
      "Excellent. Do you have any specific questions about our corporate culture, work methodologies, or technical plans?"
    ];
    const q = mockQuestions[Math.min(questionIndex, mockQuestions.length - 1)];
    return res.json({ question: q });
  }

  try {
    const systemPrompt = `You are the Virtual HR Director inside CareerPilot Arena.
The candidate is interviewing for the target role.
Generates an adaptive, highly professional interview question (exactly one question) based on the candidate's last answer and target role. Speak directly, confidently, but welcomingly.
Output must be valid JSON:
{
  "question": "string"
}`;

    const promptText = `Target Role: "${targetRole || "Full Stack Developer"}"\nInterview progress: question index ${questionIndex}\nHistory: ${JSON.stringify(history)}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["question"],
          properties: {
            question: { type: Type.STRING }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Interview Question Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// 6. API: Interview Transcript Evaluation
app.post("/api/gemini/interview-evaluate", async (req, res) => {
  const { targetRole, interviewHistory, username } = req.body;
  const client = getGeminiClient();

  if (!client) {
    return res.json({
      overallPerformance: 88,
      scores: {
        confidence: 90,
        communication: 86,
        professionalism: 92,
        technical: 85
      },
      feedback: `Tremendous work, ${username || "Maya"}! You spoke with clarity, using structure analogous to the STAR method. Your technical elaboration on database normalization is a standout. To hit critical elite scores, increase specific volume metrics in past projects.`
    });
  }

  try {
    const systemPrompt = `You are the pilot analyst of CareerPilot AI. Grade the candidate's transcripts for target role.
Deliver an overall percentage (0-100) and specific grading elements: Confidence, Communication, Professionalism, and Technical. Provide thorough constructive final feedback.
Output must be valid JSON:
{
  "overallPerformance": integer (e.g. 88),
  "scores": {
    "confidence": integer 1-100,
    "communication": integer 1-100,
    "professionalism": integer 1-100,
    "technical": integer 1-100
  },
  "feedback": "string feedback text"
}`;

    const promptText = `Candidate: "${username || "Maya"}"\nTarget Role: "${targetRole || "Software Engineer"}"\nTranscript:\n${JSON.stringify(interviewHistory)}`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["overallPerformance", "scores", "feedback"],
          properties: {
            overallPerformance: { type: Type.INTEGER },
            scores: {
              type: Type.OBJECT,
              required: ["confidence", "communication", "professionalism", "technical"],
              properties: {
                confidence: { type: Type.INTEGER },
                communication: { type: Type.INTEGER },
                professionalism: { type: Type.INTEGER },
                technical: { type: Type.INTEGER }
              }
            },
            feedback: { type: Type.STRING }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (error: any) {
    console.error("Gemini Interview Grading Error:", error);
    return res.status(500).json({ error: error.message });
  }
});

// Redirect requests for interview-arena.html and skills-gap-analysis.html to the SPA hash routes
app.get("/interview-arena.html", (req, res) => {
  res.redirect("/#/interview_arena");
});

app.get("/skills-gap-analysis.html", (req, res) => {
  res.redirect("/#/skills_gap");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date() });
});

// Vite middleware setup
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

setupVite();
