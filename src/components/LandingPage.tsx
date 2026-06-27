import React, { useState } from "react";
import { 
  Sparkles, 
  ArrowRight, 
  Target, 
  ShieldCheck, 
  Award, 
  FileDown, 
  Briefcase, 
  Users, 
  HelpCircle, 
  TrendingUp, 
  Compass, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp,
  FileText,
  Upload,
  Key
} from "lucide-react";
const healingCloverSea = "/src/assets/images/healing_clover_sea_1782542768124.jpg";

interface LandingPageProps {
  onStartWorkspace: () => void;
  onApplyPresetAndStart: (presetId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onStartWorkspace, 
  onApplyPresetAndStart 
}) => {
  // Collapsible FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // API Key registration state
  const [apiKeyInput, setApiKeyInput] = useState(() => localStorage.getItem("gemini_api_key") || "");
  const [isRegistered, setIsRegistered] = useState(() => !!localStorage.getItem("gemini_api_key"));
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [validationSuccess, setValidationSuccess] = useState(
    localStorage.getItem("gemini_api_key") ? "이미 유효한 API Key가 등록되어 있습니다." : ""
  );

  const handleValidateKey = async () => {
    if (!apiKeyInput.trim()) return;
    setIsValidating(true);
    setValidationError("");
    setValidationSuccess("");

    try {
      const response = await fetch("/api/validate-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: apiKeyInput.trim() })
      });

      const data = await response.json();
      if (data.success) {
        localStorage.setItem("gemini_api_key", apiKeyInput.trim());
        setIsRegistered(true);
        setValidationSuccess("API Key가 성공적으로 인증 및 등록되었습니다!");
      } else {
        localStorage.removeItem("gemini_api_key");
        setIsRegistered(false);
        setValidationError(data.message || "유효하지 않은 API Key입니다.");
      }
    } catch (err: any) {
      localStorage.removeItem("gemini_api_key");
      setIsRegistered(false);
      setValidationError("서버 통신 실패: " + err.message);
    } finally {
      setIsValidating(false);
    }
  };

  const handleDeleteKey = () => {
    localStorage.removeItem("gemini_api_key");
    setApiKeyInput("");
    setIsRegistered(false);
    setValidationSuccess("");
    setValidationError("");
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const FAQS = [
    {
      q: "본 AI 상담 시스템은 어떠한 기준과 데이터로 작동하나요?",
      a: "본 시스템은 고용노동부의 국민취업지원제도 상담 매뉴얼의 심사 가이드라인과 훈련 설계 표준안을 철저히 분석하여 기획되었습니다. 입력된 구직자의 학력, 경력, 자격사항 데이터를 희망하는 취업목표 직무와 대조하여 직무 적합성을 백분율 지표로 계산하고, 내담자의 정서적 수용력과 준비도 수준에 따라 최적의 상담 개입 시나리오(역량 행동형 A형 vs 심리 정서 지지형 B형)를 다각적으로 도출합니다."
    },
    {
      q: "상담사가 업로드한 개인정보와 이력서 텍스트의 보안은 보장되나요?",
      a: "당사는 개인정보 보호 규정을 최우선으로 준수합니다. 업로드되거나 붙여넣기된 이력서 및 경력기술서 텍스트 데이터는 AI 매칭 및 로드맵 설계 과정에서 완전 암호화하여 처리되며, 결과물 전송 및 세션 만료 즉시 서버 메모리에서 완전히 소멸됩니다. 어떠한 형태의 저장이나 외부 학습용 데이터셋으로의 수집도 행해지지 않으므로 안심하고 이용하셔도 좋습니다."
    },
    {
      q: "추천해 주는 취업목표 대안 기능은 신뢰할 수 있나요?",
      a: "네, 내담자가 자신의 진로를 정하지 못했거나 현재 경력 사항과 동떨어진 목표를 설정했을 때, AI가 구직자의 기존 강점 및 활동 이력을 추출해 상호 시너지를 낼 수 있는 인접 직무 대안(Alternative Pathways) 3개를 제안합니다. 각 제안은 구체적인 추천 사유와 역량 격차 분석 근거를 동반하여 상담사가 내담자를 설득하고 코칭할 때 매우 강력한 백업 자료로 활용할 수 있습니다."
    },
    {
      q: "내려받은 Word(.doc) 문서와 클립보드 복사 결과물은 공문서 일지에 바로 쓸 수 있나요?",
      a: "네, 국민취업지원제도 전산망(고용24 등) 또는 기관 자체 상담 보고 일지에 복사해서 즉시 붙여넣을 수 있도록 불필요한 마크다운 기호를 제외하고 정제된 한글 서식과 정연한 테이블 형태로 출력됩니다. Word 파일 다운로드 시 MS Word 및 한글(HWP) 프로그램에서 즉시 편집 및 인쇄가 가능한 표준 레이아웃으로 열려 행정 작업 효율을 최고 효율로 끌어올립니다."
    }
  ];

  const LANDING_CASES = [
    {
      id: "marketing",
      title: "마케팅 신입",
      badge: "신입 / 청년",
      desc: "경험은 있으나 정식 직무 자격증이 없고 취업 자신감이 정체된 20대 내담자",
      strategy: "역량 행동형 (A형)",
      sessions: "6회기 단기 집중",
      color: "border-indigo-100 bg-indigo-50/40 text-indigo-700"
    },
    {
      id: "career_break",
      title: "50대 경력 단절",
      badge: "전직 / 중장년",
      desc: "15년 품질관리 경력이 있으나 최근 공백기와 나이 두려움으로 전직을 망설이는 내담자",
      strategy: "심리 지지형 (B형)",
      sessions: "8회기 심층 케어",
      color: "border-emerald-100 bg-emerald-50/40 text-emerald-700"
    },
    {
      id: "long_term_unemployed",
      title: "장기 미취업 청년",
      badge: "무경력 / 은둔",
      desc: "졸업 후 2년 넘게 무직으로 위축되어 눈맞춤을 피하고 보호자 동반 방문한 고위험 내담자",
      strategy: "정서 지지형 (B형)",
      sessions: "8회기 장기 밀착",
      color: "border-amber-100 bg-amber-50/40 text-amber-700"
    }
  ];

  return (
    <div className="flex flex-col gap-16 py-4 animate-fade-in" id="landing-page-root">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white px-6 py-12 sm:px-12 sm:py-16 shadow-xl border border-slate-800">
        {/* Dynamic Background Grid Mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#0f766e,transparent_60%)] opacity-70 select-none pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl select-none pointer-events-none"></div>
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-emerald-500/5 rounded-full blur-3xl select-none pointer-events-none"></div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Side Content */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/20">
              <Sparkles className="h-4 w-4 text-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">국민취업지원제도 상담 설계 v2.4 고등 엔진</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black leading-[1.25] tracking-tight">
              내담자 중심 <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-indigo-200">역량 대조 매칭</span>과<br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-emerald-100">맞춤상담 설계</span>를 동시에
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-medium">
              복잡한 입사지원 이력과 정서 관찰 데이터를 다각적으로 정합성 대조하여 공문서 양식에 맞는 총회기별 로드맵 및 매뉴얼 시나리오를 자동 수립합니다. 행정 일지 서술 부담을 혁신적으로 해소하십시오.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {isRegistered ? (
                <button
                  onClick={onStartWorkspace}
                  className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-black flex items-center gap-2 transition-all shadow-md shadow-emerald-950/50 hover:scale-102 cursor-pointer"
                  id="hero-cta-start"
                >
                  <span>상담 진단 워크스페이스 시작</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    document.getElementById("api-key-registration-card")?.scrollIntoView({ behavior: "smooth" });
                    const inputEl = document.querySelector('input[type="password"]') as HTMLInputElement;
                    if (inputEl) inputEl.focus();
                  }}
                  className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-black flex items-center gap-2 transition-all shadow-md shadow-emerald-950/50 hover:scale-102 cursor-pointer animate-pulse"
                  id="hero-cta-start"
                >
                  <span>API 키 등록하고 시작하기</span>
                  <Key className="h-4 w-4" />
                </button>
              )}
              <a
                href="#key-strengths"
                className="px-5 py-3.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-sm font-bold text-slate-200 transition-all hover:scale-102 flex items-center justify-center"
              >
                솔루션 특장점 살펴보기
              </a>
            </div>

            {/* Core Benefit Badges */}
            <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>직무 적정성 백분율 지표 진단</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>정서 관찰 기반 2차 분기 시나리오</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Word 보고서 연동 일지 즉시 출력</span>
              </div>
            </div>
          </div>

          {/* Right Side Image Frame */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <div className="relative rounded-2xl overflow-hidden border-4 border-white/10 shadow-2xl shadow-emerald-950/30 w-full max-w-sm aspect-square group">
              <img 
                src={healingCloverSea} 
                alt="행운의 초록 클로버와 맑은 바다 힐링 비주얼" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/30 to-transparent flex flex-col justify-end p-5 text-left">
                <p className="font-extrabold text-white flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  행운(클로버)과 치유(바다)의 AI 상담 테마
                </p>
                <p className="text-[11px] text-slate-300 mt-1 font-medium leading-relaxed">
                  상담사의 따뜻한 경청과 내담자의 밝고 푸른 내일을 응원하는 가치를 가득 담았습니다.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Gemini API Key Registration Section */}
      <section id="api-key-registration-card" className="max-w-3xl mx-auto w-full px-4 sm:px-0 scroll-mt-20">
        <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-6 sm:p-8 shadow-xs relative overflow-hidden">
          {/* Accent decoration */}
          <div className="absolute top-0 left-0 w-2 h-full bg-emerald-600"></div>

          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 text-emerald-700 shadow-3xs">
              <Key className="h-5 w-5" />
            </div>
            
            <div className="space-y-3 flex-1 w-full">
              <h3 className="text-lg font-black text-slate-900 tracking-tight">Gemini API 키 등록</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
                본 진단은 사용자 본인의 Google Gemini API 키로 동작합니다. 키는 이 브라우저에만 저장되며 외부로 전송되지 않습니다.
              </p>

              {/* Input Form */}
              <div className="pt-2 space-y-3">
                <label className="block text-[10px] font-black text-slate-400 tracking-wider uppercase">
                  API KEY
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => {
                        setApiKeyInput(e.target.value);
                        setValidationError("");
                        setValidationSuccess("");
                      }}
                      placeholder="AIza... 로 시작하는 키를 붙여넣으세요"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all text-slate-800 pr-16"
                    />
                    {apiKeyInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setApiKeyInput("");
                          setValidationError("");
                          setValidationSuccess("");
                        }}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                      >
                        지우기
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleValidateKey}
                    disabled={isValidating || !apiKeyInput.trim()}
                    className={`px-5 py-3 rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 flex items-center justify-center gap-1.5 ${
                      isValidating
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                        : !apiKeyInput.trim()
                        ? "bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed font-bold"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                    }`}
                  >
                    {isValidating ? "검증 중..." : "키 검증 후 등록"}
                  </button>
                </div>

                {/* Status messages */}
                {validationError && (
                  <p className="text-xs text-rose-600 font-bold flex items-center gap-1.5 animate-shake">
                    <span>⚠️</span> {validationError}
                  </p>
                )}
                {validationSuccess && (
                  <div className="flex items-center justify-between bg-emerald-50/50 border border-emerald-100 px-3.5 py-2.5 rounded-lg">
                    <p className="text-xs text-emerald-700 font-bold flex items-center gap-1.5">
                      <span className="text-sm">✓</span> {validationSuccess}
                    </p>
                    <button
                      type="button"
                      onClick={handleDeleteKey}
                      className="text-[10px] text-slate-400 hover:text-rose-600 font-bold transition-all"
                    >
                      키 삭제
                    </button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                  <a
                    href="https://aistudio.google.com/app/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-600 hover:text-emerald-500 transition-colors"
                  >
                    Google AI Studio에서 키 발급받기 ↗
                  </a>
                  <span className="text-[10px] text-slate-400 font-bold">
                    * 키 상태: {isRegistered ? "✓ 등록됨" : "✗ 미등록"}
                  </span>
                </div>
              </div>

              {/* Note in Footer */}
              <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-relaxed font-semibold">
                키는 <code className="bg-slate-50 px-1 py-0.5 rounded border border-slate-200 font-mono text-[9px]">localStorage</code> 에만 저장되며, 진단 요청은 브라우저에서 직접 Google Gemini API로 전송됩니다. 다른 사람의 키를 무단으로 사용하지 마세요.
              </div>
            </div>
          </div>
        </div>

        {/* Big Start button under card */}
        <div className="mt-6 flex justify-center">
          {isRegistered ? (
            <button
              onClick={onStartWorkspace}
              className="w-full max-w-md px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-base font-black flex items-center justify-center gap-2.5 transition-all shadow-md shadow-emerald-950/20 hover:scale-101 cursor-pointer"
            >
              <span>API 키 등록하고 시작</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={() => {
                document.getElementById("api-key-registration-card")?.scrollIntoView({ behavior: "smooth" });
                const inputEl = document.querySelector('input[type="password"]') as HTMLInputElement;
                if (inputEl) inputEl.focus();
              }}
              className="w-full max-w-md px-8 py-4 bg-slate-100 text-slate-400 rounded-2xl text-base font-black flex items-center justify-center gap-2.5 transition-all border border-slate-200 cursor-pointer"
            >
              <span>키 등록 후 시작할 수 있어요</span>
              <Key className="h-5 w-5 text-slate-400" />
            </button>
          )}
        </div>
      </section>

      {/* Interactive Personas Sandbox Showreel */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">INTERACTIVE TESTING SANDBOX</span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">표준 내담자 3개 케이스 즉각 매칭 미리보기</h2>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
            실제 현장에서 가장 자주 빈출되는 3대 핵심 구직자의 가상 프로필입니다. 원하시는 케이스를 선택하여 매칭 정확도 및 회기 개입 전략이 어떻게 분기되는지 즉시 검증해 보십시오.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {LANDING_CASES.map((c) => (
            <div 
              key={c.id} 
              className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col justify-between hover:shadow-lg transition-all hover:-translate-y-1 relative group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg border ${c.color}`}>
                    {c.badge}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold tracking-tight">CASE STUDY</span>
                </div>
                
                <div>
                  <h3 className="text-base font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed font-medium">
                    {c.desc}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">상담 설계</span>
                    <span className="font-bold text-slate-800">{c.strategy}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">권장 세션</span>
                    <span className="font-bold text-slate-800">{c.sessions}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onApplyPresetAndStart(c.id)}
                className="mt-6 w-full py-2.5 px-4 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <span>이 내담자 이력 주입하여 진단</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Core Strengths Section */}
      <section id="key-strengths" className="space-y-10 pt-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">PRODUCT CORE STRENGTHS</span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">현장 상담사 업무 최적화를 위한 4대 차별적 강점</h2>
          </div>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed font-medium">
            단순 AI 매칭을 넘어 국민취업지원제도 본연의 행정 절차와 정서 개입 요소를 완벽히 결합한 유일한 상담 보조 엔진입니다.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 hover:border-indigo-200 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-black text-slate-900">다각적 직무 정합성 대조</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              이력서, 자기소개서, 대외 경험 항목을 분석하여 희망 직무 목표 요건과의 매칭 점수를 세분화하여 계량화 지표로 제시합니다.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 hover:border-indigo-200 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-black text-slate-900">정서 자존감 연계 분기</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              상담 관찰 및 구직 자존감 상태에 근거해 '직무 역량 중심 실행' 또는 '심리·정서 지지 극대화' 등 맞춤 회기형 가이드라인을 분기 설계합니다.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 hover:border-indigo-200 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-black text-slate-900">목표 보완 대안 제안</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              취업목표가 미정이거나 부적정할 경우, 현재 이력과 정량 스펙을 분석해 상호 이전을 도모할 수 있는 최적의 고용 가능 대안 직무 3가지를 도출합니다.
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 hover:border-indigo-200 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <FileDown className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-black text-slate-900">일지 맞춤 정식 양식 출력</h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              작성된 종합 보고서를 MS Word(.doc) 양식으로 다운로드하거나 원클릭 클립보드 복사하여 국민취업지원 일지에 즉시 전사할 수 있습니다.
            </p>
          </div>

        </div>
      </section>

      {/* Visual Workspace Mock Preview */}
      <section className="bg-gradient-to-b from-slate-50 to-indigo-50/30 rounded-3xl p-6 sm:p-10 border border-slate-200/60 shadow-inner">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">WORKFLOW PREVIEW</span>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-snug">
              어렵고 까다로운 이력 진단을<br />단 3초 만에 설계하고 일지로 연동
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              국민취업지원제도의 1회기 IAP(개인활동계획) 수립과 2·3회기 역량 훈련 단계에서 상담 일지에 들어가야 할 전문 진술과 로드맵이 자동으로 깔끔하게 생성됩니다.
            </p>
            
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">이력서 텍스트 업로드</h4>
                  <p className="text-[11px] text-slate-400">내담자의 경력기술서 및 기본 상태 데이터 입력</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">희망 취업 목표 대조 및 보정</h4>
                  <p className="text-[11px] text-slate-400">구직 정량 데이터 및 정서 상태 관찰기록 설정</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">상담 로드맵 및 매뉴얼 전략 출력</h4>
                  <p className="text-[11px] text-slate-400">Word 파일 규격 맞춤 보고서 다운로드 및 일지 복사</p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive UI Showcase Wireframe Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                <span className="w-3 h-3 rounded-full bg-green-400"></span>
                <span className="text-xs text-slate-400 font-bold ml-1">AI_ANALYSIS_DASHBOARD.EXE</span>
              </div>
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500 font-bold">PREVIEW MODE</span>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 text-center">
                  <div className="text-[10px] text-slate-400 font-bold">직무 성숙도</div>
                  <div className="text-sm font-extrabold text-indigo-700 mt-1">상 (Excellent)</div>
                </div>
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-center">
                  <div className="text-[10px] text-slate-400 font-bold">매칭 정확도</div>
                  <div className="text-sm font-extrabold text-emerald-700 mt-1">87.5%</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <div className="text-[10px] text-slate-400 font-bold">권장 로드맵</div>
                  <div className="text-sm font-extrabold text-slate-700 mt-1">6회기 집중형</div>
                </div>
              </div>

              <div className="bg-slate-950 text-indigo-200 p-4 rounded-xl font-mono text-xs leading-relaxed space-y-1">
                <p className="text-slate-400">// 국민취업지원제도 고유 상담 개입 알고리즘 수립 결과</p>
                <p><span className="text-indigo-400">내담자 상태:</span> 홍길동 (만 25세, 마케팅 신입)</p>
                <p><span className="text-indigo-400">핵심전략:</span> [A형 역량 행동형 시나리오 수립]</p>
                <p><span className="text-indigo-400">1회기 IAP 개입:</span> 정서적 자존감 고조 및 역량 프로파일 매칭 진단</p>
                <p><span className="text-indigo-400">2-3회기 집중개입:</span> 마케팅 자격 격차 보완 훈련 연계 가이드</p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={onStartWorkspace}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>이 솔루션 실행하기</span>
                  <Sparkles className="h-3 w-3 animate-spin" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accordion FAQ Section */}
      <section className="space-y-6 max-w-4xl mx-auto w-full">
        <div className="text-center space-y-1.5">
          <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">FREQUENTLY ASKED QUESTIONS</span>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">상담사분들이 가장 궁금해하시는 질문</h2>
        </div>

        <div className="space-y-3 pt-4">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div 
                key={idx} 
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden transition-all shadow-3xs"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-slate-50/50 transition-all cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-800 flex items-center gap-2.5">
                    <HelpCircle className="h-4.5 w-4.5 text-indigo-500 shrink-0" />
                    {faq.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4.5 w-4.5 text-slate-400 shrink-0" />
                  )}
                </button>
                
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs text-slate-500 leading-relaxed border-t border-slate-100 font-medium whitespace-pre-line">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer CTA Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-teal-950 text-white p-8 sm:p-12 text-center space-y-6 border border-emerald-950/40 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl select-none pointer-events-none"></div>
        
        <div className="max-w-xl mx-auto space-y-4 relative">
          <h3 className="text-xl sm:text-2xl font-black tracking-tight">
            전국의 국민취업지원제도 민간위탁기관 및 공공센터<br className="hidden sm:inline" />
            고등상담사들이 신뢰하고 검증하는 전문 AI 시스템
          </h3>
          <p className="text-xs sm:text-sm text-emerald-200 leading-relaxed font-medium">
            복잡하고 시간이 오래 걸리는 내담자 진로 진단, 이제 마우스 몇 번의 클릭으로 완벽하게 정리하고 일지 서식까지 한번에 해결해 보십시오.
          </p>
        </div>

        <button
          onClick={onStartWorkspace}
          className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-black inline-flex items-center gap-2 transition-all shadow-md hover:scale-102 cursor-pointer relative"
        >
          <Sparkles className="h-4 w-4 text-emerald-200" />
          <span>전문 상담 진단 워크스페이스 시작하기</span>
        </button>
      </section>

    </div>
  );
};
