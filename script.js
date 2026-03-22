// HTML 요소 가져오기
const gradeSelect = document.getElementById("grade");
const unitInput = document.getElementById("unit");
const generateBtn = document.getElementById("generateBtn");
const resultBox = document.getElementById("result");

// Gemini API 키를 여기에 입력하세요.
const API_KEY = "AIzaSyA5Rm4rZI59CzPikhFkj9cV0Ac3vNHKS_k";

// 시스템 프롬프트: AI가 어떤 기준으로 답해야 하는지 정하는 역할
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
- 실험 도구는 기능 중심으로 설명한다 (예: "전류 측정 도구")
- 특정 고급 장비에 의존하지 않는다
- 실험 방법은 구체적, 단계적으로 작성한다

[수학 수준]
- 고1: 비례, 1차 관계, 기본 그래프
- 고2: 간단한 식, 보존 개념
- 고3: 정성적 모델 설명 가능

[출력 형식]
반드시 아래 구조로 작성한다:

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
다음 원칙을 반드시 만족하도록 실험을 설계한다:

1. 모든 측정은 학생이 직접 수행 가능한 방식이어야 하며,
   각 데이터는 명확한 시작과 끝이 있는 단일 사건으로 정의되어야 한다.

2. 실험에서 생성되는 현상은 동일한 조건에서 반복할 때
   유사한 결과가 재현될 수 있도록 안정적으로 발생해야 한다.

3. 측정 대상 현상은 사람이 임의로 조작하는 방식이 아니라,
   일정한 조건에서 동일하게 생성되도록 설계해야 한다.

4. 실험은 단순한 현상 확인이 아니라,
   독립변인을 변화시키며 종속변인의 변화를 비교할 수 있도록 설계해야 한다.

5. 측정 대상은 학생이 눈으로 식별 가능하고,
   도구를 이용해 물리적으로 구분하여 측정할 수 있어야 한다.
`.trim();

// 사용자 입력을 바탕으로 userPrompt 문자열 만들기
function makeUserPrompt(grade, unit) {
  return `학년: ${grade}\n단원: ${unit}`;
}

// 버튼 클릭 시 실행되는 함수
async function generateExperiment() {
  const grade = gradeSelect.value;
  const unit = unitInput.value.trim();

  // 단원을 입력하지 않았을 때
  if (!unit) {
    resultBox.textContent = "단원을 입력해 주세요.";
    return;
  }

  // API 키를 아직 바꾸지 않았을 때
  if (API_KEY === "YOUR_API_KEY") {
    resultBox.textContent = "script.js의 YOUR_API_KEY를 실제 Gemini API 키로 바꿔 주세요.";
    return;
  }

  const userPrompt = makeUserPrompt(grade, unit);

  // 사용자에게 로딩 중임을 표시
  resultBox.textContent = "실험 설계 생성 중입니다...";

  try {
    // Gemini API 호출
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\n${userPrompt}`
                }
              ]
            }
          ]
        })
      }
    );

    // 응답이 실패했을 때 에러 처리
    if (!response.ok) {
      throw new Error("API 요청에 실패했습니다.");
    }

    const data = await response.json();

    // Gemini 응답 텍스트 추출
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    // 결과 출력
    resultBox.textContent = text || "응답 결과가 없습니다.";
  } catch (error) {
    resultBox.textContent = `오류가 발생했습니다: ${error.message}`;
  }
}

// 버튼 클릭 이벤트 연결
generateBtn.addEventListener("click", generateExperiment);
