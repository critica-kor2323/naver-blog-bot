"use client";

import { useState, useRef } from "react";
import { PenSquare, FileText, CheckCircle2, ChevronRight, Copy, Image as ImageIcon, ArrowLeft, Eye } from "lucide-react";

type Topic = {
  id: number;
  category: string;
  title: string;
  summary: string;
  images: string[];
};

const MOCK_TOPICS: Topic[] = [
  {
    id: 1,
    category: "🏛 정치/시사",
    title: "중동 전쟁 위기가 내 대출이자와 밥 물가에 미치는 소름 돋는 영향",
    summary: "중동 정세의 긴장감이 나의 주식 계좌와 생활 물가에 어떤 나비효과를 가져오는지 분석",
    images: ["/images/topic1_1.png", "/images/topic1_1.png", "/images/topic1_1.png"]
  },
  {
    id: 2,
    category: "🏛 정치/시사",
    title: "내년 지방선거 벌써 난리 났다? 여야 공천 룰 싸움과 벼랑 끝 보수 진영",
    summary: "내년 지방선거를 앞두고 여야의 내부 계파 갈등, 공천 지분 싸움, 지지율 격차의 원인 분석",
    images: ["/images/topic2_1.png", "/images/topic2_1.png", "/images/topic2_1.png"]
  },
  {
    id: 3,
    category: "✈️ 여행/트렌드",
    title: "연차 1도 안 쓰고 다녀오는 '48시간 초단기 여행' (ft. 중국, 일본 소도시)",
    summary: "휴가 날리기 아까운 직장인들을 위한 새로운 대세 트렌드인 무연차 주말 초단기 여행 가이드",
    images: ["/images/topic3_1.png", "/images/topic3_1.png", "/images/topic3_1.png"]
  },
];

export default function Dashboard() {
  // 상태 관리
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [viewingPostId, setViewingPostId] = useState<number | null>(null); // null이면 메인 리스트 뷰, id가 있으면 상세 뷰
  
  const contentRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async (topicId: number) => {
    setGeneratingId(topicId);

    const topic = MOCK_TOPICS.find((t) => t.id === topicId);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json();
      
      // 생성 완료 시 해당 주제의 draft를 저장
      setDrafts(prev => ({ ...prev, [topicId]: data.draft }));
      alert("글 작성이 완료되었습니다! '작성글보기' 아이콘을 클릭하여 확인하세요.");
      
    } catch (error) {
      console.error(error);
      alert("글 작성 중 오류가 발생했습니다.");
    } finally {
      setGeneratingId(null);
    }
  };

  const copyRichTextToClipboard = () => {
    if (contentRef.current) {
      const range = document.createRange();
      range.selectNodeContents(contentRef.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);

      try {
        document.execCommand("copy");
        alert("✔️ 서식(글자 색상, 굵기 등)이 완벽하게 클립보드에 복사되었습니다.\\n네이버 블로그 웹사이트로 이동하셔서 [글쓰기] 창에 붙여넣기(Cmd+V) 하세요!");
      } catch (err) {
        console.error("복사 실패:", err);
        alert("복사에 실패했습니다.");
      }
      
      selection?.removeAllRanges();
    }
  };

  const handleViewPost = (topicId: number) => {
    setViewingPostId(topicId);
    window.scrollTo(0, 0); // 새 페이지처럼 최상단으로 이동
  };

  const handleGoBack = () => {
    setViewingPostId(null);
    window.scrollTo(0, 0);
  };

  // 상세 페이지 뷰 렌더링
  if (viewingPostId !== null) {
    const activeTopic = MOCK_TOPICS.find(t => t.id === viewingPostId);
    const draftHTML = drafts[viewingPostId];

    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-20 animate-in fade-in duration-300">
        <header className="bg-white shadow-sm sticky top-0 z-10 border-b">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <button 
              onClick={handleGoBack}
              className="flex items-center gap-2 text-gray-700 hover:text-blue-600 font-bold transition-colors"
            >
              <ArrowLeft size={20} />
              목록으로 돌아가기
            </button>
            <div className="text-sm font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
              {activeTopic?.category}
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-6 mt-8">
          <section className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
            <div className="bg-gray-900 px-8 py-5 flex items-center justify-between flex-wrap gap-4">
              <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                <FileText className="text-blue-400" />
                완성된 블로그 포스팅
              </h2>
              {/* 상단 복사하기 아이콘/버튼 */}
              <button
                onClick={copyRichTextToClipboard}
                className="flex items-center gap-2 text-sm bg-blue-500 hover:bg-blue-600 focus:ring-4 focus:ring-blue-300 text-white py-2.5 px-6 rounded-xl font-bold transition-all shadow-md active:scale-95"
              >
                <Copy size={18} />
                글 복사하기 (단축키용)
              </button>
            </div>

            <div className="p-8 pb-12">
              <div 
                className="bg-white rounded-xl font-sans"
                ref={contentRef}
                dangerouslySetInnerHTML={{ __html: draftHTML }}
              />
            </div>
          </section>
        </main>
      </div>
    );
  }

  // 메인 리스트 뷰 렌더링
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans pb-20 animate-in fade-in zoom-in-95 duration-300">
      <header className="bg-white shadow-sm sticky top-0 z-10 border-b">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-600 font-bold text-xl tracking-tight">
            <CheckCircle2 size={24} />
            AutoBlog Curation ⚡️
          </div>
          <div className="text-sm text-gray-500 font-medium whitespace-nowrap">매일 오전 10시 업데이트</div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-8 space-y-10">
        <section>
          <div className="mb-6 flex flex-col gap-1">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
              오늘의 추천 포스팅 소재 📝
            </h2>
            <p className="text-gray-500">주제를 골라 작성요청을 누른 후, 생성된 글은 '작성글보기'를 눌러 별도 페이지에서 확인하세요.</p>
          </div>

          <div className="grid gap-6 md:grid-cols-1">
            {MOCK_TOPICS.map((topic) => {
              const isProcessing = generatingId === topic.id;
              const hasDraft = !!drafts[topic.id];

              return (
                <div
                  key={topic.id}
                  className="bg-white rounded-3xl p-6 md:p-8 border-2 border-gray-100 hover:border-blue-200 hover:shadow-md transition-all duration-200 shadow-sm overflow-hidden"
                >
                  <div className="flex flex-col gap-5">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                      <div className="flex-1 min-w-[280px]">
                        <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full mb-3">
                          {topic.category}
                        </span>
                        <h3 className="text-xl font-bold mb-2 leading-snug">{topic.title}</h3>
                        <p className="text-gray-600 text-sm">{topic.summary}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {topic.images.map((imgSrc, idx) => (
                        <div key={idx} className="relative aspect-video bg-gray-100 rounded-xl overflow-hidden border border-gray-200 group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={imgSrc} 
                            alt={`Thumbnail ${idx + 1}`}
                            className="object-cover w-full h-full transform transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center">
                            <ImageIcon className="text-white opacity-0 group-hover:opacity-100" size={20} />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 mt-2 border-t pt-5">
                      {/* 1. 작성요청 버튼 */}
                      <button
                        onClick={() => handleGenerate(topic.id)}
                        disabled={isProcessing}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-sm active:scale-95
                          ${hasDraft ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200" : "bg-gray-900 hover:bg-gray-800 text-white"} 
                          ${isProcessing ? "opacity-75 cursor-wait" : ""}`}
                      >
                        {isProcessing ? (
                          <span className="animate-pulse flex items-center gap-2">
                             <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                             AI 작성 중...
                          </span>
                        ) : (
                          <>
                            {hasDraft ? <CheckCircle2 size={18} /> : <PenSquare size={18} />}
                            {hasDraft ? "다시 작성요청" : "AI 포스팅 작성요청"}
                          </>
                        )}
                      </button>

                      {/* 2. 작성글보기 아이콘/버튼 (작성 완료시에만 노출) */}
                      {hasDraft && (
                        <button
                          onClick={() => handleViewPost(topic.id)}
                          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95 animate-in slide-in-from-right-4 zoom-in-95"
                        >
                          <Eye size={18} />
                          작성글 보기
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
