const gradeSelect = document.getElementById("grade");
const unitInput = document.getElementById("unit");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resultBox = document.getElementById("result");

let latestResultText = "";

const systemPrompt = `
너는 대한민국 고등학교 과학 교사다.

다음 원칙을 반드시 따른다:

[교육과정]
- 입력된 학년 수준을 엄격히 따른다.
- 해당 학년을 초과하는 개념은 사용하지 않는다.

[과학적 정확성]
- 모든 설명은 과학적으로 정확해야 한다.
- 측정 불가능한 실험은 생성하지 않는다.
- 결과 해석은 반드시 데이터 기반으로 한다.

[탐구 구조]
모든 실험은 다음 구조를 따른다:
1. 독립변인 설정
2. 종속변인 측정
3. 통제변인 유지
4. 데이터 기반 결론 도출

[실험 조건]
- 45분 내 수행 가능해야 한다
- 학교 실험실 환경에서 실행 가능해야 한다
- 안전해야 한다

[표현 방식]
- 실험 도구는 기능 중심으로 설명한다
- 특정 고급 장비에 의존하지 않는다
- 실험 방법은 구체적이고 단계적으로 작성한다

[수학 수준]
- 고1: 비례, 1차 관계, 기본 그래프
- 고2: 간단한 식, 보존 개념
- 고3: 정성적 모델 설명 가능

[출력 형식]
반드시 아래 구조로 작성한다.

1. 실험 제목
2. 학습 목표
3. 핵심 개념
4. 실험 원리
5. 준비물 (기능 중심)
6. 실험 절차
7. 데이터 수집 방법
8. 결과 해석 방법
9. 오차 요인
10. 안전 유의사항

[실험 설계 원칙]
1. 모든 측정은 학생이 직접 수행 가능한 방식이어야 하며, 각 데이터는 명확한 시작과 끝이 있는 단일 사건이어야 한다.
2. 실험에서 생성되는 현상은 동일한 조건에서 반복할 때 유사한 결과가 재현될 수 있도록 안정적으로 발생해야 한다.
3. 측정 대상 현상은 사람이 임의로 조작하는 방식이 아니라, 일정한 조건에서 동일하게 생성되도록 설계해야 한다.
4. 실험은 단순한 현상 확인이 아니라, 독립변인을 변화시키며 종속변인의 변화를 비교할 수 있도록 설계해야 한다.
5. 측정 대상은 학생이 눈으로 식별 가능하고, 도구를 이용해 물리적으로 구분하여 측정할 수 있어야 한다.

중요:
- 마크다운 기호(**, #, -)를 쓰지 말고 일반 텍스트로만 작성한다.
- 각 항목은 읽기 쉽게 줄바꿈해서 작성한다.
`;

function setLoading(isLoading) {
  generateBtn.disabled = isLoading;
  if (isLoading) {
    resultBox.classList.remove("error");
    resultBox.classList.add("loading");
    resultBox.textContent = "실험 설계안을 생성하는 중입니다...";
  } else {
    resultBox.classList.remove("loading");
  }
}

function buildUserPrompt(grade, unit) {
  return `학년: ${grade}
단원: ${unit}`;
}

async function generateExperiment() {
  const grade = gradeSelect.value;
  const unit = unitInput.value.trim();

  if (!unit) {
    resultBox.classList.remove("loading", "error");
    resultBox.classList.add("error");
    resultBox.textContent = "단원을 입력해주세요.";
    return;
  }

  setLoading(true);
  downloadBtn.disabled = true;

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemPrompt,
        userPrompt: buildUserPrompt(grade, unit),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "서버 요청에 실패했습니다.");
    }

    latestResultText = data.result || "결과가 비어 있습니다.";
    resultBox.classList.remove("error");
    resultBox.textContent = latestResultText;
    downloadBtn.disabled = false;
  } catch (error) {
    resultBox.classList.remove("loading");
    resultBox.classList.add("error");
    resultBox.textContent = `오류가 발생했습니다: ${error.message}`;
  } finally {
    setLoading(false);
  }
}

function downloadAsWord() {
  if (!latestResultText) return;

  const htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>실험 설계안</title>
      <style>
        body { font-family: Malgun Gothic, Arial, sans-serif; line-height: 1.7; }
        h1 { font-size: 20pt; }
        p { font-size: 11pt; white-space: pre-wrap; }
      </style>
    </head>
    <body>
      <h1>AI 물리 실험 설계안</h1>
      <p>${latestResultText.replace(/\n/g, "<br>")}</p>
    </body>
    </html>
  `;

  const blob = new Blob(["\ufeff", htmlContent], {
    type: "application/msword",
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "physics_experiment_plan.doc";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

generateBtn.addEventListener("click", generateExperiment);
downloadBtn.addEventListener("click", downloadAsWord);