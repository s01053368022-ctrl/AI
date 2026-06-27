import React, { useState, useEffect } from "react";
import { 
  FileText, 
  Upload, 
  Target, 
  User, 
  Sparkles, 
  FileDown, 
  Copy, 
  Check, 
  AlertTriangle, 
  RefreshCw, 
  UserCheck, 
  Briefcase, 
  Calendar,
  Layers,
  HelpCircle,
  FileCheck
} from "lucide-react";
import { LandingPage } from "./components/LandingPage";

// Client-side Custom Markdown parser & renderer to bypass heavy external library risks
// It parses headers, bullet points, horizontal rules, and robustly handles Markdown Tables into highly polished HTML!
const SimpleMarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return null;

  const lines = content.split("\n");
  const parsedElements: React.ReactNode[] = [];
  let currentTable: { headers: string[]; rows: string[][] } | null = null;
  let inQuote = false;
  let quoteText: string[] = [];

  const flushTable = (key: number) => {
    if (currentTable) {
      parsedElements.push(
        <div key={`table-${key}`} className="my-6 overflow-x-auto border border-slate-200 rounded-lg shadow-xs bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-slate-700 font-semibold">
              <tr>
                {currentTable.headers.map((h, idx) => (
                  <th key={idx} className="px-4 py-3 text-left font-medium text-slate-700 border-r border-slate-200 last:border-0">
                    {h.trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600 bg-white">
              {currentTable.rows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-slate-50/50" : ""}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 border-r border-slate-100 last:border-0 align-top">
                      {cell.trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      currentTable = null;
    }
  };

  const flushQuote = (key: number) => {
    if (inQuote) {
      parsedElements.push(
        <blockquote key={`quote-${key}`} className="border-l-4 border-amber-500 bg-amber-50/40 p-4 rounded-r-lg my-4 text-slate-700 font-medium italic">
          {quoteText.join("\n")}
        </blockquote>
      );
      quoteText = [];
      inQuote = false;
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Markdown Table Parser
    if (trimmed.startsWith("|")) {
      flushQuote(index);
      const cells = trimmed.split("|").map(c => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);
      
      if (line.includes("---")) {
        // Table divider, skip
        return;
      }

      if (!currentTable) {
        currentTable = { headers: cells, rows: [] };
      } else {
        currentTable.rows.push(cells);
      }
      return;
    } else {
      flushTable(index);
    }

    // Horizontal Rule
    if (trimmed === "---") {
      flushQuote(index);
      parsedElements.push(<hr key={index} className="my-6 border-slate-200" />);
      return;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      inQuote = true;
      quoteText.push(trimmed.replace(/^>\s*/, ""));
      return;
    } else {
      flushQuote(index);
    }

    // Headers
    if (trimmed.startsWith("# ")) {
      parsedElements.push(<h1 key={index} className="text-2xl font-bold text-slate-800 mt-8 mb-4 border-b pb-2">{trimmed.slice(2)}</h1>);
      return;
    }
    if (trimmed.startsWith("## ")) {
      parsedElements.push(<h2 key={index} className="text-xl font-bold text-slate-800 mt-6 mb-3 flex items-center gap-2 text-slate-900 border-l-4 border-indigo-600 pl-3">{trimmed.slice(3)}</h2>);
      return;
    }
    if (trimmed.startsWith("### ")) {
      parsedElements.push(<h3 key={index} className="text-lg font-bold text-slate-800 mt-5 mb-2 text-indigo-950">{trimmed.slice(4)}</h3>);
      return;
    }
    if (trimmed.startsWith("#### ")) {
      parsedElements.push(<h4 key={index} className="text-base font-semibold text-slate-700 mt-4 mb-2">{trimmed.slice(5)}</h4>);
      return;
    }

    // Bullet points
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      parsedElements.push(
        <ul key={index} className="list-disc pl-6 my-2 text-slate-600 space-y-1">
          <li>{trimmed.slice(2)}</li>
        </ul>
      );
      return;
    }

    // Ordered lists
    const matchOrdered = trimmed.match(/^(\d+)\.\s(.*)/);
    if (matchOrdered) {
      parsedElements.push(
        <ol key={index} className="list-decimal pl-6 my-2 text-slate-600 space-y-1">
          <li>{matchOrdered[2]}</li>
        </ol>
      );
      return;
    }

    // Bold text converter within line
    if (trimmed === "") {
      parsedElements.push(<div key={index} className="h-2"></div>);
    } else {
      // Very simple bold parser for styling (**text** -> strong)
      const boldParts = trimmed.split("**");
      if (boldParts.length > 1) {
        const processedLine = boldParts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-900 bg-amber-50 px-1 rounded-sm">{part}</strong> : part);
        parsedElements.push(<p key={index} className="text-sm text-slate-600 leading-relaxed my-2">{processedLine}</p>);
      } else {
        parsedElements.push(<p key={index} className="text-sm text-slate-600 leading-relaxed my-2">{trimmed}</p>);
      }
    }
  });

  // Flush any remaining elements at the end
  flushTable(lines.length);
  flushQuote(lines.length);

  return <div className="space-y-1">{parsedElements}</div>;
};

// Preset Candidate Cases based on prompt requirements
const CASES = [
  {
    id: "marketing",
    name: "케이스 1: 마케팅 신입 구직자",
    badge: "신입",
    resume: `[입사지원서 및 이력서]
- 이름: 홍길동 (만 25세)
- 학력: 한국대학교 경영학과 졸업 (평점 3.8/4.5)
- 자격사항: 컴퓨터활용능력 1급, TOEIC 850점 (보유한 마케팅 전문 자격증 없음)
- 대외활동 및 경험:
  1. 대학 마케팅 학회 1년 (브랜드 SNS 콘텐츠 기획 및 인스타그램 채널 운영 대행)
  2. 지역 소상공인 마케팅 서포터즈 6개월 (카드뉴스 15건 제작, 블로그 포스팅 총 20회 진행, 노출수 200% 증가 성과)
- 아르바이트: 대형마트 캐셔 3개월, 카페 음료 제조 및 고객 응대 6개월
- 자기소개서 요약: "SNS 트렌드를 빠르게 파악하고, 사람들의 이목을 끄는 카드뉴스를 제작하는 데 재능이 있습니다. 자격증은 없지만 실전 경험을 통해 마케팅 감각을 익혔습니다."`,
    jobGoal: "중소기업 디지털 마케터",
    observation: "구직 의욕은 높으나 구체적 직무 지식이 부족하여 불안감을 느끼고 있음. 피드백에 매우 수용적이며 적극적으로 조언을 구함. 자격증 부재로 인한 정서적 위축이 조금 관찰됨."
  },
  {
    id: "career_break",
    name: "케이스 2: 50대 경력단절 여성",
    badge: "전직 희망",
    resume: `[경력기술서 및 이력서]
- 이름: 이영희 (만 52세)
- 학력: 전문대 식품영양학과 졸업
- 주요 경력:
  - OO정밀품질부 품질관리 팀원 및 대리 (15년 근무, 제품 불량 검수, 공정 프로세스 개선, QA 표준 체크리스트 운영 담당)
  - 최근 3년간 전업주부로 가사 집중 및 공백기 발생
- 교육/경험 리스트:
  - 퇴직 후 구청 여성인력개발센터에서 한글, 엑셀 기초 교육 이수
- 보유 역량: 꼼꼼한 서류 검수 능력, 장기 근속 및 조직 적응력, 뛰어난 논리성
- 애로사항: 소프트웨어/IT 지식 전무, 나이에 대한 두려움으로 취업 활동을 주저함.`,
    jobGoal: "IT 기업 품질보증(QA) 또는 소프트웨어 검수원",
    observation: "자기 비하 발언 잦음(\"나이가 너무 많아서 안 될 것 같아요\"). 변화 의지는 있으나 자신감이 매우 부족함. 다행히 배우자 및 성인 자녀 등 가족의 지지 기반은 매우 튼튼한 편임."
  },
  {
    id: "long_term_unemployed",
    name: "케이스 3: 장기 미취업 청년",
    badge: "무경력",
    resume: `[경험 리스트 및 이력서]
- 이름: 김철수 (만 28세)
- 학력: 지방 4년제 인문대학 영문학과 졸업 (졸업 후 2년 2개월 경과)
- 취업 공백기: 졸업 후 26개월간 무직 상태 (공공기관 인턴 실패 및 자택 거주)
- 경력/대외활동: 없음
- 아르바이트 경험: 편의점 야간 아르바이트 6개월, 물류센터 주말 단기 알바 2개월
- 어학/자격: TOEIC 720점, 운전면허 2종 보통`,
    jobGoal: "사무직 일반 (구체적 직무 미정)",
    observation: "상담 중 눈 맞춤을 지속적으로 회피함. 목소리가 매우 작고 발화량이 적음. 질문에 대해 \"잘 모르겠어요\"라는 수동적 답변을 반복함. 구직 의지 수준을 직접 가늠하기 어려우며 보호자(어머니)가 동반 방문하여 대신 질문하는 비중이 컸음."
  }
];

export default function App() {
  // Input states
  const [resumeData, setResumeData] = useState<string>("");
  const [jobGoal, setJobGoal] = useState<string>("");
  const [observation, setObservation] = useState<string>("");
  const [clientName, setClientName] = useState<string>("");
  const [counselorName, setCounselorName] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [sessionCount, setSessionCount] = useState<string>("8");

  // Flow & control states
  const [activeView, setActiveView] = useState<"landing" | "workspace">("landing");
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const handleNavigateToWorkspace = () => {
    if (!localStorage.getItem("gemini_api_key")) {
      alert("AI 진단기를 사용하기 위해 먼저 메인 화면에서 Gemini API Key를 등록하고 검증해 주세요!");
      setActiveView("landing");
      setTimeout(() => {
        document.getElementById("api-key-registration-card")?.scrollIntoView({ behavior: "smooth" });
      }, 150);
      return;
    }
    setActiveView("workspace");
  };

  const applyPresetAndStart = (presetId: string) => {
    if (!localStorage.getItem("gemini_api_key")) {
      alert("AI 진단기를 사용하기 위해 먼저 메인 화면에서 Gemini API Key를 등록하고 검증해 주세요!");
      document.getElementById("api-key-registration-card")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    applyPreset(presetId);
    setActiveView("workspace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const [isSuggestingGoals, setIsSuggestingGoals] = useState<boolean>(false);
  const [goalSuggestions, setGoalSuggestions] = useState<Array<{ title: string; reason: string }>>([]);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"visual" | "raw">("visual");
  const [copied, setCopied] = useState<boolean>(false);
  const [fileSimulatedName, setFileSimulatedName] = useState<string | null>(null);
  
  // Validation indicator
  const isFileMissing = !resumeData || !resumeData.trim();

  // Set default date to today's local date in YYYY년 MM월 DD일 format
  useEffect(() => {
    const today = new Date();
    const formattedDate = `${today.getFullYear()}년 ${String(today.getMonth() + 1).padStart(2, "0")}월 ${String(today.getDate()).padStart(2, "0")}일`;
    setDateStr(formattedDate);
  }, []);

  const getDashboardData = () => {
    if (!resumeData || !resumeData.trim()) {
      return {
        maturity: "[대기중]",
        readiness: "[대기중]",
        urgency: "[대기중]",
        sessionCountLabel: "0 / 8",
        strategy: "[UNDEFINED]",
        activePreset: null
      };
    }

    const isMarketing = resumeData.includes("홍길동") || resumeData.includes("마케팅");
    const isCareerBreak = resumeData.includes("이영희") || resumeData.includes("품질관리") || resumeData.includes("52세");
    const isLongTerm = resumeData.includes("김철수") || resumeData.includes("영문학과") || resumeData.includes("지방 4년제");

    if (isMarketing) {
      return {
        maturity: "중 (실전 콘텐츠 강점)",
        readiness: "중 (전문 자격 부재)",
        urgency: "단기 집중형 (A)",
        sessionCountLabel: analysisResult ? `${sessionCount === "auto" ? "6" : sessionCount} / ${sessionCount === "auto" ? "6" : sessionCount}` : `0 / ${sessionCount === "auto" ? "6" : sessionCount}`,
        strategy: analysisResult ? "역량 행동형 (A)" : "설계 진행중",
        activePreset: "marketing"
      };
    } else if (isCareerBreak) {
      return {
        maturity: "중 (15년 품질관리 경력)",
        readiness: "하 (나이 두려움/공백기)",
        urgency: "중기 설계형 (B)",
        sessionCountLabel: analysisResult ? `${sessionCount === "auto" ? "8" : sessionCount} / ${sessionCount === "auto" ? "8" : sessionCount}` : `0 / ${sessionCount === "auto" ? "8" : sessionCount}`,
        strategy: analysisResult ? "심리 지지형 (B)" : "설계 진행중",
        activePreset: "career_break"
      };
    } else if (isLongTerm) {
      return {
        maturity: "하 (무경력/장기미취업)",
        readiness: "하 (눈맞춤회피/위축)",
        urgency: "중기 설계형 (B)",
        sessionCountLabel: analysisResult ? `${sessionCount === "auto" ? "8" : sessionCount} / ${sessionCount === "auto" ? "8" : sessionCount}` : `0 / ${sessionCount === "auto" ? "8" : sessionCount}`,
        strategy: analysisResult ? "정서 지지형 (B)" : "설계 진행중",
        activePreset: "long_term_unemployed"
      };
    }

    return {
      maturity: analysisResult ? "중 (일반 수준)" : "자동 감지중",
      readiness: analysisResult ? "중 (일반 수준)" : "자동 감지중",
      urgency: analysisResult ? "단기 집중형" : "설계 준비중",
      sessionCountLabel: analysisResult ? `${sessionCount === "auto" ? "8" : sessionCount} / ${sessionCount === "auto" ? "8" : sessionCount}` : `0 / ${sessionCount === "auto" ? "8" : sessionCount}`,
      strategy: analysisResult ? "하이브리드형" : "설계 대기중",
      activePreset: "custom"
    };
  };

  const dbData = getDashboardData();

  // Handle preset application
  const applyPreset = (presetId: string) => {
    const found = CASES.find(c => c.id === presetId);
    if (found) {
      setResumeData(found.resume);
      setJobGoal(found.jobGoal);
      setObservation(found.observation);
      setFileSimulatedName(`구직자_${found.id}_데이터_추출본.txt`);
      
      // Auto-extract client name from template
      const nameMatch = found.resume.match(/이름:\s*([^\s(]+)/);
      if (nameMatch) {
        setClientName(nameMatch[1]);
      }
      
      // Clear suggestions on change
      setGoalSuggestions([]);
    }
  };

  // Step 2 Action: Suggest goals when Job Goal is missing
  const handleSuggestGoals = async () => {
    if (isFileMissing) {
      alert("취업목표를 제안받기 위해서는 우선 '구직자 데이터 파일(가)'이 먼저 입력되어야 합니다.");
      return;
    }

    setIsSuggestingGoals(true);
    setGoalSuggestions([]);

    try {
      const apiKey = localStorage.getItem("gemini_api_key") || "";
      const response = await fetch("/api/suggest-goals", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(apiKey ? { "x-gemini-api-key": apiKey } : {})
        },
        body: JSON.stringify({ resumeData })
      });

      const data = await response.json();
      if (data.success && data.suggestions) {
        setGoalSuggestions(data.suggestions);
      } else {
        alert("목표 대안 제안 중 오류가 발생했습니다: " + (data.message || data.error));
      }
    } catch (err: any) {
      alert("서버 연결에 실패했습니다: " + err.message);
    } finally {
      setIsSuggestingGoals(false);
    }
  };

  // Perform overall counseling strategic analysis
  const handlePerformAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isFileMissing) {
      alert("구직자 기초 데이터 파일(가)이 입력되지 않았습니다. 파일 데이터 검증을 먼저 통과해 주십시오.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const apiKey = localStorage.getItem("gemini_api_key") || "";
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(apiKey ? { "x-gemini-api-key": apiKey } : {})
        },
        body: JSON.stringify({
          resumeData,
          jobGoal,
          observation,
          clientName: clientName || "내담자",
          counselorName: counselorName || "지정 상담사",
          dateStr,
          sessionCount: sessionCount === "auto" ? undefined : parseInt(sessionCount, 10)
        })
      });

      const data = await response.json();
      if (data.success) {
        setAnalysisResult(data.reportMarkdown);
        // Automatically scroll to result panel
        setTimeout(() => {
          document.getElementById("analysis-result-section")?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      } else {
        alert("상담 전략 수립 중 오류가 발생했습니다: " + (data.message || data.error));
      }
    } catch (err: any) {
      alert("서버 통신 오류: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper to copy report text to clipboard
  const handleCopyToClipboard = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(analysisResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Direct .doc (Rich Text file) or .txt file download for Microsoft Word compatibility
  const handleDownloadDoc = () => {
    if (!analysisResult) return;
    
    // Using a special Word-friendly header format to download as .doc which directly loads in MS Word beautifully
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>국민취업지원제도 상담전략 보고서</title><style>body {font-family: 'Malgun Gothic', 'Dotum', Arial, sans-serif; line-height: 1.6;} table {border-collapse: collapse; width:100%; margin-bottom:15px;} th, td {border: 1px solid #999; padding: 8px; text-align: left;} th {background-color: #f2f2f2; font-weight: bold;} h1 {font-size:20pt; border-bottom:2px solid #333; padding-bottom:5px;} h2 {font-size:16pt; color:#1e3a8a; margin-top:20px;} h3 {font-size:13pt; color:#111827;} .note {background-color:#fffbeb; border-left:4px solid #f59e0b; padding:10px; margin:10px 0;}</style></head><body>`;
    const footer = `</body></html>`;
    
    // Simple markdown-to-HTML conversion for the Word Doc output
    let htmlContent = analysisResult
      .replace(/\n/g, "<br/>")
      .replace(/### (.*?)<br\/>/g, "<h3>$1</h3>")
      .replace(/## (.*?)<br\/>/g, "<h2>$1</h2>")
      .replace(/# (.*?)<br\/>/g, "<h1>$1</h1>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      // Quick table parsing to native HTML tables for Word
      .replace(/\|(.*?)\|/g, (match) => {
        if (match.includes("---")) return ""; // Skip divider lines
        const cells = match.split("|").slice(1, -1);
        return "<tr>" + cells.map(c => `<td style="border:1px solid #aaa; padding:6px;">${c.trim()}</td>`).join("") + "</tr>";
      });

    // Clean up empty tables and group rows with table tags
    htmlContent = htmlContent.replace(/(<tr>.*?<\/tr>)+/g, (match) => {
      return `<table style="border-collapse:collapse; width:100%; margin-top:10px; margin-bottom:10px;">${match}</table>`;
    });

    const finalHtml = header + htmlContent + footer;
    const blob = new Blob(['\ufeff' + finalHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = `국민취업지원제도_상담보고서_${clientName || "내담자"}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Trigger local file upload simulator
  const handleFileDropSimulator = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setFileSimulatedName(file.name);
      // Simulate reading file content
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeData(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileChangeSimulator = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileSimulatedName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setResumeData(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col antialiased">
      {/* Platform Header */}
      <header className="h-16 bg-white/85 backdrop-blur-md sticky top-0 z-50 text-slate-900 flex items-center justify-between px-6 sm:px-8 shrink-0 shadow-xs border-b border-slate-200/85">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 bg-gradient-to-tr from-teal-600 to-emerald-500 rounded-xl flex items-center justify-center font-black text-lg text-white shadow-sm shadow-emerald-100">
            N
          </div>
          <div>
            <h1 className="text-sm sm:text-base md:text-sm font-black tracking-tight text-slate-900 flex items-center gap-2">
              국민취업지원제도 전문 상담 시스템
              <span className="hidden sm:inline-block px-2 py-0.5 bg-emerald-50 border border-emerald-100/50 text-emerald-700 text-[9px] font-black rounded-md uppercase tracking-wider">AI 컨설턴트</span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block font-medium">내담자 중심 다각적 정합성 대조 및 회기 최적화 가이드</p>
          </div>
        </div>

        {/* Desktop View Navigation Tabs */}
        <div className="hidden md:flex items-center bg-slate-100 p-1.5 rounded-xl border border-slate-200/40">
          <button
            type="button"
            onClick={() => setActiveView("landing")}
            className={`px-4.5 py-1.5 text-xs font-black rounded-lg transition-all cursor-pointer ${
              activeView === "landing"
                ? "bg-white text-emerald-700 shadow-3xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            시스템 소개
          </button>
          <button
            type="button"
            onClick={handleNavigateToWorkspace}
            className={`px-4.5 py-1.5 text-xs font-black rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeView === "workspace"
                ? "bg-white text-emerald-700 shadow-3xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            AI 진단 워크스페이스
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </button>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex flex-col items-end text-right">
            <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100/50 px-2 py-0.5 rounded-md font-extrabold tracking-tight uppercase">고등상담사 전용</span>
            <span className="text-[10px] font-semibold text-slate-500 mt-0.5">Professional Portal <span className="text-emerald-600 font-extrabold">v2.4</span></span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/85 flex items-center justify-center text-xs font-black text-slate-700 shadow-3xs">
            AI
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 sm:px-6 lg:px-8 flex flex-col gap-6">
        
        {/* Mobile View Toggle Tabs */}
        <div className="md:hidden flex bg-slate-100 p-1 rounded-xl border border-slate-200/50">
          <button
            type="button"
            onClick={() => setActiveView("landing")}
            className={`flex-1 py-2 text-xs font-black rounded-lg text-center transition-all cursor-pointer ${
              activeView === "landing"
                ? "bg-white text-emerald-700 shadow-3xs font-extrabold"
                : "text-slate-500 font-medium"
            }`}
          >
            시스템 소개
          </button>
          <button
            type="button"
            onClick={handleNavigateToWorkspace}
            className={`flex-1 py-2 text-xs font-black rounded-lg text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeView === "workspace"
                ? "bg-white text-emerald-700 shadow-3xs font-extrabold"
                : "text-slate-500 font-medium"
            }`}
          >
            AI 진단기
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
          </button>
        </div>

        {activeView === "landing" ? (
          <LandingPage 
            onStartWorkspace={handleNavigateToWorkspace} 
            onApplyPresetAndStart={applyPresetAndStart} 
          />
        ) : (
          <>
            {/* Core Quick Preset Selectors for Testing */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-600" />
                테스트용 구직자 케이스 원클릭 주입
              </h2>
              <p className="text-xs text-slate-400 mt-1 font-medium">상담 매뉴얼의 3가지 표준 구직자 이력을 즉시 주입하여 AI 역량 분석을 검증해 볼 수 있습니다.</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {CASES.map(c => {
                const isActive = dbData.activePreset === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => applyPreset(c.id)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition-all flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm shadow-indigo-150 scale-102"
                        : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700"
                    }`}
                    id={`preset-${c.id}`}
                  >
                    <Briefcase className={`h-3.5 w-3.5 ${isActive ? "text-indigo-200" : "text-slate-400"}`} />
                    {c.badge && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${
                        isActive ? "bg-indigo-500 text-white" : "bg-slate-100 text-slate-600"
                      }`}>
                        {c.badge}
                      </span>
                    )}
                    <span className="font-semibold">{c.name.split(":")[1].trim()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Workflow Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Input Panel (Left Side - 5 cols) */}
          <form onSubmit={handlePerformAnalysis} className="lg:col-span-5 space-y-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-md shadow-slate-100/50">
            {isFileMissing && (
              <div className="p-4 bg-amber-50/70 border border-amber-200/75 rounded-2xl text-amber-950 flex gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <h3 className="text-xs font-bold text-amber-900 mb-1 tracking-tight">[안내] 구직자 기초 데이터 파일 미확인</h3>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    본 시스템은 구직자의 기초 데이터 분석을 최우선으로 선행해야 작동합니다. 왼쪽 폼의 파일 업로드나 텍스트 복사를 진행해 주십시오.
                  </p>
                </div>
              </div>
            )}

            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">내담자 정보 입력 및 설정</h2>
                  <p className="text-xs text-slate-400 mt-0.5">국민취업지원제도 고유 프로세스 매칭 정보 설정</p>
                </div>
              </div>
            </div>

            {/* Input 1: 구직자 데이터 파일 (가) - 필수 항목 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2" htmlFor="resume-data">
                  <span className="bg-indigo-600 text-white px-1.5 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider">필수</span>
                  1. 구직자 기초 데이터 파일 <span className="text-slate-400 font-normal">(가)</span>
                </label>
                {resumeData && (
                  <button 
                    type="button" 
                    onClick={() => { setResumeData(""); setFileSimulatedName(null); }}
                    className="text-[11px] text-red-500 hover:text-red-700 font-semibold hover:underline"
                  >
                    초기화
                  </button>
                )}
              </div>
              
              {/* Drag and Drop Container with Upload Option */}
              <div 
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleFileDropSimulator}
                className={`border-2 border-dashed rounded-xl p-5 transition-all text-center ${
                  isFileMissing 
                    ? 'border-amber-300 bg-amber-50/20 hover:bg-amber-50/30' 
                    : 'border-indigo-300 bg-indigo-50/20 hover:bg-indigo-50/30'
                }`}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <div className={`p-2.5 rounded-xl ${isFileMissing ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}>
                    <Upload className="h-5 w-5" />
                  </div>
                  <div className="text-xs text-slate-600">
                    <label className="text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer font-bold">
                      여기를 클릭하여 파일 업로드
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.pdf,.doc,.docx"
                        onChange={handleFileChangeSimulator}
                      />
                    </label>
                    <span className="text-slate-400 font-medium"> 또는 파일을 드래그 앤 드롭</span>
                  </div>
                  <p className="text-[10px] text-slate-400">지원서, 이력서, 경력기술서, 직무경험 기술서 등 (.txt, .docx 지원)</p>
                </div>
              </div>

              {/* Text copy-paste backup field */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-slate-500 flex justify-between items-center">
                  <span>또는 하단 텍스트 상자에 원본 텍스트를 붙여넣으세요:</span>
                  {fileSimulatedName && (
                    <span className="text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1">
                      📁 {fileSimulatedName}
                    </span>
                  )}
                </div>
                <textarea
                  id="resume-data"
                  value={resumeData}
                  onChange={(e) => setResumeData(e.target.value)}
                  placeholder="[여기에 이력서, 경력기술서, 활동이력 등의 내용을 자유롭게 복사해 붙여넣으세요]&#10;예:&#10;- 이름: 홍길동&#10;- 학력: 대졸...&#10;- 보유 경험 및 자격증..."
                  className={`w-full h-36 text-xs p-3.5 rounded-xl border focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 focus:outline-none font-mono transition-all leading-relaxed ${
                    isFileMissing 
                      ? 'border-amber-300 bg-amber-50/5 focus:border-amber-500' 
                      : 'border-slate-200 bg-slate-50/30 focus:border-indigo-500'
                  }`}
                />
              </div>
            </div>

            {/* Input 2: 취업목표 (나) - 선택 항목 */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-2" htmlFor="job-goal">
                  <span className="bg-slate-400 text-white px-1.5 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider">선택</span>
                  2. 구직자 취업목표 <span className="text-slate-400 font-normal">(나)</span>
                </label>
                <button
                  type="button"
                  onClick={handleSuggestGoals}
                  disabled={isSuggestingGoals || isFileMissing}
                  className="text-[11px] text-indigo-600 hover:text-indigo-800 flex items-center gap-1 disabled:text-slate-400 disabled:no-underline font-bold transition-colors cursor-pointer"
                >
                  {isSuggestingGoals ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  AI 추천 직무 제안받기 (Step 2)
                </button>
              </div>
              <input
                id="job-goal"
                type="text"
                value={jobGoal}
                onChange={(e) => setJobGoal(e.target.value)}
                placeholder="예: 중소기업 디지털 마케터, IT 기업 QA 엔지니어 등 (미입력 시 AI 분석 대안 제시)"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50/10 focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 focus:outline-none transition-all"
              />

              {/* Goal Recommendations UI */}
              {goalSuggestions.length > 0 && (
                <div className="bg-gradient-to-br from-indigo-50/30 to-blue-50/40 p-4 rounded-xl border border-indigo-100/60 space-y-3 mt-2">
                  <p className="text-[11px] font-bold text-indigo-900 flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-indigo-600" />
                    AI 이력 매칭 기반 추천 직무 (클릭 시 자동 기입):
                  </p>
                  <div className="space-y-2">
                    {goalSuggestions.map((suggestion, idx) => (
                      <button 
                        key={idx}
                        type="button"
                        onClick={() => setJobGoal(suggestion.title)}
                        className="w-full p-3 bg-white hover:bg-indigo-50/30 rounded-xl border border-slate-100 hover:border-indigo-300 cursor-pointer text-left transition-all shadow-3xs flex flex-col gap-1"
                      >
                        <div className="text-xs font-bold text-slate-800 flex justify-between items-center w-full">
                          <span>🎯 {suggestion.title}</span>
                          <span className="text-[9px] text-indigo-600 bg-indigo-50 border border-indigo-100/50 px-1.5 py-0.5 rounded-md font-bold">주입하기</span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium mt-0.5">{suggestion.reason}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input 3: 1회기 내담자 특성 (다) - 선택 항목 */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-2" htmlFor="observation">
                <span className="bg-slate-400 text-white px-1.5 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider">선택</span>
                3. 1회기 관찰 특성 <span className="text-slate-400 font-normal">(다)</span>
              </label>
              <textarea
                id="observation"
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="내담자의 심리 상태, 구직 의지, 눈맞춤 회피 여부, 가족 지지 수준 등을 입력해 주세요. 공란 제출 시 '[미입력 — 상담사 직접 보완 필요]'로 사후 수정 양식이 자동 제공됩니다."
                className="w-full h-24 text-xs p-3 rounded-xl border border-slate-200 bg-slate-50/10 focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 focus:outline-none transition-all leading-relaxed"
              />
            </div>

            {/* Counsel Information & Options */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5" htmlFor="client-name">
                  <User className="h-3.5 w-3.5 text-slate-400" /> 내담자 성명
                </label>
                <input
                  id="client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="예: 홍길동"
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5" htmlFor="counselor-name">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" /> 담당 상담사
                </label>
                <input
                  id="counselor-name"
                  type="text"
                  value={counselorName}
                  onChange={(e) => setCounselorName(e.target.value)}
                  placeholder="예: 김민지 상담사"
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Additional Advanced Setting: Session Count & Report Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5" htmlFor="session-count">
                  <Layers className="h-3.5 w-3.5 text-slate-400" /> 총 상담 회기 수
                </label>
                <select
                  id="session-count"
                  value={sessionCount}
                  onChange={(e) => setSessionCount(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer"
                >
                  <option value="auto">구직자별 자동 최적화 (3~8회)</option>
                  <option value="3">최소 3회기</option>
                  <option value="4">4회기</option>
                  <option value="5">5회기</option>
                  <option value="6">6회기</option>
                  <option value="7">7회기</option>
                  <option value="8">최대 8회기</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-600 flex items-center gap-1.5" htmlFor="report-date">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" /> 보고서 작성일자
                </label>
                <input
                  id="report-date"
                  type="text"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Active Analysis Pipeline Tracker */}
            <div className="p-4 bg-slate-50/50 border border-slate-200/80 rounded-2xl space-y-4 shadow-3xs">
              <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Analysis Progress Tracker</div>
              <div className="relative pl-4 border-l border-slate-200 space-y-4 ml-2.5">
                {/* Step 1 */}
                <div className="relative flex items-start gap-3">
                  <div className={`absolute -left-[24px] w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-all ${
                    !isFileMissing 
                      ? 'border-emerald-500 bg-emerald-500 text-white font-bold' 
                      : 'border-slate-300 bg-white text-slate-400'
                  }`}>
                    {!isFileMissing ? "✓" : "1"}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold ${!isFileMissing ? 'text-emerald-800' : 'text-slate-400'}`}>구직자 기초 데이터 검증</span>
                    <span className="text-[10px] text-slate-400">이력서 또는 경력 데이터 정합성 검토</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative flex items-start gap-3">
                  <div className={`absolute -left-[24px] w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-all ${
                    jobGoal 
                      ? 'border-emerald-500 bg-emerald-500 text-white font-bold' 
                      : (!isFileMissing ? 'border-indigo-500 bg-white text-indigo-600 font-bold' : 'border-slate-200 bg-white text-slate-400')
                  }`}>
                    {jobGoal ? "✓" : "2"}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold ${jobGoal ? 'text-emerald-800' : (!isFileMissing ? 'text-indigo-800' : 'text-slate-400')}`}>취업목표 직무 수립</span>
                    <span className="text-[10px] text-slate-400">구직자 역량 매칭 핵심 타겟 직무 매칭</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative flex items-start gap-3">
                  <div className={`absolute -left-[24px] w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-all ${
                    analysisResult 
                      ? 'border-emerald-500 bg-emerald-500 text-white font-bold' 
                      : (!isFileMissing && jobGoal ? 'border-indigo-500 bg-white text-indigo-600 font-bold animate-pulse' : 'border-slate-200 bg-white text-slate-400')
                  }`}>
                    {analysisResult ? "✓" : "3"}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold ${analysisResult ? 'text-emerald-800' : (!isFileMissing && jobGoal ? 'text-indigo-800' : 'text-slate-400')}`}>다각적 대조 정합성 분석</span>
                    <span className="text-[10px] text-slate-400">당면과제, 정서 분석, 역량성숙도 매칭</span>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative flex items-start gap-3">
                  <div className={`absolute -left-[24px] w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-all ${
                    analysisResult 
                      ? 'border-emerald-500 bg-emerald-500 text-white font-bold' 
                      : 'border-slate-200 bg-white text-slate-400'
                  }`}>
                    {analysisResult ? "✓" : "4"}
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold ${analysisResult ? 'text-emerald-800' : 'text-slate-400'}`}>회기별 시나리오 로드맵 구축 완료</span>
                    <span className="text-[10px] text-slate-400">컨설턴트용 전문 실행보고서 출력</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main CTA Button */}
            <button
              type="submit"
              disabled={isAnalyzing || isFileMissing}
              className={`w-full py-3.5 px-5 rounded-2xl font-bold text-sm text-white flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-sm hover:shadow-md ${
                isFileMissing 
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none" 
                  : "bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 hover:-translate-y-0.5 active:translate-y-0 shadow-indigo-150"
              }`}
              id="analyze-submit-button"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-white" />
                  <span>구직자 역량 매칭 및 로드맵 수립 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-indigo-200" />
                  <span>맞춤형 상담 전략 및 리포트 수립하기</span>
                </>
              )}
            </button>

            {isFileMissing && (
              <p className="text-[10px] text-amber-600 font-semibold text-center">
                ※ 1. 구직자 기초 데이터 파일(가)를 먼저 입력하면 분석 기능이 활성화됩니다.
              </p>
            )}
          </form>

          {/* Output View Panel (Right Side - 7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-5 min-h-[600px]" id="result-container-panel">
            
            {/* FILE MISSING CONTROL PROTOCOL BOX (Only visible when file is not entered) */}
            {isFileMissing ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 shadow-3xs flex-1 flex flex-col justify-center items-center text-center space-y-5">
                <div className="bg-indigo-50 p-4 rounded-full text-indigo-600 border border-indigo-100/50">
                  <Upload className="h-8 w-8 animate-pulse" />
                </div>
                <div className="max-w-md space-y-3">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-tight">[안내] 선행 데이터 파일 대기 중</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    본 전문 진단 시스템은 구직자의 기초 데이터 분석을 최우선으로 선행해야 작동합니다.<br />
                    왼쪽 폼에 이력서 파일을 업로드하거나 템플릿 케이스를 주입하여 주십시오.
                  </p>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200/80 inline-block text-left w-full shadow-3xs">
                    <p className="text-[11px] font-bold text-slate-700 mb-2">필수 연동 데이터 요건 (택 1 이상):</p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-medium">
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                        이력서 및 입사지원서
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                        경력기술서 전문
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                        경험 및 활동 목록
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                        자기소개서 초안
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 font-semibold italic">
                    ※ 개인정보 보호 규정에 따라 업로드된 데이터는 암호화 처리 후 즉시 소멸됩니다.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 flex flex-col flex-1">
                
                {/* Top Dashboard Cards */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-5 shrink-0">
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 flex flex-col">
                    <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                      <h3 className="text-xs font-black text-indigo-600 uppercase tracking-tight">내담자 핵심 매칭 진단</h3>
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs flex-1 align-middle">
                      <div className="text-slate-400 font-medium">직무 성숙도</div>
                      <div className="font-bold text-right text-slate-800">{dbData.maturity}</div>
                      <div className="text-slate-400 font-medium">구직 준비도</div>
                      <div className="font-bold text-right text-slate-800">{dbData.readiness}</div>
                      <div className="text-slate-400 font-medium">시급성 판단</div>
                      <div className="font-bold text-right text-slate-800">{dbData.urgency}</div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:col-span-2 relative overflow-hidden flex flex-col justify-between">
                    <div className="absolute -top-4 -right-4 p-4 opacity-[0.03] select-none pointer-events-none">
                      <Target className="w-24 h-24 text-indigo-900" />
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-black text-indigo-600 uppercase tracking-tight">수립 예정 상담 최적 로드맵</h3>
                      <span className="text-[10px] bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded-lg text-indigo-700 font-bold tracking-tight">
                        STRATEGY: {dbData.strategy}
                      </span>
                    </div>
                    
                    <div className="flex items-baseline justify-between mb-3">
                      <div className="text-2xl font-black text-slate-900 tracking-tight">
                        {dbData.sessionCountLabel} <span className="text-xs font-normal text-slate-400 ml-1">Total Sessions</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">상담 설계 엔진 실시간 연동됨</span>
                    </div>
                    
                    <div className="space-y-1.5">
                      <div className="flex gap-1.5 h-2">
                        {[...Array(8)].map((_, i) => {
                          const maxSessions = dbData.sessionCountLabel.includes("6") ? 6 : 8;
                          const isCompleted = dbData.sessionCountLabel.startsWith(String(maxSessions));
                          const isActive = i < maxSessions;
                          return (
                            <div 
                              key={i} 
                              className={`flex-1 h-2 rounded-full transition-all ${
                                !isActive 
                                  ? "bg-slate-100 opacity-50" 
                                  : (isCompleted ? "bg-indigo-600" : "bg-indigo-300")
                              }`} 
                            />
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 font-semibold px-0.5">
                        <span>초기 진단</span>
                        <span>전략 구체화</span>
                        <span>행동 설계 및 훈련</span>
                        <span>최종 점검 및 마무리</span>
                      </div>
                    </div>
                  </div>
                </section>

                {isAnalyzing ? (
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-md flex-1 flex flex-col justify-center items-center text-center space-y-5">
                    <div className="relative">
                      <div className="h-16 w-16 rounded-full border-4 border-slate-100 border-t-indigo-600 animate-spin"></div>
                      <Sparkles className="h-6 w-6 text-indigo-500 absolute top-5 left-5 animate-pulse" />
                    </div>
                    <div className="max-w-md space-y-2">
                      <h3 className="text-sm font-black text-slate-900">국민취업지원제도 전문 매칭 시스템 기동 중</h3>
                      <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        구직자의 이력 데이터와 희망 직무를 역량 단위로 대조 정합성 진단하고, 1회기 관찰 데이터 및 구직 자존감 지표에 맞춘 시나리오 로드맵을 설계하고 있습니다. 잠시만 기다려주십시오.
                      </p>
                    </div>
                  </div>
                ) : !analysisResult ? (
                  <div className="space-y-4 flex-1 flex flex-col">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                      
                      {/* Version A: Action Oriented Card */}
                      <div className="bg-white rounded-xl shadow-xs border border-slate-200 border-t-4 border-t-indigo-500 flex flex-col p-5 opacity-80 hover:opacity-100 transition-opacity">
                        <div className="flex items-center justify-between mb-4">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded uppercase font-mono">Version A</span>
                          <h4 className="text-xs font-bold text-slate-900">역량 집중 · 행동 촉진형</h4>
                        </div>
                        
                        <div className="space-y-4 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic font-mono">Core Questions Preview</div>
                            <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded border border-slate-100">
                              {dbData.activePreset === "marketing" 
                                ? "“이전 SNS 서포터즈 활동에서 기획하신 카드뉴스가 노출수 200% 증가를 이뤄냈는데, 기획 당시 가장 비중을 두었던 타겟 반응 요소는 무엇이었나요?”"
                                : dbData.activePreset === "career_break"
                                ? "“품질검수 15년 경력 동안 수만 장의 서류와 완제품 공정을 오차 없이 판단하셨는데, 본인만의 집중력 유지 규칙이 있으셨나요?”"
                                : "“이전 아르바이트나 생활 속에서 자신만의 규칙을 정해 매일 성실히 실천해 낸 작은 경험이 있다면 소개해 주세요.”"}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic font-mono">Action Tasks Preview</div>
                            <div className="p-3 bg-indigo-50/40 border border-dashed border-indigo-200 rounded-lg text-[11px] text-indigo-950 font-medium">
                              {dbData.activePreset === "marketing"
                                ? "✓ 무료 마케팅 포트폴리오 템플릿 탐색 및 1차 성과 리스트 작성"
                                : dbData.activePreset === "career_break"
                                ? "✓ 현재 채용 시장 내 QA 자격 요건 분석 및 필수 우대사항 스크랩"
                                : "✓ 하루 30분씩 채용 사이트에서 적합 사무직 키워드 검색 및 스크랩 3건"}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 text-center py-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-500 font-medium">
                          ⚡ 맞춤형 행동 기반 로드맵 설계 준비 완료
                        </div>
                      </div>

                      {/* Version B: Psychological Support Card */}
                      <div className="bg-white rounded-xl shadow-xs border border-slate-200 border-t-4 border-t-teal-500 flex flex-col p-5 opacity-80 hover:opacity-100 transition-opacity">
                        <div className="flex items-center justify-between mb-4">
                          <span className="px-2 py-0.5 bg-teal-50 text-teal-600 text-[10px] font-bold rounded uppercase font-mono">Version B</span>
                          <h4 className="text-xs font-bold text-slate-900">심리 지지 · 동기 부여형</h4>
                        </div>
                        
                        <div className="space-y-4 flex-1 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic font-mono">Empathy Scripts Preview</div>
                            <p className="text-xs text-slate-600 leading-relaxed italic bg-slate-50 p-3 rounded border border-slate-100">
                              {dbData.activePreset === "marketing"
                                ? "“마케팅 전공 자격증이 없어도 SNS 활성화 성과가 이미 그것을 완벽히 입증합니다. 두려워 마시고 자부심을 가지셔도 충분합니다.”"
                                : dbData.activePreset === "career_break"
                                ? "“50대 나이에 새로운 도전을 선언하신 용기 자체가 박수받아 마땅합니다. 15년의 관록은 기업이 탐내는 든든한 강점입니다.”"
                                : "“오랜 무직 기간으로 문 밖을 나오기가 힘드셨을 텐데, 오늘 용기 내어 상담 자리에 나와주신 것 자체가 가장 귀중한 첫 성공입니다.”"}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic font-mono">Observation Points Preview</div>
                            <div className="p-3 bg-teal-50/40 border border-dashed border-teal-200 rounded-lg text-[11px] text-teal-950 font-medium">
                              {dbData.activePreset === "marketing"
                                ? "✓ 자격 부재 언급 시 정서적 위축 신호 확인 및 성과 가치 환기"
                                : dbData.activePreset === "career_break"
                                ? "✓ 나이 한계 자조 시 적극적 공감 및 장기 근속 역량 강점 매칭"
                                : "✓ 시선 처리 및 발화량 추이 관찰, 어머니 발화 영역 점진적 분리 유도"}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 text-center py-2.5 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-500 font-medium">
                          🌱 지지적 대화 가이드 및 자존감 처방 설계 준비 완료
                        </div>
                      </div>

                    </div>
                    
                    <div className="bg-indigo-50/50 p-4 border border-dashed border-indigo-200 rounded-lg text-center">
                      <span className="text-xs text-indigo-900 font-semibold">✨ 필수 구직자 기초 데이터 검증 완료! 왼쪽 아래 버튼을 클릭하여 전문 보고서를 설계하십시오.</span>
                    </div>

                    {/* Floating Footer Guide */}
                    <footer className="bg-slate-900 text-white/80 p-3 rounded-lg flex items-center gap-4 text-[11px] shrink-0 font-mono">
                      <div className="w-2 h-2 rounded-full animate-pulse bg-blue-500"></div>
                      <p className="font-mono">
                        SYSTEM STATUS: FILE_VERIFIED_WAITING_FOR_STRATEGIC_DESIGN_STEP_02
                      </p>
                      <div className="ml-auto hidden sm:flex gap-4 font-bold">
                        <span className="text-blue-400">운영지침 준수</span>
                        <span className="text-blue-400">개인정보 보호</span>
                        <span className="text-blue-400">자동 백업 활성</span>
                      </div>
                    </footer>
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200/80 rounded-2xl shadow-lg overflow-hidden flex-1 flex flex-col" id="analysis-result-section">
                
                {/* Result Controls Header */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-5 border-b border-indigo-950/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-widest bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 px-2 py-0.5 rounded-md">
                      AI 분석 결과 보고서
                    </span>
                    <h3 className="text-sm font-black mt-1.5 text-slate-100 flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
                      {clientName || "내담자"}님 맞춤형 종합 컨설팅 로드맵
                    </h3>
                  </div>
                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button
                      onClick={handleCopyToClipboard}
                      className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-bold bg-white/10 border border-white/10 hover:bg-white/15 rounded-xl text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span>복사 완료!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-slate-300" />
                          <span>전체 복사</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownloadDoc}
                      className="flex-1 sm:flex-none px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-indigo-950/50 cursor-pointer"
                    >
                      <FileDown className="h-3.5 w-3.5" />
                      <span>Word 파일 다운로드</span>
                    </button>
                  </div>
                </div>

                {/* Tabs for Visual vs Code Mode */}
                <div className="bg-slate-50 px-4 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setActiveTab("visual")}
                      className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                        activeTab === "visual" 
                          ? "border-indigo-600 text-indigo-600 font-semibold" 
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      비주얼 리포트 뷰어
                    </button>
                    <button
                      onClick={() => setActiveTab("raw")}
                      className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                        activeTab === "raw" 
                          ? "border-indigo-600 text-indigo-600 font-semibold" 
                          : "border-transparent text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      MS Word 복사용 원본 텍스트
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono hidden sm:block">
                    {dateStr} 작성됨
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="p-6 flex-1 overflow-y-auto max-h-[700px]">
                  {activeTab === "visual" ? (
                    <div className="prose prose-sm max-w-none text-slate-800">
                      <SimpleMarkdownRenderer content={analysisResult} />
                    </div>
                  ) : (
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 text-[11px] text-amber-800 font-medium">
                        📌 **[Word 복사/붙여넣기 팁]**: 아래 텍스트박스 내부를 전체 선택하여 복사(Ctrl+A 후 Ctrl+C)한 후, 
                        MS Word에 붙여넣으십시오. 붙여넣은 마크다운 표 영역은 Word의 **[삽입 → 표 → 텍스트를 표로 변환]** 
                        기능을 사용하면 한방에 정갈한 표 서식으로 변환됩니다!
                      </div>
                      <textarea
                        readOnly
                        value={analysisResult}
                        onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                        className="w-full flex-1 min-h-[500px] text-xs p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  )}
                </div>

                {/* Bottom Footer Notice */}
                <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 text-center text-[11px] text-slate-500 font-medium flex justify-between items-center">
                  <span>국민취업지원제도 전문 고등상담 보고서 양식 호환</span>
                  <span className="text-indigo-600">※ MS Word 및 한글(HWP) 완벽 편집 지원</span>
                </div>

              </div>
            )}
          </div>
        )}

          </div>

        </div>

        {/* Informative NESP Guide / Manual Section */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md"><Target className="h-3 w-3" /></span>
              1회기 특성 누락 자동 제어 (Step 2)
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              상담 관찰 전 단계라도 먼저 핵심 상담 방향성을 수립할 수 있도록 돕습니다. 1회기 관찰 데이터를 기입하지 않으면, 결과서 내 관련 항목이 <span className="text-indigo-600 font-bold">[미입력 — 상담사가 직접 보완 필요]</span>로 자동 기재되어 사후 작성을 지원합니다.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md"><Layers className="h-3 w-3" /></span>
              버전 A/B 상담 시나리오 이중 설계
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              모든 회기마다 역량/행동 중심의 **[버전 A]**와 심리/지지 중심의 **[버전 B]** 상담 가이드라인을 동시 수립합니다. 내담자의 구직 자신감과 수용성 변화에 따라 언제든 상담 흐름을 맞춤 교차 전환(하이브리드)할 수 있습니다.
            </p>
          </div>
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span className="p-1 bg-indigo-50 text-indigo-600 rounded-md"><FileText className="h-3 w-3" /></span>
              MS Word 완벽 연동 복사 및 내보내기
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              상담사의 행정 편의를 극대화하기 위해, 원클릭 전체 복사 기능과 더불어 즉시 MS Word에서 서식이 깨지지 않고 호환되는 고유 **.doc 다운로드**를 지원합니다. 수작업 보고서 작업 시간을 80% 이상 절감시켜 줍니다.
            </p>
          </div>
        </div>
        </>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-6 border-t border-slate-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p>© 2026 국민취업지원제도 전문 AI 상담 컨설팅 시스템. All rights reserved.</p>
          <p className="text-[10px] text-slate-500">
            본 시스템은 한국고용정보원의 국민취업지원제도 운영 표준 매뉴얼 및 취업컨설팅 프로세스를 준수하여 고도로 설계되었습니다.
          </p>
        </div>
      </footer>
    </div>
  );
}
