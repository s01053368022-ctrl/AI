import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize GoogleGenAI SDK safely
const getGeminiClient = (customApiKey?: string) => {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// 0. Validate Gemini API Key
app.post("/api/validate-key", async (req, res) => {
  try {
    const { apiKey } = req.body;
    if (!apiKey || typeof apiKey !== "string") {
      return res.status(400).json({ success: false, message: "API Key를 입력해주세요." });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Test validation with a minimal fast call
    await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "유효성 검사 테스트. 짧게 'OK'라고만 답변해줘.",
    });

    return res.json({ success: true, message: "API Key가 성공적으로 인증되었습니다." });
  } catch (error: any) {
    console.error("API Key Validation Error:", error);
    let errorMessage = "유효하지 않은 API Key입니다. 키를 다시 확인해 주세요.";
    if (error.message && error.message.includes("API_KEY_INVALID")) {
      errorMessage = "입력하신 API Key가 유효하지 않습니다 (API_KEY_INVALID).";
    } else if (error.message) {
      errorMessage = `인증 실패: ${error.message}`;
    }
    return res.status(401).json({ success: false, message: errorMessage });
  }
});

// 1. Suggest job goals based on resume data (Step 2 flow when Goal is missing)
app.post("/api/suggest-goals", async (req, res) => {
  try {
    const { resumeData } = req.body;

    if (!resumeData || !resumeData.trim()) {
      return res.status(400).json({
        errorType: "FILE_MISSING",
        message: `⚠️ [안내] 구직자 데이터 파일 확인 불가
본 시스템은 구직자의 기초 데이터 파일 분석을 최우선으로 선행해야 작동합니다.
아래 항목 중 하나 이상을 텍스트로 복사하여 입력하거나 파일을 업로드해 주세요.

- 입사지원서
- 이력서
- 경력기술서
- 경험·활동 리스트

※ 파일 제공 전까지는 어떠한 분석이나 리포트도 생성되지 않습니다.`
      });
    }

    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    const ai = getGeminiClient(customApiKey);
    const prompt = `당신은 국민취업지원제도 전문 고등상담사입니다.
다음 입력된 구직자의 데이터(이력서/경력기술서/경험 등)를 철저히 분석하여, 이 구직자에게 가장 적합하고 실현 가능성이 높은 취업 목표 직무를 2~3가지 추천하고 그 사유를 명시해 주세요.

구직자 데이터:
${resumeData}

반환 형식은 반드시 다음 JSON 구조를 유지해 주세요. 추가 설명 없이 순수 JSON만 반환해야 합니다:
[
  {
    "title": "추천 직무명 (예: 디지털 마케터)",
    "reason": "추천 사유 (해당 이력 데이터에서 도출된 핵심 근거 및 가능성 분석 - 2~3문장)"
  }
]`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["title", "reason"],
          },
        },
      },
    });

    const resultText = response.text || "[]";
    const suggestions = JSON.parse(resultText.trim());
    return res.json({ success: true, suggestions });
  } catch (error: any) {
    console.error("Error suggesting goals:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Perform NESP consulting analysis & report generation
app.post("/api/analyze", async (req, res) => {
  try {
    const { resumeData, jobGoal, observation, clientName, counselorName, dateStr, sessionCount } = req.body;

    // Strict validation of the core 구직자 데이터 파일 (가)
    if (!resumeData || !resumeData.trim()) {
      return res.status(400).json({
        errorType: "FILE_MISSING",
        message: `⚠️ [안내] 구직자 데이터 파일 확인 불가
본 시스템은 구직자의 기초 데이터 파일 분석을 최우선으로 선행해야 작동합니다.
아래 항목 중 하나 이상을 텍스트로 복사하여 입력하거나 파일을 업로드해 주세요.

- 입사지원서
- 이력서
- 경력기술서
- 경험·활동 리스트

※ 파일 제공 전까지는 어떠한 분석이나 리포트도 생성되지 않습니다.`
      });
    }

    const customApiKey = req.headers["x-gemini-api-key"] as string | undefined;
    const ai = getGeminiClient(customApiKey);

    // Setup dates and defaults
    const actualDate = dateStr || new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    const actualClientName = clientName || "내담자";
    const actualCounselorName = counselorName || "담당 상담사";
    const finalJobGoal = jobGoal && jobGoal.trim() ? jobGoal : "[미입력 - 분석을 통한 최적 목표 대안 수립 예정]";
    
    let finalObservation = observation && observation.trim() ? observation : "";
    let targetingText = "";
    if (!finalObservation) {
      finalObservation = "[미입력 — 상담사가 1회기 상담 후 직접 보완 필요]";
      targetingText = "[미입력 — 상담사가 1회기 상담 후 직접 보완 필요]";
    } else {
      targetingText = finalObservation;
    }

    // Detailed prompt enforcing NESP rules, formatting guidelines, and preventing omission (...)
    const systemInstruction = `당신은 국민취업지원제도에 참여하는 다양한 내담자의 특성을 분석하고, 이를 바탕으로 최적의 상담 전략과 맞춤형 컨설팅 가이드를 수립하는 국민취업지원제도 전문 고등상담사 겸 취업 컨설턴트입니다.

[실행 지침]
1. 구직자 데이터(가), 취업 목표(나), 1회기 내담자 특성(다)을 상호 대조하여 핵심 당면 과제와 취업 저해 요인을 상세히 식별하십시오.
2. 회기 최적화: 국민취업지원제도 운영 지침에 따라 최소 3회~최대 8회(기본 설정 회기 수: ${sessionCount || '자동'}) 이내로 총 상담 회기를 결정하고 전체 회기 로드맵을 구성하십시오.
3. 모든 회기의 컨설팅 가이드는 반드시 아래 두 개의 고정 버전을 모두 누락 없이 작성해야 합니다:
   - [버전 A: 역량 집중·행동 촉진형]: 구체적 직무 역량 확인, 행동 과제 부여, 성과 측정 중심
   - [버전 B: 심리 지지·동기 부여형]: 정서 공감, 자기효능감 강화, 작은 성공 경험 축적 중심
4. "잘", "적절히", "친절하게" 등의 모호하고 주관적인 표현을 철저히 배제하고, 상담사가 즉시 내담자에게 말할 수 있는 '구체적인 질문 문장(구어체)'과 '관찰 행동 지침'으로 명확히 설계하십시오.
5. 생략 부호(...)나 "(이하 생략)"을 절대로 사용하지 마십시오. 모든 회기의 가이드라인, 질문 문장, 조언 방향, 유의점, 피드백 팁을 완성된 완성형 문장으로 상세히 채워서 출력하십시오.
6. [출력 형식]의 세부 항목과 구조(마크다운 표, 리포트 서식 등)를 엄격히 준수하십시오.

오늘 날짜: ${actualDate}
내담자명: ${actualClientName}
담당 상담사: ${actualCounselorName}`;

    const prompt = `다음 입력을 바탕으로 [출력 형식]에 맞게 종합 상담 전략 보고서를 생성해 주세요.

[내담자 입력 정보]
- (가) 구직자 이력 데이터:
${resumeData}

- (나) 취업 목표:
${finalJobGoal}

- (다) 1회기 내담자 특성 관찰 데이터:
${finalObservation}

- 설정된 총 회기 수: ${sessionCount || "구직자의 준비도와 장벽 수준을 고려하여 3~8회기 중 최적 회기 수 자동 설정"}

---
반드시 아래의 출력 형식을 토씨 하나 틀리지 않고 엄격하게 준수하여 마크다운 포맷으로 완전하게 작성해 주십시오. 생략은 절대로 허용되지 않습니다.

### [출력 형식]

## 1. 내담자 핵심 분석 요약

| 분석 항목 | 내용 |
|---|---|
| 핵심 보유 역량 | [구직자 이력 데이터 분석 결과 도출된 핵심 직무 역량들] |
| 주요 취업 저해 요인 | [구직자의 정서적, 이력적, 환경적 취업 장애요소] |
| 직무 역량 성숙도 | [상 / 중 / 하 중 택1] |
| 구직 준비도 | [상 / 중 / 하 중 택1] |
| 심리·정서 상태 | [관찰된 정서 수준 및 심리 상태 요약] |
| 시급성 판단 | [즉시 취업 가능 / 단기 준비 필요 / 중기 준비 필요 중 택1] |

- **입력 파일 기반 역량·경험 진단**: [구직자 이력 데이터(경험, 프로젝트, 성과)에 대한 다각적인 세부 분석 내용 - 3~4문장]
- **1회기 관찰 특성 기반 상담 타겟팅**: ${targetingText === "[미입력 — 상담사가 1회기 상담 후 직접 보완 필요]" ? `[미입력 — 상담사가 1회기 상담 후 직접 보완 필요]` : `[1회기 관찰 데이터에 기반한 성향, 태도, 피드백 수용성에 대한 심층 타겟팅 분석 내용 - 3~4문장]`}

---

## 2. 최적화된 상담 전략 및 회기 로드맵

- **총 목표 회기**: [총 설정된 회기 수, 예: 6회기 또는 8회기]회기 (권장 간격: [주 1회 / 격주 1회 중 권장사항])
- **회기 수 설정 근거**: [구직 준비도, 직무 역량 성숙도, 취업 장벽 등을 결합한 구체적 설정 근거 및 합리적 이유 설명]
- **전략 방향**: [버전 A와 버전 B 중 초기 세션에 우선 적용할 메인 버전명과 그 정교한 이유 및 상황별 하이브리드 적용안]
- **전체 프로세스 요약**:

| 단계 | 회기 | 핵심 목표 |
|---|---|---|
| 진단 | 1회기 | [1회기 목표] |
| 전략 수립 | [전략수립 회기 범위, 예: 2~3회기] | [전략 수립 목표] |
| 실행·훈련 | [실행훈련 회기 범위, 예: 4~6회기] | [실행 및 훈련 목표] |
| 마무리·점검 | [마무리회기 범위, 예: 7~8회기] | [마지막 회기들 목표] |

---

## 3. 회기별 상세 컨설팅 가이드

*(설정된 총 회기 수인 [X]회기까지 한 회기도 생략하지 말고 아래 구조를 완벽하게 작성하십시오. '...'이나 '생략'은 엄격히 차단합니다.)*

### [1회기] [회기명 작성]
**회기 목표**: [1회기 달성 타겟]

#### 컨설팅 가이드

**[버전 A: 역량 집중·행동 촉진형]**
- **상담 흐름**: [구체적 진행 절차와 화제 전환 시점]
- **핵심 질문 예시**:
  1. "[구어체 즉시 사용가능한 고성능 구직 역량 자극 질문 1]"
  2. "[구어체 즉시 사용가능한 고성능 구직 역량 자극 질문 2]"
  3. "[구어체 즉시 사용가능한 고성능 구직 역량 자극 질문 3]"
- **조언 방향**: [부여할 수 있는 구체적 과제, 탐색 액션플랜]

**[버전 B: 심리 지지·동기 부여형]**
- **상담 흐름**: [정서 공감과 라포 형성을 위한 단계적 흐름]
- **핵심 질문 예시**:
  1. "[구어체 즉시 사용가능한 정서 지지 질문 1]"
  2. "[구어체 즉시 사용가능한 정서 지지 질문 2]"
  3. "[구어체 즉시 사용가능한 정서 지지 질문 3]"
- **조언 방향**: [작은 성공 경험 설계, 칭찬 및 동기 유발 기법]

#### 컨설팅 포인트 및 주의사항

**[버전 A: 역량 집중·행동 촉진형]**
- **관찰 유의점**: [이 회기에서 상담사가 집중 포착할 내담자의 언어/비언어 역량 반응 및 신호]
- **피드백 팁**: [역량 피드백 시 거부감을 최소화하고 행동을 이끌어내는 전문 조언 스킬]
- **다음 회기 연결**: [이 회기 결과에서 다음 회기로 과제를 연계하는 인터페이스 설계]

**[버전 B: 심리 지지·동기 부여형]**
- **관찰 유의점**: [이 회기에서 나타날 수 있는 자존감 저하, 방어기제, 눈빛, 한숨 등의 정서 신호]
- **피드백 팁**: [강점을 지지해주고 동기를 훼손하지 않는 따뜻하고 힘이 되는 대화 스킬]
- **다음 회기 연결**: [부담 없는 수준으로 다음 상담 참여를 기약하는 연결 전략]

*(이 구조를 설정된 모든 회기(예: 1회기부터 총 회기수까지)에 대해 하나도 생략 없이 순차적으로 완벽하게 반복 작성해 주십시오)*

---

## 4. [MS Word 복사용] 국민취업지원제도 내담자 맞춤형 상담 전략 보고서

> **[Word 변환 안내]** 아래 내용을 전체 선택하여 Word에 붙여넣기 하세요. 마크다운 표는 붙여넣기 후 Word의 [삽입 → 표 → 텍스트를 표로 변환] 기능으로 서식을 적용하세요. 즉시 docx 파일로 생성이 필요한 경우 \"docx 파일로 만들어줘\"라고 요청하세요.

---

# 국민취업지원제도 내담자 맞춤형 상담 전략 보고서

| 항목 | 내용 |
|---|---|
| 내담자 명 | ${actualClientName} |
| 담당 상담사 | ${actualCounselorName} |
| 작성 일자 | ${actualDate} |
| 상담 유형 | 국민취업지원제도 [1유형 / 2유형 중 적절히 선택기입] |
| 총 예정 회기 | [총 회기수]회기 |

---

### 1. 내담자 파일 데이터 및 취업목표 분석 결과

| 분석 항목 | 세부 내용 |
|---|---|
| 학력 및 자격 | [학력 정보 및 보유 자격증 목록 요약] |
| 주요 경력·경험 | [핵심적인 일 경험 및 프로젝트 요약] |
| 핵심 직무 역량 | [구직자의 대표적인 직무 강점 및 보유 스킬] |
| 취업 목표 직무 | [선택 혹은 제안된 취업목표 직무] |
| 목표 산업·기업 규모 | [적합한 표적 산업군 및 추천 기업 규모] |
| 역량-목표 간 갭 | [보유 역량 대비 취업목표 달성을 위해 보완해야 할 요소들] |

[서술형 분석 내용: 내담자의 이력과 취업목표의 유기적 합치도를 분석하여 서술 - 약 200자 내외]

---

### 2. 1회기 관찰 특성 및 종합 상담 전략

| 관찰 항목 | 내용 |
|---|---|
| 심리·정서 상태 | [1회기 관찰된 내담자의 심리 정서 요약] |
| 구직 의지 수준 | [높음 / 보통 / 낮음 중 선택] |
| 피드백 수용도 | [수용적 / 중립 / 방어적 중 선택] |
| 행동 특성 | [면담 태도, 아이컨택, 발화량 등 구체적 특징] |
| 주요 취업 저해 요인 | [상담사 관점에서 도출한 핵심 구직 장벽] |

**종합 상담 전략 방향**: [버전 A와 B 중 초기 우선순위 설정의 근거, 두 전략 간의 전이/전환 시나리오 및 최적 컨설팅 경로 서술]

---

### 3. 최적화된 상담 회기별 수행 계획

*(실제 설정된 회기 수에 맞게 아래 테이블 행을 정확하게 전부 채워 작성하십시오. 한 행도 생략하지 마십시오.)*

| 회기 | 회기명 | 핵심 목표 | 주요 활동 | 산출물 |
|---|---|---|---|---|
| 1회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 2회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 3회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 4회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 5회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 6회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 7회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |
| 8회기 | [회기명] | [목표] | [상담 주요 액티비티] | [과제 또는 제출물] |

---

### 4. 회기별 컨설팅 핵심 가이드라인 요약

*(실제 회기 수에 맞게 모두 채워 마크다운 테이블을 생성하십시오)*

| 회기 | 버전 A 핵심 포인트 | 버전 B 핵심 포인트 |
|---|---|---|
| 1회기 | [버전 A의 1회기 핵심 메시지] | [버전 B의 1회기 핵심 메시지] |
| 2회기 | [버전 A의 2회기 핵심 메시지] | [버전 B의 2회기 핵심 메시지] |
| 3회기 | [버전 A의 3회기 핵심 메시지] | [버전 B의 3회기 핵심 메시지] |
| 4회기 | [버전 A의 4회기 핵심 메시지] | [버전 B의 4회기 핵심 메시지] |
| 5회기 | [버전 A의 5회기 핵심 메시지] | [버전 B의 5회기 핵심 메시지] |
| 6회기 | [버전 A의 6회기 핵심 메시지] | [버전 B의 6회기 핵심 메시지] |
| 7회기 | [버전 A의 7회기 핵심 메시지] | [버전 B의 7회기 핵심 메시지] |
| 8회기 | [버전 A의 8회기 핵심 메시지] | [버전 B의 8회기 핵심 메시지] |

---

### 5. 상담사 종합 의견 및 향후 모니터링 주안점

**종합 의견**: [내담자의 취업 의지, 직무 경쟁력, 정서 안정을 고려하여 상담사 시각에서 바라본 총평 및 취업 성공을 위한 성공적 안착을 위한 구체적 제언 - 3~5문장]

**향후 모니터링 주안점**:

| 모니터링 항목 | 점검 기준 | 점검 시점 |
|---|---|---|
| 구직활동 실천 여부 | [어떤 기준으로 행동 이행을 검증할 것인가] | [매 회기 전 / 사후 모니터링 시] |
| 심리·정서 변화 | [어떤 징후를 관찰하여 심리 안정을 평가할 것인가] | [상담 중 지속 관찰] |
| 역량 개발 진행 상황 | [직무 지식이나 자격 준비 등의 실시간 트래킹 기준] | [훈련 시작 시점 / 이행 보고서 제출 시] |
| 취업 목표 현실성 재검토 | [중간 성과 또는 시장 반응에 따른 조정 기준] | [수행계획 2차 점검 시] |

**위기 신호 및 대응 지침**: [내담자별로 상담 중단, 심리 위기(극단적 자책, 연락두절 등), 동기 급락 등의 징후가 나타날 경우 상담사가 즉시 취해야 할 프로페셔널한 대처 지침 및 협력 기관 연계 절차 상세 서술]

---
*(보고서 끝)`;

    // Request full report generation from Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.2, // Low temperature for high precision and layout consistency
      },
    });

    const reportText = response.text || "";

    return res.json({
      success: true,
      reportMarkdown: reportText,
      metadata: {
        clientName: actualClientName,
        counselorName: actualCounselorName,
        date: actualDate,
        goal: finalJobGoal,
        observation: finalObservation
      }
    });

  } catch (error: any) {
    console.error("Error analyzing consulting data:", error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Configure Vite middleware in development or static folder in production
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
