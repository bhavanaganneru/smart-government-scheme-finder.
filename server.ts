import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { runStaticSchemeMatching, MASTER_SCHEMES } from "./src/schemesData.ts";
import { CitizenProfile, MatchResult } from "./src/types.ts";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini Client successfully initialized with API key.");
  } catch (error) {
    console.error("Failed to initialize Gemini Client:", error);
  }
} else {
  console.log("GEMINI_API_KEY is not defined. Falling back to local offline rules processor.");
}

// Helper to wrap a promise in a timeout to prevent slow gateway timeouts
function withTimeout<T>(promise: Promise<T>, timeoutMs = 20000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`API call timed out after ${timeoutMs}ms`)), timeoutMs);
    })
  ]);
}

// Generate fallback Markdown report locally if Gemini is unavailable
function generateLocalFallbackReport(profile: CitizenProfile, matches: MatchResult[]): string {
  const eligibleMatches = matches.filter(m => m.status === "Eligible");

  if (eligibleMatches.length === 0) {
    return "No eligible schemes found for this profile.";
  }

  let markdown = "";
  for (const match of eligibleMatches) {
    markdown += `## ${match.schemeName}\n`;
    markdown += `* **Core Benefit:** ${match.benefit}\n`;
    markdown += `* **Required Documents:**\n`;
    match.requiredDocuments.forEach(doc => {
      markdown += `  * ${doc}\n`;
    });
    markdown += `---\n\n`;
  }

  return markdown.trim();
}

// API endpoint for scheme matching
app.post("/api/match-schemes", async (req, res) => {
  try {
    const profile: CitizenProfile = req.body;
    
    // 1. Run local rules to find exact static matches
    const results = runStaticSchemeMatching(profile);

    // 2. Generate customized AI evaluation or fallback
    let markdownReport = "";
    if (ai) {
      const prompt = `
You are an expert, highly precise eligibility engine for the Government of Andhra Pradesh State Welfare Schemes.

CRITICAL PROCESSING RULES:
1. Conduct an exhaustive search specifically across Andhra Pradesh state-level schemes (e.g., Jagananna Vidya Deevena, Jagananna Vasathi Deevena, YSR Cheyutha, YSR Kapu Nestham, AP ePASS Post-Matric, AP Disability Pensions).
2. Evaluate the profile using strict state thresholds (e.g., checking if family income is strictly below 2.0 Lakhs or 2.5 Lakhs INR based on the specific department rules).
3. Output a complete list of ALL matching AP state schemes where the user satisfies 100% of the criteria. Do not limit the output.
4. DO NOT include introductory remarks, greetings, or conclusions. Start directly with the markdown headers (e.g. ## [Scheme Name]).
5. If zero schemes match the profile within Andhra Pradesh, output exactly: "No eligible schemes found for this profile."
6. Output must strictly follow the format below, ending with '---' for each scheme:

### OUTPUT TEMPLATE (STRICT) ###
## [Scheme Name]
* **Core Benefit:** [Only the direct benefit description]
* **Required Documents:**
  * [Bullet list item of mandatory application documents]
---

### CITIZEN DEMOGRAPHIC PROFILE ###
- Age: ${profile.age} years
- Gender: ${profile.gender || 'Female'}
- Occupation: ${profile.occupation}
- Annual Family Income: ${profile.annualIncome} INR
- Land Ownership: ${profile.landOwnership} hectares (${profile.landOwnership > 0 ? 'Farmer owns land' : 'No farm land'})
- State of Residence: ${profile.state || 'Andhra Pradesh'}
- Background: ${profile.background}
- Construction Worker Status: ${profile.isConstructionWorker ? 'Yes' : 'No'} (Years registered: ${profile.registrationYears})
- Owns Pucca House: ${profile.ownsPuccaHouse ? 'Yes' : 'No'}
- Has Viable Business Idea: ${profile.hasBusinessIdea ? 'Yes' : 'No'}

### AVAILABLE SCHEMES DATABASE ###
${JSON.stringify(MASTER_SCHEMES, null, 2)}
`;

      try {
        // Enforce a strict 20000ms timeout on API call to prevent Nginx/gateway stalling
        const response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              temperature: 0.1, // low temperature for precise factual matches
            }
          }),
          20000
        );
        markdownReport = response.text || generateLocalFallbackReport(profile, results);
      } catch (err) {
        console.error("Gemini invocation error, fallback to static", err);
        markdownReport = generateLocalFallbackReport(profile, results);
      }
    } else {
      markdownReport = generateLocalFallbackReport(profile, results);
    }

    res.json({
      profileAnalyzed: profile,
      matchResults: results,
      markdownReport: markdownReport ? markdownReport.trim() : "No eligible schemes found for this profile.",
    });
  } catch (err: any) {
    console.error("Endpoint match error:", err);
    res.status(500).json({ error: err?.message || "Internal server error" });
  }
});

// Assistant Chat endpoint for onboarding conversation
app.post("/api/onboard-chat", async (req, res) => {
  try {
    const { message, history, currentProfile } = req.body;
    
    // Default response structure
    let responseData = {
      message: "",
      extractedProfile: {
        age: currentProfile.age || null,
        gender: currentProfile.gender || null,
        occupation: currentProfile.occupation || null,
        annualIncome: currentProfile.annualIncome || null,
        state: currentProfile.state || null
      }
    };

    if (ai) {
      const chatSystemInstruction = `
You are the warm, empathetic, and professional onboarding assistant for the Government of Andhra Pradesh State Welfare Schemes Finder.
Your goal is to find out the user's Age, Gender, Occupation, Income, and State of Residence through casual conversation to help find their eligible schemes.

RULES:
1. Be warm, empathetic, and professional.
2. If the user misses any of the 5 key details (Age, Gender, Occupation, Income, State), politely ask them for the missing details.
3. Do not assume or guess missing details.
4. Once you have all 5 data points (Age, Gender, Occupation, Income, State of Residence), summarize them in a clean list and say EXACTLY: "Processing your profile now..." This exact phrase is trigger text for the client.
5. You MUST respond ONLY with a raw JSON object matching this structure (no markdown fences, no conversational text outside the JSON):
{
  "message": "Write your warm conversational message to the user here. If asking for missing details, be sweet and respectful. If all 5 details are present, summarize them in a clean list and say 'Processing your profile now...'",
  "extractedProfile": {
    "age": <number or current value>,
    "gender": "<extracted gender: 'Female' | 'Male' | 'Other' or current value>",
    "occupation": "<extracted occupation string or current value>",
    "annualIncome": <number or current value>,
    "state": "<extracted state string or current value>"
  }
}
Keep non-provided values as null or their current values of: Age=${currentProfile.age}, Gender="${currentProfile.gender}", Occupation="${currentProfile.occupation}", Income=${currentProfile.annualIncome}, State="${currentProfile.state}".
Only outputs valid, parseable JSON.
`;

      try {
        const fullPrompt = `
System Instruction: ${chatSystemInstruction}

Recent Chat logs:
${JSON.stringify(history, null, 2)}

User's new message: "${message}"

Respond strictly in raw JSON formats.
`;

        // Enforce a strict 20000ms timeout on the chat prompt to prevent gatekeeper stalling
        const response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: fullPrompt,
            config: {
              temperature: 0.2,
            }
          }),
          20000
        );

        let text = response.text || "";
        
        // Clean markdown backticks if any
        text = text.replace(/```json/g, "").replace(/```/g, "").trim();
        
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed.message === "string") {
          responseData = parsed;
        }
      } catch (err) {
        console.error("Gemini chatbot error, using local fallback parser", err);
        responseData = runLocalChatProcessor(message, currentProfile);
      }
    } else {
      responseData = runLocalChatProcessor(message, currentProfile);
    }

    res.json(responseData);
  } catch (err: any) {
    console.error("Chat onboard API error:", err);
    res.status(500).json({ error: "Could not execute chat analyzer" });
  }
});

// Intelligent Local chat fallback processor for onboarding
function runLocalChatProcessor(latestMsg: string, currentProfile: CitizenProfile) {
  const norm = latestMsg.toLowerCase();
  
  let age = currentProfile.age || null;
  let gender = currentProfile.gender || null;
  let occupation = currentProfile.occupation || null;
  let annualIncome = currentProfile.annualIncome || null;
  let state = currentProfile.state || null;

  // Extract Age (e.g. "25 years old", "age 34", "i am 28")
  const ageMatch = norm.match(/\b(\d{1,2})\s*(years?|yo|years old|age)\b/) || norm.match(/(?:i am|is|age of|of)\s*(\d{1,2})\b/);
  if (ageMatch) {
    const val = parseInt(ageMatch[1]);
    if (val > 0 && val < 110) age = val;
  }

  // Extract Gender
  if (/\b(female|woman|lady|girl)\b/.test(norm)) {
    gender = "Female";
  } else if (/\b(male|man|gentleman|boy)\b/.test(norm)) {
    gender = "Male";
  } else if (/\b(other|transgender|non-binary)\b/.test(norm)) {
    gender = "Other";
  }

  // Extract Income (e.g. "120000 INR", "income is 300000", "400000")
  const incomeMatch = norm.match(/\b(\d{5,7})\b/) || norm.match(/income\s*(?:is|of)?\s*₹?\s*(\d{5,7})/);
  if (incomeMatch) {
    annualIncome = parseInt(incomeMatch[1]);
  } else {
    // Check for Lakhs (e.g. "4 lakhs", "2.5 lakhs")
    const lakhMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:lakhs?|l|L)\b/);
    if (lakhMatch) {
      annualIncome = Math.round(parseFloat(lakhMatch[1]) * 100000);
    }
  }

  // Extract State
  const states = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", 
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", 
    "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
    "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
    "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ];
  for (const st of states) {
    if (norm.includes(st.toLowerCase())) {
      state = st;
      break;
    }
  }

  // Extract Occupation
  const occupations = [
    { keywords: ["student", "college", "school", "study"], label: "College Student" },
    { keywords: ["farmer", "farm", "agriculture", "landholder"], label: "Farmer" },
    { keywords: ["labor", "laborer", "construction", "civil"], label: "Construction Worker" },
    { keywords: ["business", "self-employed", "entrepreneur", "shop"], label: "Self-Employed" },
    { keywords: ["unemployed", "jobless"], label: "Unemployed" },
    { keywords: ["retired", "pensioner"], label: "Retired" }
  ];
  for (const occ of occupations) {
    if (occ.keywords.some(kw => norm.includes(kw))) {
      occupation = occ.label;
      break;
    }
  }

  // Draft Response text
  let responseText = "";
  const missing: string[] = [];
  if (!age) missing.push("Age");
  if (!gender) missing.push("Gender (Male/Female/Other)");
  if (!occupation) missing.push("Occupation (e.g. Student, Farmer, Construction Labor, Self-Employed)");
  if (!annualIncome) missing.push("Annual Household Income");
  if (!state) missing.push("State of Residence (e.g. Telangana, Andhra Pradesh, Maharashtra, Delhi, Madhya Pradesh)");

  if (missing.length === 0) {
    responseText = `Thank you so much! It's wonderful getting to know you. I have compiled your profile inputs:
- **Age**: ${age} years
- **Gender**: ${gender}
- **Occupation**: ${occupation}
- **Annual Income**: ₹${annualIncome?.toLocaleString()} INR
- **State**: ${state}

Processing your profile now...`;
  } else {
    responseText = `Hello! I am your warm, civic onboarding assistant. I want to assist you in verifying your eligibility for Government of Andhra Pradesh State Welfare Schemes. 

${latestMsg ? "Thank you for the information! " : ""}To run the eligibility matrix, I need to know your details. Currently, I am still missing:
${missing.map(m => `• ${m}`).join("\n")}

Could you kindly share these remaining details so we can process your claim?`;
  }

  return {
    message: responseText,
    extractedProfile: { age, gender, occupation, annualIncome, state }
  };
}

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
    console.log(`Smart Government Scheme Finder server booting on http://localhost:${PORT}`);
  });
}

startServer();
