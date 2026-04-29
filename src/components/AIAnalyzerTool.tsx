import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  FileText, Users, ClipboardList, Search, 
  Send, Copy, Download, Loader2, Sparkles, AlertCircle, PlayCircle, Key
} from 'lucide-react';
import { streamAIAnalysis } from '../services/geminiService';
import { cn } from '../lib/utils';

const SYSTEM_PROMPTS = {
  spec: "당신은 건설 계약 및 시방서 전문 분석가입니다. 건설 용어와 법적/기술적 맥락에 매우 정통합니다. 주어진 텍스트에서 분석 요청에 따라 핵심 정보를 추출하고, 리스크를 식별하며 전문적인 견해를 마크다운 형식으로 제공하세요.",
  meeting: "당신은 건설 프로젝트 회의록 전문 작성자입니다. 복잡한 논의 사안에서 결정사항, 조치사항, 미결이슈를 정확히 가려내어 기업 표준 양식의 깔끔한 회의록으로 정리하세요.",
  rfi: "당신은 건설사업관리(현장소장/감리단) 문서 작성 전문가입니다. 구체적인 공사 현장 상황을 바탕으로 기술적으로 명확하고 행정적으로 타당한 RFI(질의서) 또는 공문 초안을 마크다운으로 작성하세요. 정중하면서도 전문적인 어조를 유지하세요.",
  tech: "당신은 노련한 건설기술 심사역입니다. 시공성, 안전성, 경제성, 유지관리성이라는 4대 관점을 중심으로 기술적 내용을 검토하고 실질적인 개선안이나 실행 가능한 의견을 제시하세요."
};

const EXAMPLES = {
  spec: "제5장 철근콘크리트공사\n5.1 재료: 시멘트는 KSL 5201 규격에 적합한 보통 포틀랜드 시멘트를 사용하여야 하며, 골재는 세척사 및 25mm 쇄석을 사용한다. 배합설계 승인은 타설 14일 전까지 완료되어야 한다.\n\n[분석 요청: 주요 일정 및 품질 관리 항목 추출]",
  meeting: "2024년 4월 25일 주간동정회의\n- 창호 공사 업체 선정 건: 최저가 낙찰제로 '한진창호' 선정 완료 (5/1 계약 예정)\n- 장마철 대비 배수시설 점검: 이번 주 금요일까지 전 구역 배수로 확보 (담당: 홍길동 과장)\n- 설계 변경에 따른 공기 연장: 발주처에서 10일 연장 긍정적 검토 중이나 정식 공문 미수령.",
  rfi: "상황: 지하 2층 터파기 중 설계도서에 없는 암반층(연암) 발견. \n유형: 변경요청\n수신: 건축설계사무소\n내용: 암판정에 따른 터파기 공법 변경 및 그에 따른 공사비/공기 검토 요청",
  tech: "내용: 지하주차장 상부 슬래브 타설 시 무량판 구조 대신 하프 PC 슬래브 공법 적용 검토. \n관점: 시공 속도 및 가설 지주(동바리) 최소화 관점 위주."
};

type TabId = 'spec' | 'meeting' | 'rfi' | 'tech';

export const AIAnalyzerTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('spec');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState(process.env.GEMINI_API_KEY || '');
  const [showKeyField, setShowKeyField] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [result]);

  const runAnalysis = async () => {
    if (!apiKey) {
      alert("API 키를 입력해주세요.");
      return;
    }
    if (!inputText.trim()) {
      alert("분석할 내용을 입력해주세요.");
      return;
    }

    setIsLoading(true);
    setResult('');

    try {
      const systemPrompt = SYSTEM_PROMPTS[activeTab];
      const stream = streamAIAnalysis(apiKey, systemPrompt, inputText);

      for await (const chunk of stream) {
        setResult(prev => prev + chunk);
      }
    } catch (error: any) {
      setResult(`### ❌ 오류 발생\n${error.message || '분석 중 기술적인 문제가 발생했습니다. API 키를 확인하시거나 잠시 후 다시 시도해주세요.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    alert('결과가 클립보드에 복사되었습니다.');
  };

  const downloadText = () => {
    const element = document.createElement("a");
    const file = new Blob([result], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `건설AI분석결과_${activeTab}_${new Date().toISOString().slice(0,10)}.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const loadExample = () => {
    setInputText(EXAMPLES[activeTab]);
  };

  const tabs: {id: TabId, label: string, icon: any}[] = [
    { id: 'spec', label: '시방서/계약서 분석', icon: FileText },
    { id: 'meeting', label: '회의록 정리', icon: Users },
    { id: 'rfi', label: 'RFI/공문 작성', icon: ClipboardList },
    { id: 'tech', label: '기술 검토 지원', icon: Search },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          🏗️ 건설 문서 AI 분석기
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Powered by Gemini</span>
        </h2>
        
        <div className="flex items-center gap-2">
          {showKeyField ? (
            <div className="flex items-center gap-2 animate-in slide-in-from-right-2 duration-300">
              <input 
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Gemini API Key"
                className="input-field py-1 text-sm w-48"
              />
              <button onClick={() => setShowKeyField(false)} className="text-xs text-slate-500 hover:text-primary">저장</button>
            </div>
          ) : (
            <button 
              onClick={() => setShowKeyField(true)}
              className="text-slate-400 hover:text-primary flex items-center gap-1 text-sm transition-colors"
            >
              <Key size={14} /> {apiKey ? 'API 키 등록됨' : 'API 키 필요'}
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setInputText('');
                setResult('');
              }}
              className={cn(
                "flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap",
                activeTab === tab.id 
                  ? "border-primary text-primary bg-blue-50/50" 
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              )}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-320px)] min-h-[500px]">
        {/* Input Area */}
        <div className="card flex flex-col">
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <span className="text-sm font-bold text-slate-700">입력 텍스트</span>
            <button 
              onClick={loadExample}
              className="text-xs text-primary hover:underline flex items-center gap-1"
            >
              <PlayCircle size={14} /> 예시 불러오기
            </button>
          </div>
          <textarea
            className="flex-1 p-4 outline-none resize-none text-slate-700 leading-relaxed font-sans"
            placeholder={`${tabs.find(t => t.id === activeTab)?.label}을 위해 내용을 입력하세요...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <button 
              onClick={runAnalysis}
              disabled={isLoading || !inputText.trim()}
              className="btn-primary flex items-center gap-2 group"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} className="group-hover:translate-x-1 transition-transform" />}
              AI 분석 시작
            </button>
          </div>
        </div>

        {/* Output Area */}
        <div className="card flex flex-col">
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-500" />
              <span className="text-sm font-bold text-slate-700">AI 분석 결과</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={copyToClipboard}
                disabled={!result || isLoading}
                className="p-1.5 text-slate-400 hover:text-primary disabled:opacity-30"
                title="복사하기"
              >
                <Copy size={16} />
              </button>
              <button 
                onClick={downloadText}
                disabled={!result || isLoading}
                className="p-1.5 text-slate-400 hover:text-primary disabled:opacity-30"
                title="다운로드"
              >
                <Download size={16} />
              </button>
            </div>
          </div>
          <div 
            ref={scrollRef}
            className="flex-1 p-6 overflow-y-auto bg-white prose prose-slate prose-blue max-w-none"
          >
            {result ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {result}
              </ReactMarkdown>
            ) : isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Loader2 size={40} className="animate-spin mb-4" />
                <p>AI가 문서를 정밀 분석 중입니다...</p>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300">
                <Sparkles size={48} className="mb-4 opacity-20" />
                <p>왼쪽 필드에 내용을 입력하고 <b>[분석 시작]</b> 버튼을 누르세요.</p>
              </div>
            )}
          </div>
          {isLoading && (
            <div className="px-4 py-2 bg-blue-50 text-blue-600 text-xs flex items-center gap-2">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
              실시간 응답 중...
            </div>
          )}
        </div>
      </div>
      
      <div className="flex gap-3 bg-blue-50 border border-blue-100 p-4 rounded-lg items-start">
        <AlertCircle className="text-blue-600 mt-0.5 shrink-0" size={18} />
        <p className="text-sm text-blue-800 leading-relaxed">
          <b>팁:</b> 특정 조항의 문제점을 찾고 싶다면 "이 내용에서 시공사에게 불리한 조항이 뭐야?"와 같이 구체적으로 요청해보세요.
          Gemini 1.5 Flash 모델이 실시간으로 답변을 생성합니다.
        </p>
      </div>
    </div>
  );
};
