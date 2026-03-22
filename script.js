import { curriculumData } from "./curriculum.js";

const schoolLevelSelect = document.getElementById("schoolLevel");
const courseTypeSelect = document.getElementById("courseType");
const subjectSelect = document.getElementById("subject");
const unitSelect = document.getElementById("unit");
const conceptButtonsContainer = document.getElementById("conceptButtons");
const selectedConceptText = document.getElementById("selectedConceptText");

const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const resultBox = document.getElementById("result");

let selectedConcept = "";
let latestResultText = "";

const systemPrompt = `
너는 대한민국 고등학교 과학 교사다.

다음 원칙을 반드시 따른다:

[교육과정]
- 입력된 학교급, 과정, 과목, 단원, 핵심 개념을 엄격히 따른다.
- 해당 교육과정 범위를 초과하는 개념은 사용하지 않는다.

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
- 45분 내 수행 가능해야 한다.
- 학교 실험실 환경에서 실행 가능해야 한다.
- 안전해야 한다.

[표현 방식]
- 실험 도구는 기능 중심으로 설명한다.
- 특정 고급 장비에 의존하지 않는다.
- 실험 방법은 구체적이고 단계적으로 작성한다.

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

[추가 지시]
- 반드시 1번부터 10번까지 모든 항목을 빠짐없이 작성한다.
- 각 항목은 실제 수업에 바로 사용할 수 있도록 충분히 구체적으로 작성한다.
- 답변이 길어져도 중간에 요약하거나 생략하지 말고 끝까지 완성한다.
- 마크다운 기호(**, #, -)는 쓰지 말고 일반 텍스트로만 작성한다.
`;

function fillSelect(selectElement, items) {
  selectElement.innerHTML = "";

  items.forEach((item) => {
    const option = document.createElement("option");
    option.value = item;
    option.textContent = item;
    selectElement.appendChild(option);
  });
}

function getCourseTypes() {
  const schoolLevel = schoolLevelSelect.value;
  return Object.keys(curriculumData[schoolLevel] || {});
}

function getSubjects() {
  const schoolLevel = schoolLevelSelect.value;
  const courseType = courseTypeSelect.value;
  return Object.keys(curriculumData[schoolLevel]?.[courseType] || {});
}

function getUnits() {
  const schoolLevel = schoolLevelSelect.value;
  const courseType = courseTypeSelect.value;
  const subject = subjectSelect.value;
  return Object.keys(curriculumData[schoolLevel]?.[courseType]?.[subject] || {});
}

function getConcepts() {
  const schoolLevel = schoolLevelSelect.value;
  const courseType = courseTypeSelect.value;
  const subject = subjectSelect.value;
  const unit = unitSelect.value;
  return curriculumData[schoolLevel]?.[courseType]?.[subject]?.[unit] || [];
}

function renderConceptButtons() {
  const concepts = getConcepts();
  conceptButtonsContainer.innerHTML = "";
  selectedConcept = "";
  selectedConceptText.textContent = "선택된 개념 없음";

  concepts.forEach((concept) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = concept;
    button.className = "concept-button";

    button.addEventListener("click", () => {
      selectedConcept = concept;
      selectedConceptText.textContent = `선택됨: ${concept}`;

      const allButtons = conceptButtonsContainer.querySelectorAll(".concept-button");
      allButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
    });

    conceptButtonsContainer.appendChild(button);
  });
}

function updateUnits() {
  const units = getUnits();
  fillSelect(unitSelect, units);
  renderConceptButtons();
}

function updateSubjects() {
  const subjects = getSubjects();
  fillSelect(subjectSelect, subjects);
  updateUnits();
}

function updateCourseTypes() {
  const courseTypes = getCourseTypes();
  fillSelect(courseTypeSelect, courseTypes);
  updateSubjects();
}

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

function buildUserPrompt() {
  const schoolLevel = schoolLevelSelect.value;
  const courseType = courseTypeSelect.value;
  const subject = subjectSelect.value;
  const unit = unitSelect.value;

  return `학교급: ${schoolLevel}
과정: ${courseType}
과목: ${subject}
단원: ${unit}
핵심 개념: ${selectedConcept}

위 조건에 맞는 고등학교 물리 실험 설계안을 작성하라.
반드시 1번부터 10번까지 모든 항목을 순서대로 완성하라.`;
}

async function generateExperiment() {
  if (!selectedConcept) {
    resultBox.classList.remove("loading", "error");
    resultBox.classList.add("error");
    resultBox.textContent = "핵심 개념 버튼을 하나 선택해주세요.";
    return;
  }

  setLoading(true);
  downloadBtn.disabled = true;

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        systemPrompt,
        userPrompt: buildUserPrompt()
      })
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
    type: "application/msword"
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

function init() {
  fillSelect(schoolLevelSelect, Object.keys(curriculumData));
  updateCourseTypes();

  schoolLevelSelect.addEventListener("change", updateCourseTypes);
  courseTypeSelect.addEventListener("change", updateSubjects);
  subjectSelect.addEventListener("change", updateUnits);
  unitSelect.addEventListener("change", renderConceptButtons);

  generateBtn.addEventListener("click", generateExperiment);
  downloadBtn.addEventListener("click", downloadAsWord);
}

init();