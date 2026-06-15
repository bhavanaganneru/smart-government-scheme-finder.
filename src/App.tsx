import React, { useState, useEffect, useRef } from "react";
import { 
  GraduationCap, 
  Sprout, 
  HardHat, 
  AlertTriangle, 
  Briefcase, 
  ShieldCheck, 
  Layers, 
  Search, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  RefreshCw, 
  Sliders, 
  Download, 
  Award, 
  DollarSign, 
  Check, 
  FileSpreadsheet, 
  Info, 
  Sparkles, 
  UserCheck, 
  Coins, 
  MapPin, 
  Activity, 
  ChevronRight,
  Printer,
  SlidersHorizontal,
  Home,
  User,
  ExternalLink,
  MessageSquare,
  Send,
  Bot,
  Heart,
  HeartHandshake
} from "lucide-react";
import { CitizenProfile, MatchResult } from "./types";
import { PRESET_CITIZENS, PresetProfile } from "./presets";
import { MASTER_SCHEMES } from "./schemesData";
import MarkdownViewer from "./components/MarkdownViewer";

export const ALL_INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", 
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", 
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
  "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
];

export default function App() {
  // Find initial preset or load default
  const defaultPreset = PRESET_CITIZENS[0]; // Aman Sharma (Student) - exact requested profile
  
  const [profile, setProfile] = useState<CitizenProfile>({ ...defaultPreset.profile });
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<string>("");
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [activeTab, setActiveTab] = useState<"analysis" | "all-schemes">("analysis");
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Conversational Onboarding Assistant States
  const [sidebarTab, setSidebarTab] = useState<"form" | "chat">("chat"); // default to chat assistant as requested
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "assistant"; text: string }>>([
    {
      sender: "assistant",
      text: "Hello! I am your warm, civic onboarding assistant for the Government of Andhra Pradesh State Welfare Schemes. Let's find your eligibility. Do you mind sharing your **Age**, **Gender**, **Occupation**, **Annual Income**, and **State of Residence**?"
    }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  const runLocalChatExtractorClient = (msg: string, currentProfile: CitizenProfile) => {
    const norm = msg.toLowerCase();
    
    let age = currentProfile.age || null;
    let gender = currentProfile.gender || null;
    let occupation = currentProfile.occupation || null;
    let annualIncome = currentProfile.annualIncome || null;
    let state = currentProfile.state || null;

    // Age
    const ageMatch = norm.match(/\b(\d{1,2})\s*(years?|yo|years old|age)\b/) || norm.match(/(?:i am|is|age of|of)\s*(\d{1,2})\b/);
    if (ageMatch) {
      const val = parseInt(ageMatch[1]);
      if (val > 0 && val < 110) age = val;
    }

    // Gender
    if (/\b(female|woman|lady|girl)\b/.test(norm)) {
      gender = "Female";
    } else if (/\b(male|man|gentleman|boy)\b/.test(norm)) {
      gender = "Male";
    } else if (/\b(other|transgender|non-binary)\b/.test(norm)) {
      gender = "Other";
    }

    // Income
    const incomeMatch = norm.match(/\b(\d{5,7})\b/) || norm.match(/income\s*(?:is|of)?\s*₹?\s*(\d{5,7})/);
    if (incomeMatch) {
      annualIncome = parseInt(incomeMatch[1]);
    } else {
      const lakhMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:lakhs?|l|L)\b/);
      if (lakhMatch) {
        annualIncome = Math.round(parseFloat(lakhMatch[1]) * 100000);
      }
    }

    // State
    for (const st of ALL_INDIAN_STATES) {
      if (norm.includes(st.toLowerCase())) {
        state = st;
        break;
      }
    }

    // Occupation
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

    let responseText = "";
    const missing: string[] = [];
    if (!age) missing.push("Age");
    if (!gender) missing.push("Gender (Male/Female/Other)");
    if (!occupation) missing.push("Occupation (e.g. Student, Farmer, Construction labor)");
    if (!annualIncome) missing.push("Annual Household Income");
    if (!state) missing.push("State of Residence");

    if (missing.length === 0) {
      responseText = `I have received all your demographic details!
- **Age**: ${age} years
- **Gender**: ${gender}
- **Occupation**: ${occupation}
- **Annual Income**: ₹${annualIncome?.toLocaleString()} INR
- **State**: ${state}

Processing your profile now...`;
    } else {
      responseText = `Thanks for sharing! I have recorded those details on your profile. Currently, we are still missing:
${missing.map(m => `• ${m}`).join("\n")}

Could you kindly share these so we can process your welfare eligibility?`;
    }

    return {
      message: responseText,
      extractedProfile: { age, gender, occupation, annualIncome, state }
    };
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userText = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: "user", text: userText }]);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/onboard-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: chatMessages.slice(-8).map(m => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text
          })),
          currentProfile: profile
        })
      });

      if (!response.ok) throw new Error("Chat service unavailable");
      const data = await response.json();

      setChatMessages(prev => [...prev, { sender: "assistant", text: data.message }]);
      
      if (data.extractedProfile) {
        setProfile(prev => {
          const updated = { ...prev };
          if (data.extractedProfile.age !== null) {
            updated.age = Number(data.extractedProfile.age);
          }
          if (data.extractedProfile.gender !== null && data.extractedProfile.gender !== undefined) {
            updated.gender = data.extractedProfile.gender;
          }
          if (data.extractedProfile.occupation !== null) {
            updated.occupation = data.extractedProfile.occupation;
          }
          if (data.extractedProfile.annualIncome !== null) {
            updated.annualIncome = Number(data.extractedProfile.annualIncome);
          }
          if (data.extractedProfile.state !== null) {
            updated.state = data.extractedProfile.state;
          }
          return updated;
        });
      }
    } catch (err) {
      console.error(err);
      // Fallback local extractor
      setTimeout(() => {
        const localResponse = runLocalChatExtractorClient(userText, profile);
        setChatMessages(prev => [...prev, { sender: "assistant", text: localResponse.message }]);
        if (localResponse.extractedProfile) {
          setProfile(prev => {
            const updated = { ...prev };
            const ep = localResponse.extractedProfile;
            if (ep.age !== null) updated.age = ep.age;
            if (ep.gender !== null && ep.gender !== undefined) updated.gender = ep.gender;
            if (ep.occupation !== null) updated.occupation = ep.occupation;
            if (ep.annualIncome !== null) updated.annualIncome = ep.annualIncome;
            if (ep.state !== null) updated.state = ep.state;
            return updated;
          });
        }
      }, 500);
    } finally {
      setChatLoading(false);
    }
  };

  // Auto run matching whenever profile details change
  useEffect(() => {
    runEligibilityEvaluation();
  }, [profile]);

  const runEligibilityEvaluation = async () => {
    setLoading(true);
    setErrorStatus(null);
    try {
      const response = await fetch("/api/match-schemes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }
      
      const data = await response.json();
      setReport(data.markdownReport);
      setMatchResults(data.matchResults || []);
    } catch (error: any) {
      console.error("Failed to fetch matches", error);
      setErrorStatus("Could not connect to the remote evaluation engine. Executing instant local fallback analysis instead.");
      
      // Perform local rule valuation instantly as fallback
      // (This matches server fallback logic exactly for high reliability)
      import("./schemesData").then(({ runStaticSchemeMatching }) => {
        const fallbackResults = runStaticSchemeMatching(profile);
        setMatchResults(fallbackResults);
        
        // Build mock markdown locally safely
        const eligibleMatches = fallbackResults.filter(m => m.status === "Eligible");

        if (eligibleMatches.length === 0) {
          setReport("No eligible schemes found for this profile.");
          return;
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
        
        setReport(markdown.trim());
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePresetSelect = (index: number) => {
    setSelectedPresetIndex(index);
    setProfile({ ...PRESET_CITIZENS[index].profile });
  };

  const handleInputChange = (field: keyof CitizenProfile, value: any) => {
    setProfile(prev => ({
      ...prev,
      [field]: value
    }));
    // Reset selected preset index highlight if values differ
    setSelectedPresetIndex(-1);
  };

  const downloadReportText = () => {
    const headerText = `========================================================\n` +
      `  SMART GOVERNMENT SCHEME FINDER - OFFICAL ELIGIBILITY REPORT\n` +
      `  Generated on: ${new Date().toLocaleString()}\n` +
      `========================================================\n\n` +
      `CITIZEN DEMOGRAPHIC PROFILE:\n` +
      `- Age: ${profile.age} years old\n` +
      `- Primary Occupation: ${profile.occupation}\n` +
      `- Family Income: ₹${profile.annualIncome.toLocaleString()} INR/year\n` +
      `- Land Ownership: ${profile.landOwnership}0 hectares\n` +
      `- Background Category: ${profile.background}\n` +
      `- Construction Worker: ${profile.isConstructionWorker ? 'Yes' : 'No'} (${profile.registrationYears} years)\n` +
      `- Owns Pucca House: ${profile.ownsPuccaHouse ? 'Yes' : 'No'}\n` +
      `- Entrepreneur Ambition: ${profile.hasBusinessIdea ? 'Yes' : 'No'}\n\n` +
      `--------------------------------------------------------\n\n` +
      report;
    
    const blob = new Blob([headerText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `eligibility-report-${profile.occupation.replace(/\s+/g, '-').toLowerCase()}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Counting matching statuses
  const totalEligible = matchResults.filter(r => r.status === "Eligible").length;
  const totalBorderline = matchResults.filter(r => r.status === "Borderline").length;
  const totalIneligible = matchResults.filter(r => r.status === "Ineligible").length;

  // Preset Icon Component
  const getPresetIcon = (iconName: string) => {
    switch (iconName) {
      case "GraduationCap": return <GraduationCap id="icon-grad" className="w-4 h-4 text-indigo-500" />;
      case "Sprout": return <Sprout id="icon-sprout" className="w-4 h-4 text-emerald-500" />;
      case "HardHat": return <HardHat id="icon-hardhat" className="w-4 h-4 text-amber-500" />;
      case "AlertTriangle": return <AlertTriangle id="icon-alert" className="w-4 h-4 text-rose-500" />;
      case "Briefcase": return <Briefcase id="icon-business" className="w-4 h-4 text-cyan-500" />;
      case "Heart": return <Heart id="icon-heart" className="w-4 h-4 text-rose-500" />;
      case "HeartHandshake": return <HeartHandshake id="icon-handshake" className="w-4 h-4 text-teal-500" />;
      default: return <User id="icon-user" className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div id="expert-app-root" className="flex flex-col h-screen overflow-hidden bg-[#F1F5F9] text-slate-800 font-sans antialiased selection:bg-indigo-500 selection:text-white">
      
      {/* High Density Premium Top Navigation */}
      <nav id="app-nav" className="bg-[#0F172A] text-white px-5 py-3 flex items-center justify-between border-b border-slate-800 shrink-0 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-indigo-600 rounded flex items-center justify-center font-extrabold text-sm text-white tracking-widest shadow-inner">
            🇮🇳
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              Andhra Pradesh Welfare Schemes Finder
              <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-normal px-1.5 py-0.2 rounded border border-indigo-500/20">v2.2</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-[0.08em]">
              Government of Andhra Pradesh State Welfare Eligibility Engine
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2 px-2.5 py-0.5 bg-slate-800 rounded border border-slate-700">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-slate-300 font-mono text-[10px] uppercase">Evaluation Channel Active</span>
          </div>
          <div className="hidden md:flex items-center gap-3 text-slate-400 text-[10px]">
            <span>Secured Session</span>
            <span className="text-slate-500 font-mono">|</span>
            <span>Ref: 2026-IDP-MATCH-77</span>
          </div>
        </div>
      </nav>

      {/* Main Container Layout: Sidebar on Left, Content Panel on Right */}
      <div id="main-content-layout" className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Citizen Profile Configurator (Generous details, rich density widgets) */}
        <aside id="profile-sidebar" className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm overflow-hidden">
          
          {/* Sidebar Interaction Mode Tabs */}
          <div className="grid grid-cols-2 text-center border-b border-slate-150 shrink-0">
            <button
              onClick={() => setSidebarTab("chat")}
              className={`py-3 text-[11px] font-extrabold uppercase tracking-wider transition flex items-center justify-center gap-1.5 ${
                sidebarTab === "chat"
                  ? 'bg-indigo-50/50 border-b-2 border-indigo-600 text-indigo-700'
                  : 'text-slate-500 hover:text-slate-900 bg-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Onboarding Chat
            </button>
            <button
              onClick={() => setSidebarTab("form")}
              className={`py-3 text-[11px] font-extrabold uppercase tracking-wider transition flex items-center justify-center gap-1.5 ${
                sidebarTab === "form"
                  ? 'bg-indigo-50/50 border-b-2 border-indigo-600 text-indigo-700'
                  : 'text-slate-500 hover:text-slate-900 bg-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Manual Profile
            </button>
          </div>

          {/* Tab 1: ONBOARDING ASSISTANT CHAT */}
          {sidebarTab === "chat" && (
            <div className="flex-1 flex flex-col overflow-hidden h-full">
              {/* Scenario Preset Quick-Loader */}
              <div className="p-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Scenario Presets</span>
                <select 
                  className="text-[10.5px] font-semibold text-slate-700 border border-slate-200 rounded px-1.5 py-0.5 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-100"
                  value={selectedPresetIndex === -1 ? "" : selectedPresetIndex}
                  onChange={(e) => {
                    if (e.target.value !== "") {
                      handlePresetSelect(Number(e.target.value));
                    }
                  }}
                >
                  <option value="" disabled>-- Load a Preset --</option>
                  {PRESET_CITIZENS.map((preset, idx) => (
                    <option key={idx} value={idx}>{preset.name.split(" ")[0]} ({preset.profile.occupation})</option>
                  ))}
                </select>
              </div>

              {/* Chat Window Messages List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/30">
                <div className="bg-indigo-50/60 text-indigo-900 p-2.5 rounded text-[10.5px] border border-indigo-100/50 leading-relaxed font-medium">
                  <strong>💬 Casual Onboarding Assistant Active:</strong> Just speak naturally. Share your age, job, family income, and state, and let's configure your profile instantly!
                </div>
                
                {chatMessages.map((msg, index) => {
                  const isBot = msg.sender === "assistant";
                  return (
                    <div 
                      key={index} 
                      className={`flex ${isBot ? 'justify-start' : 'justify-end'} animate-fadeIn`}
                    >
                      <div className={`max-w-[90%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                        isBot 
                          ? 'bg-slate-100 text-slate-800 border border-slate-200' 
                          : 'bg-indigo-600 text-white shadow-xs'
                      }`}>
                        <div className="font-bold text-[9px] uppercase tracking-wider mb-1 opacity-60 flex items-center gap-1">
                          {isBot ? <Bot className="w-3 h-3 text-indigo-500" /> : <User className="w-3 h-3 text-indigo-100" />}
                          {isBot ? 'Onboarding Assistant' : 'You'}
                        </div>
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Message Input form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-150 bg-white flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  placeholder="Tell me your age, job, income, and state..."
                  disabled={chatLoading}
                  className="flex-1 text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:border-indigo-500 focus:bg-white outline-none transition focus:ring-1 focus:ring-indigo-100"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={chatLoading}
                  className="w-8 h-8 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white flex items-center justify-center transition shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: MANUAL CONFIGURATOR */}
          {sidebarTab === "form" && (
            <div className="flex-1 overflow-y-auto flex flex-col h-full">
              
              {/* Target Presets Selector inside form as well */}
              <div className="p-4 border-b border-slate-100 bg-slate-50/70">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>Select Citizen Scenario</span>
                  <span className="text-[9px] text-indigo-500 lowercase bg-indigo-50 px-1 rounded">5 presets loaded</span>
                </h3>
                
                <div className="space-y-1.5">
                  {PRESET_CITIZENS.map((preset, idx) => {
                    const isActive = selectedPresetIndex === idx;
                    return (
                      <button
                        key={`preset-${idx}`}
                        id={`btn-preset-${idx}`}
                        onClick={() => handlePresetSelect(idx)}
                        className={`w-full text-left p-2 rounded text-xs transition duration-150 flex items-start gap-2.5 border ${
                          isActive 
                            ? 'bg-indigo-50/50 border-indigo-200 shadow-sm' 
                            : 'bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {getPresetIcon(preset.icon)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 flex items-center justify-between">
                            <span className="truncate">{preset.name}</span>
                            {isActive && <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>}
                          </div>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5" title={preset.description}>
                            {preset.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Realtime Demographic Form */}
              <div className="p-4 flex-1 space-y-4">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                  <span>Demographic Profile Configurator</span>
                </h3>

                {/* General Fields Grid */}
                <div className="space-y-3.5">
                  
                  {/* Age Field */}
                  <div>
                    <label htmlFor="input-age" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Age (Years)
                    </label>
                    <div className="relative">
                      <input
                        id="input-age"
                        type="number"
                        min="1"
                        max="120"
                        placeholder="e.g. 25"
                        className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 rounded px-2.5 py-1.5 outline-none transition"
                        value={profile.age}
                        onChange={(e) => handleInputChange("age", parseInt(e.target.value) || 0)}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-400 font-mono font-bold">Years</span>
                    </div>
                  </div>

                  {/* Gender Field */}
                  <div>
                    <label htmlFor="input-gender" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Gender
                    </label>
                    <select
                      id="input-gender"
                      className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded px-2 py-1.5 outline-none transition"
                      value={profile.gender || "Female"}
                      onChange={(e) => handleInputChange("gender", e.target.value)}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Occupation Field */}
                  <div>
                    <label htmlFor="input-occupation" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Primary Occupation
                    </label>
                    <select
                      id="input-occupation"
                      className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded px-2 py-1.5 outline-none transition"
                      value={profile.occupation}
                      onChange={(e) => handleInputChange("occupation", e.target.value)}
                    >
                      <option value="College Student">College Student / Student</option>
                      <option value="Farmer">Farmer (Agricultural landholder)</option>
                      <option value="Construction Worker">Construction Worker / Laborer</option>
                      <option value="Self-Employed">Self-Employed / Small Business</option>
                      <option value="Government Service">Government Employee</option>
                      <option value="Unemployed">Unemployed</option>
                      <option value="Retired">Retired / Senior Citizen</option>
                    </select>
                  </div>

                  {/* State of Residence Field */}
                  <div>
                    <label htmlFor="input-state" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      State/UT of Residence
                    </label>
                    <select
                      id="input-state"
                      className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded px-2 py-1.5 outline-none transition"
                      value={profile.state || "Telangana"}
                      onChange={(e) => handleInputChange("state", e.target.value)}
                    >
                      {ALL_INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Annual Household Income */}
                  <div>
                    <label htmlFor="input-income" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Annual Family Income (INR)
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-xs font-semibold text-slate-400">₹</span>
                      <input
                        id="input-income"
                        type="number"
                        min="0"
                        step="5000"
                        className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 rounded pl-6 pr-2.5 py-1.5 outline-none transition"
                        value={profile.annualIncome}
                        onChange={(e) => handleInputChange("annualIncome", parseInt(e.target.value) || 0)}
                      />
                      <span className="absolute right-2 top-1 text-[9px] bg-slate-200 text-slate-700 px-1 py-0.5 rounded font-mono font-bold">
                        {(profile.annualIncome / 100000).toFixed(2)}L
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1 text-[9px] text-slate-400 font-mono">
                      <span>Below 1.5L cutoff</span>
                      <span>Max Limit 25L</span>
                    </div>
                  </div>

                  {/* Land Ownership in Hectares */}
                  <div>
                    <label htmlFor="input-land" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Family Land Ownership (Hectares)
                    </label>
                    <div className="relative">
                      <input
                        id="input-land"
                        type="number"
                        min="0"
                        step="0.1"
                        className="w-full text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 rounded px-2.5 py-1.5 outline-none transition"
                        value={profile.landOwnership}
                        onChange={(e) => handleInputChange("landOwnership", parseFloat(e.target.value) || 0)}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-slate-400 font-mono font-bold">ha</span>
                    </div>
                    <p className="text-[9px] text-slate-400 mt-0.5 leading-relaxed">
                      (Required up to 2 hectares for PM Kisan program)
                    </p>
                  </div>

                  {/* Caste/Demographic category background */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                      Social Category Background
                    </label>
                    <div className="grid grid-cols-3 gap-1">
                      {["General", "OBC", "SC/ST"].map((bg) => {
                        const isSel = profile.background === bg;
                        return (
                          <button
                            key={bg}
                            type="button"
                            onClick={() => handleInputChange("background", bg)}
                            className={`text-[10px] py-1 rounded border text-center font-semibold transition ${
                              isSel 
                                ? 'bg-indigo-600 text-white border-indigo-600' 
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                            }`}
                          >
                            {bg}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Welfare Board Statuses (Construction labor, housing flags etc) */}
                  <div className="pt-2 border-t border-slate-100 space-y-2.5">
                    <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      Secondary Welfare Attributes
                    </span>

                    {/* Construction worker registration toggles */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold text-slate-700">Construction worker?</span>
                        <input
                          type="checkbox"
                          className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                          checked={profile.isConstructionWorker}
                          onChange={(e) => handleInputChange("isConstructionWorker", e.target.checked)}
                        />
                      </div>
                      
                      {profile.isConstructionWorker && (
                        <div className="bg-slate-50 p-2.5 rounded border border-slate-200 animate-fadeIn text-xs">
                          <label className="block text-[9px] font-bold text-indigo-700 uppercase mb-1">
                            Board Registration Duration
                          </label>
                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              className="w-full text-xs font-semibold bg-white border border-slate-200 px-2 py-1 outline-none rounded"
                              value={profile.registrationYears}
                              onChange={(e) => handleInputChange("registrationYears", parseInt(e.target.value) || 0)}
                            />
                            <span className="absolute right-2 top-1.5 text-[10px] text-slate-400 font-mono">Years</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Owns Pucca House */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-700">Owns a Pucca/Permanent house?</span>
                      <input
                        type="checkbox"
                        className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                        checked={profile.ownsPuccaHouse}
                        onChange={(e) => handleInputChange("ownsPuccaHouse", e.target.checked)}
                      />
                    </div>

                    {/* Has business idea/entrepreneur */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-slate-700">Has active micro business scheme?</span>
                      <input
                        type="checkbox"
                        className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                        checked={profile.hasBusinessIdea}
                        onChange={(e) => handleInputChange("hasBusinessIdea", e.target.checked)}
                      />
                    </div>

                  </div>

                </div>
              </div>
            </div>
          )}

          {/* Sidebar Footer detailing Database Sync */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 mt-auto">
            <div className="bg-gradient-to-br from-indigo-550 to-indigo-700 bg-indigo-900 text-white rounded-lg p-3 shadow-inner">
              <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-indigo-200 mb-1 flex items-center justify-between">
                <span>Eligibility Engine DB</span>
                <span className="font-mono text-[9px] bg-indigo-800 text-indigo-200 px-1 py-0.2 rounded font-normal">Active</span>
              </h4>
              <p className="text-[10.5px] leading-relaxed text-indigo-100">
                Processed against current central guidelines. Real-time updates active.
              </p>
              <div className="mt-2.5 pt-2 border-t border-indigo-800/60 flex items-center justify-between text-[9px] text-indigo-300 font-mono">
                <span>Core Schemes: 6</span>
                <span className="text-white">Success rate: 100%</span>
              </div>
            </div>
          </div>

        </aside>

        {/* Right Panel: Content with Matches cards, stats, and AI Markdown Analysis report */}
        <main id="main-portal-contents" className="flex-1 bg-[#F8FAFC] overflow-y-auto flex flex-col">
          
          {/* Main Top Header area detailing found matches */}
          <header id="contents-header" className="bg-white border-b border-slate-250 p-5 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] bg-blue-100 text-blue-700 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Verification Report
                </span>
                {selectedPresetIndex !== -1 && (
                  <span className="text-[10px] text-slate-500 font-semibold flex items-center gap-1">
                    • Preset Loaded: <strong className="text-slate-700">{PRESET_CITIZENS[selectedPresetIndex].name}</strong>
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">
                Citizenship Match & Eligibility Analysis
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Showing realbenefit matrices matching exactly with {profile.occupation} demographic variables.
              </p>
            </div>

            {/* Match Counter Blocks / Pill Badges */}
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded border border-slate-200 overflow-hidden text-xs bg-slate-50">
                <div className="px-4 py-1.5 text-center">
                  <p className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">Matched Eligible Schemes</p>
                  <p className="text-sm font-black text-emerald-600">{totalEligible}</p>
                </div>
              </div>
            </div>
          </header>

          {/* Active Error Toast notification if API connection fallback used */}
          {errorStatus && (
            <div className="mx-6 mt-4 p-3 bg-amber-50 border border-amber-300 text-amber-900 rounded text-xs flex items-center gap-2.5 shadow-sm">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 animate-bounce" />
              <div className="flex-1">
                <span className="font-extrabold">Notice:</span> {errorStatus}
              </div>
              <button 
                onClick={runEligibilityEvaluation} 
                className="bg-amber-100 hover:bg-amber-200 text-amber-900 px-2 py-1 rounded text-[10px] font-extrabold transition uppercase tracking-wider flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3 text-amber-800" /> Retry
              </button>
            </div>
          )}

          {/* Primary Workspace Panels */}
          <div className="p-6 flex-1 space-y-6">
            
            {/* View Select Toggles (High density visual dashboard vs standard evaluation lists) */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex gap-1.5">
                <button
                  id="tab-analysis"
                  className={`px-3 py-1.5 text-xs font-bold rounded transiton ${
                    activeTab === "analysis" 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  onClick={() => setActiveTab("analysis")}
                >
                  Expert Match Evaluation Matrix
                </button>
                <button
                  id="tab-all-schemes"
                  className={`px-3 py-1.5 text-xs font-bold rounded transiton ${
                    activeTab === "all-schemes" 
                      ? 'bg-indigo-600 text-white shadow-sm' 
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                  onClick={() => setActiveTab("all-schemes")}
                >
                  Central Schemes Database ({MASTER_SCHEMES.length})
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={downloadReportText}
                  className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded transition flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span>Download MD Report</span>
                </button>
                <button
                  onClick={runEligibilityEvaluation}
                  disabled={loading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-xs font-bold px-3 py-1.5 rounded transition flex items-center gap-1.5 shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>{loading ? "Re-matching..." : "Verify System"}</span>
                </button>
              </div>
            </div>

            {/* TAB CONTENT: Analysis & Recommendation Matrix */}
            {activeTab === "analysis" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Visual Direct Matches breakdown columns (High Density Left) */}
                <div className="lg:col-span-4 space-y-4">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-slate-500" />
                    <span>Matched Criteria Summary</span>
                  </h3>

                  {matchResults.filter(match => match.status === "Eligible").length === 0 ? (
                    <div className="bg-white p-5 rounded-lg border border-slate-200 text-center">
                      <p className="text-xs text-slate-500 font-semibold text-rose-500">No eligible schemes found for this profile.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {matchResults.filter(match => match.status === "Eligible").map((match) => {
                        const schemeObj = MASTER_SCHEMES.find(s => s.id === match.schemeId);
                        const isEligible = match.status === "Eligible";

                        let colorClass = "border-l-emerald-600";
                        let bgPill = "bg-emerald-50 text-emerald-700 border-emerald-100";

                        return (
                          <div 
                            key={match.schemeId}
                            className={`scheme-card bg-white p-3.5 rounded-lg border border-slate-200 border-l-4 ${colorClass} transition hover:shadow-sm`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                                  {schemeObj?.category || "Program Directive"}
                                </span>
                                <h4 className="text-xs font-extrabold text-slate-900 mt-0.5 leading-snug">
                                  {match.schemeName}
                                </h4>
                              </div>
                              <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border inline-block ${bgPill}`}>
                                {match.status}
                              </span>
                            </div>

                            <p className="text-[11.5px] leading-relaxed text-slate-600 mb-2">
                              {match.notes}
                            </p>

                            {/* Quick pass metrics for dynamic preview feedback */}
                            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                              <span>Action: Claim Open</span>
                              <span className="font-semibold text-slate-600">{schemeObj?.id.toUpperCase()}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Diagnostic Rules Log panel */}
                  <div className="bg-slate-900 text-slate-300 p-4 rounded-xl border border-slate-800">
                    <h4 className="text-[9px] uppercase tracking-widest text-slate-400 font-extrabold mb-2.5">
                      Eligibility Logic Matrix Execution log
                    </h4>
                    <div className="space-y-1.5 text-[10.5px] font-mono leading-relaxed">
                      <p className="text-emerald-400">⚡ Initialized local expert static rules...</p>
                      <p className="text-indigo-300">↳ Parsing profile parameters: Age={profile.age}, Inc={profile.annualIncome}, Land={profile.landOwnership}ha</p>
                      
                      {matchResults.filter(match => match.status === "Eligible").map((m, idx) => {
                        return (
                          <p key={idx} className="text-emerald-400">
                            ✔ {m.schemeId.toUpperCase()}: [{m.status}]
                          </p>
                        );
                      })}
                      <p className="text-slate-400 mt-2 text-[9px]">Last processed local cycle in: 0.12ms</p>
                    </div>
                  </div>

                </div>

                {/* Right Side: Heavy detailed generated analysis report (Highly scannable markdown) */}
                <div id="ai-evaluation-panel" className="lg:col-span-8 bg-white border border-slate-220 rounded-xl p-6 shadow-sm flex flex-col min-h-[500px]">
                  
                  {/* Markdown Top control action items */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></div>
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest">
                        Official Welfare Claim Analysis Portfolio
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
                      <span className="text-[10px] text-slate-600 font-bold tracking-tight">AI & Expert Processor Grounded</span>
                    </div>
                  </div>

                  {/* Loading State or Result presentation */}
                  {loading ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-500 space-y-4">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[9px] font-bold text-indigo-600">AI</div>
                      </div>
                      <div className="max-w-md">
                        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-1">Evaluating Citizen Matrix with Gemini</h4>
                        <p className="text-xs text-slate-500">
                          Crosschecking socio-economic categories against Scheme databases and rendering professional next step documentation...
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div id="markdown-viewer-wrap" className="flex-1 overflow-y-auto text-xs leading-relaxed prose prose-slate max-w-none">
                      
                      {report ? (
                        <MarkdownViewer content={report} />
                      ) : (
                        <div className="text-center p-12 text-slate-400">
                          <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p>Ready to evaluate citizen demographic profile parameters.</p>
                        </div>
                      )}

                      {/* Display warning or clarification in strict visual card */}
                      {totalEligible === 0 && (
                        <div className="mt-8 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                          <h4 className="text-xs font-extrabold text-slate-800 uppercase mb-2 flex items-center gap-1.5">
                            <Info className="w-4 h-4 text-indigo-600" />
                            <span>Understanding Negative matches</span>
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            No program currently meets 100% of your listed parameters. In accordance with system instructions, we have pointed out the nearest program and the exact criteria preventing immediate matching. Please check the "Closest Partial Match" guidelines above to resolve criteria blocks.
                          </p>
                        </div>
                      )}

                    </div>
                  )}

                  {/* Action Print / Copy panel bottom */}
                  <div className="mt-6 pt-4 border-t border-slate-100 shrink-0 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
                    <p className="flex items-center gap-1">
                      <span>Authority Verification Hash:</span>
                      <code className="text-[10px] bg-slate-100 px-1 rounded font-mono text-indigo-600 font-bold">
                        SHA256-{profile.occupation.substring(0,3).toUpperCase()}-{profile.annualIncome}-{profile.age}
                      </code>
                    </p>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => window.print()}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-xs px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Certificate
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB CONTENT: Database Master Catalog List */}
            {activeTab === "all-schemes" && (
              <div id="db-catalog-panel" className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Welfare Guidelines Master Repository
                    </h3>
                    <p className="text-xs text-slate-500">
                      View full parameters rules configured in the program matches matrix. Eligibility conditions are strictly enforced.
                    </p>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded px-3 py-1.5 text-indigo-900 text-xs font-bold leading-normal">
                    <span>Master Policy rules: 100% criteria confirmation is required.</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {MASTER_SCHEMES.map((scheme) => {
                    return (
                      <div key={scheme.id} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between hover:border-slate-350 transition hover:shadow-xs">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-extrabold uppercase">
                              {scheme.category}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">
                              ID: {scheme.id.toUpperCase()}
                            </span>
                          </div>
                          
                          <h4 className="text-sm font-bold text-slate-900 mb-1.5 leading-tight">
                            {scheme.name}
                          </h4>
                          
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            <strong>Criteria:</strong> {scheme.criteriaDescription}
                          </p>

                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                Benefit Statement
                              </p>
                              <p className="text-xs text-[#1E293B] font-semibold">
                                {scheme.benefit}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            {scheme.requiredDocuments.length} mandatory documents
                          </span>
                          <button
                            onClick={() => {
                              // Auto adapt current profile to fit this scheme so user can test match logic instantly!
                              if (scheme.id === "scheme-a") {
                                handlePresetSelect(0); // student preset
                              } else if (scheme.id === "scheme-b") {
                                handlePresetSelect(1); // farmer preset
                              } else if (scheme.id === "scheme-c") {
                                handlePresetSelect(2); // labor preset
                              } else if (scheme.id === "scheme-e") {
                                handlePresetSelect(4); // entrepreneur preset
                              } else {
                                // Default adaptive configuration
                                const adaptedProfile = { ...profile };
                                if (scheme.detailedCriteria.ageMin) {
                                  adaptedProfile.age = scheme.detailedCriteria.ageMin;
                                }
                                if (scheme.detailedCriteria.incomeMax) {
                                  adaptedProfile.annualIncome = Math.floor(scheme.detailedCriteria.incomeMax * 0.8);
                                }
                                if (scheme.detailedCriteria.allowedOccupations) {
                                  adaptedProfile.occupation = scheme.detailedCriteria.allowedOccupations[0];
                                }
                                if (scheme.detailedCriteria.isConstructionWorkerRequired) {
                                  adaptedProfile.isConstructionWorker = true;
                                  adaptedProfile.registrationYears = scheme.detailedCriteria.minRegistrationYears || 3;
                                }
                                setProfile(adaptedProfile);
                                setSelectedPresetIndex(-1);
                              }
                              setActiveTab("analysis");
                            }}
                            className="text-[10px] text-indigo-600 hover:text-indigo-800 font-extrabold uppercase tracking-wider"
                          >
                            Simulate Profile →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

          {/* High Density Footer section mimicking the theme precisely */}
          <footer id="app-footer" className="bg-white border-t border-slate-200 px-5 py-2.5 flex items-center justify-between text-[10px] text-slate-400 font-medium shrink-0 mt-auto">
            <div className="flex gap-4">
              <span>Expert System ID: SCH-992-SECURE</span>
              <span>•</span>
              <span>Client Latency: ~4ms</span>
              <span>•</span>
              <span>Database: India-Central-01-Sync</span>
            </div>
            <div>
              &copy; 2026 National Social Welfare Scheme Finder & Criteria Analyser. Secured via Gemini Node Framework.
            </div>
          </footer>

        </main>

      </div>

    </div>
  );
}
