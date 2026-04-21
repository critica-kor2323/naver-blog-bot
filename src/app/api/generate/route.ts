import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    
    let generatedHTML = "";

    // 1. Gemini API 키가 존재하는지 확인 (실제 연동 모드)
    if (apiKey && apiKey !== "YOUR_GEMINI_API_KEY_HERE") {
      const genAI = new GoogleGenerativeAI(apiKey);
      // 비용 대비 성능이 가장 뛰어나고 빠른 gemini-1.5-flash 모델 적용
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const systemPrompt = `당신은 네이버 블로그를 운영하는 마케팅 전문가이자 최고의 파워블로거 작가입니다. 
다음 제공된 [주제 요약]을 바탕으로 완벽한 블로그 포스트 초안을 작성하세요.

주제 카테고리: ${topic.category}
주요 핫이슈 제목: ${topic.title}
이슈 요약 데이터: ${topic.summary}

아래 [절대 규칙 8가지]를 반드시 지켜서 "네이버 스마트에디터에 즉시 복사/붙여넣기 할 수 있는 완벽한 HTML 소스코드 형식"으로 반환하세요.
마크다운 백틱(\`\`\`)은 절대 포함하지 말고, 오직 HTML 화면 결과물만 <div style="font-family: sans-serif; line-height: 1.8; color: #222;"> 로 전체를 묶어서 출력하세요.

[절대 규칙 8가지]
1. 글 작성에 필요한 검색이 잘되는 키워드(SEO)를 반드시 3개 이상 선정하여 서론에 명시할 것.
2. 선정된 키워드는 반드시 제공되는 HTML <h2> 블로그 제목 태그 안에 적절히 반영되어야 함.
3. 글은 반드시 두괄식으로 작성할 것. 글 맨 앞에 박스 디자인을 만들고 3줄 이내로 해당 글의 주요 내용을 눈에 띄게 요약해 줄 것.
4. 글과 관련된 가상의 사진이 3개 정도 들어갈 수 있도록 <div style="text-align: center; border: 1px dashed #ccc; padding: 20px; background: #eee; margin: 20px 0;">📷 [사진 삽입 위치] : 어떤 사진을 구해서 넣을지 추천</div> 형태의 영역 3곳을 문맥 중간중간에 위치시킬 것. (필요 시 출처 표시 작게 기입)
5. 글의 길이는 글자수 1만 자를 넘지 않도록 하고, 문장은 길지 않고 간단명료하게 두괄식 위주로 전개할 것.
6. [가장 중요] 글 본문 내용 중에도 1번에서 선정한 키워드가 포함될 경우, 반드시 HTML <span style="color: #ff4757; font-weight: bold;">키워드</span> 문법을 사용하여 글자 색상을 달리해 확실히 강조할 것.
7. 글 맨 마지막에 관련된 모음 해시태그(#) 꾸러미를 추가할 것.
8. 글의 맨 마지막 영역에 내 블로그의 이전 연관 글 링크 추천 공간을 만들어, 어그로를 끄는 추천 제목과 가짜 링크(<a> 태그 활용) 2개 정도를 리스트업 해 줄 것.`;

      console.log("🚀 구글 제미나이(Gemini)에 블로그 작성 요청 중...");
      const result = await model.generateContent(systemPrompt);
      const rawText = result.response.text();
      // 혹시 모를 마크다운 백틱 제거
      generatedHTML = rawText.replace(/```html/g, "").replace(/```/g, "").trim();
      
    } else {
      // 2. 키가 없을 경우 시뮬레이션(Mock) 모드 가동
      console.log("⚠️ 제미나이 API 키가 없습니다. Mock 모드로 2초간 시뮬레이션 합니다.");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const kw1 = "경제 위기";
      const kw2 = "생활 물가";
      const kw3 = "대출 금리";

      generatedHTML = `
<div style="font-family: 'Malgun Gothic', sans-serif; line-height: 1.8; color: #222; font-size: 15px;">
  <div style="background-color: #f0f4f8; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
    <strong>🎯 선정된 메인 키워드 (3개 이상)</strong><br />
    👉 <span style="color: #ff4757; font-weight: bold;">${kw1}</span>, <span style="color: #ff4757; font-weight: bold;">${kw2}</span>, <span style="color: #ff4757; font-weight: bold;">${kw3}</span>
  </div>

  <h2 style="font-size: 24px; border-bottom: 2px solid #2f3640; padding-bottom: 10px; margin-bottom: 20px;">
    🔥 [작성 제목]: 중동발 <span style="color: #ff4757; font-weight: bold;">${kw1}</span>, 내 <span style="color: #ff4757; font-weight: bold;">${kw2}</span>와 <span style="color: #ff4757; font-weight: bold;">${kw3}</span>는 안전할까?
  </h2>

  <div style="border-left: 5px solid #2ed573; padding: 10px 15px; background-color: #f1fdf6; margin-bottom: 30px;">
    <strong>💡 한 눈에 보는 3줄 핵심 요약</strong><br />
    1. 최근 중동 긴장감 고조로 인해 글로벌 <span style="color: #2e86de; font-weight: bold;">${kw1}</span> 공포가 다시 커지고 있습니다.<br />
    2. 환율과 유가 급등은 곧바로 국내 밥상 <span style="color: #2e86de; font-weight: bold;">${kw2}</span> 상승으로 직접적인 타격을 주고 있습니다.<br />
    3. 내 집 마련과 가계부를 위협하는 <span style="color: #2e86de; font-weight: bold;">${kw3}</span> 변동성에 대비하는 체계적 대처법.
  </div>

  <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #ededed; color: #777; border-radius: 10px; border: 1px dashed #ccc;">
    📷 <strong>[사진 삽입 위치 1] : 불안한 국제 증시 차트 사진</strong>
  </div>

  <p>안녕하세요! 요즘 뉴스를 틀면 하루가 멀다 하고 터지는 중동 정세 뉴스 때문에 마음이 답답하시죠? 먼 나라 이야기 같지만, 이는 결국 한국의 <span style="color: #2e86de; font-weight: bold;">${kw1}</span>로 직결되는 거대한 나비효과입니다.</p>
  <p>당장 마트에만 가봐도 체감되는 <span style="color: #2e86de; font-weight: bold;">${kw2}</span>의 압박감은 정말 상상을 초월하는데요. 과일 하나 집어 들기도 무서운 요즘, 이 글로벌 이슈가 내 지갑에 정확히 어떤 영향을 미치는지 짧고 굵게 살펴보겠습니다.</p>

  <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #ededed; color: #777; border-radius: 10px; border: 1px dashed #ccc;">
    📷 <strong>[사진 삽입 2] : 마트에서 걱정하는 소비자 사진</strong>
  </div>

  <h3 style="font-size: 18px; margin-top: 25px; margin-bottom: 10px; color: #2f3640;">📌 계속 치솟는 대출 부담</h3>
  <p>가장 큰 걱정거리는 역시 <span style="color: #2e86de; font-weight: bold;">${kw3}</span>입니다. 미 연준의 금리 인하 기대감이 후퇴하면서 영끌족들의 한숨이 깊어지고 있습니다.</p>

  <div style="text-align: center; margin: 30px 0; padding: 20px; background-color: #ededed; color: #777; border-radius: 10px; border: 1px dashed #ccc;">
    📷 <strong>[사진 삽입 3] : 항구의 컨테이너 전경 사진</strong>
  </div>

  <p>이 위기를 자산 재편의 기회로 삼을 것인지는 여러분의 선택에 달려있습니다!</p>

  <div style="margin-top: 40px; padding: 20px; border: 1px solid #dfe4ea; border-radius: 10px;">
    <strong>🔗 함께 읽으면 도움이 되는 이전 글</strong><br />
    👉 <a href="#" style="color: #1e90ff; text-decoration: none;">2026년 하반기 부동산 전망, 지금 집 사도 될까?</a><br />
    👉 <a href="#" style="color: #1e90ff; text-decoration: none;">내 대출 갈아타기 3가지 핵심 단계</a>
  </div>

  <div style="margin-top: 30px; font-weight: bold; color: #57606f;">
    #블로그자동화 #서로이웃환영 #경제분석 #중동정세 #${kw1.replace(/ /g, '')} #${kw2.replace(/ /g, '')} #${kw3.replace(/ /g, '')} #재테크
  </div>
</div>`;
    }

    // -------------------------------------------------------------
    // 로컬 백업 기능 유지 (myblog 디렉토리)
    // -------------------------------------------------------------
    const today = new Date();
    today.setHours(today.getHours() + 9); 
    const dateString = today.toISOString().split("T")[0]; 

    const dirPath = path.join(process.cwd(), "myblog", dateString);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const safeTitle = topic.title.replace(/[^\w가-힣]/g, "_").substring(0, 15);
    const fileName = `subject${topic.id}_${safeTitle}.html`;
    const filePath = path.join(dirPath, fileName);

    const fullHTMLFileContent = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${topic.title}</title>
</head>
<body style="background-color: #f7f9fa; padding: 40px; margin: 0; display: flex; justify-content: center;">
  <div style="background-color: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); max-width: 800px; width: 100%;">
    <div style="margin-bottom: 20px; font-size: 13px; color: #888;">
      API: ${apiKey && apiKey !== "YOUR_GEMINI_API_KEY_HERE" ? 'Google Gemini 1.5' : 'Mock Simulator'} | 생성일시: ${new Date().toLocaleString('ko-KR')}
    </div>
    ${generatedHTML}
  </div>
</body>
</html>`;

    // 파일 저장
    fs.writeFileSync(filePath, fullHTMLFileContent, "utf-8");

    return NextResponse.json({ draft: generatedHTML, savedPath: filePath });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate draft" },
      { status: 500 }
    );
  }
}
