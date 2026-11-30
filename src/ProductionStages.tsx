
import React, { useMemo, useState } from "react";
import "./ProductionStages.css";

type StageKey = "source" | "adaptation" | "script" | "assets" | "storyboard" | "generation" | "delivery";

type StageDefinition = {
  key: StageKey;
  name: string;
  subtitle: string;
  icon: string;
};

const stageDefinitions: StageDefinition[] = [
  { key: "source", name: "原著理解", subtitle: "导入原著，建立故事认知", icon: "◈" },
  { key: "adaptation", name: "改编规划", subtitle: "确定方向，规划故事结构", icon: "⌘" },
  { key: "script", name: "剧本创作", subtitle: "创作、编辑与管理剧本", icon: "▤" },
  { key: "assets", name: "视觉资产", subtitle: "建立角色、场景与道具资产", icon: "◇" },
  { key: "storyboard", name: "分镜生产", subtitle: "将剧本转化为镜头设计", icon: "▦" },
  { key: "generation", name: "视觉生成", subtitle: "生成与管理画面和视频", icon: "✳" },
  { key: "delivery", name: "审核交付", subtitle: "质量审核与成品交付", icon: "✓" },
];

const episodes = [
  { id: "ep01", name: "第 01 集", title: "雨夜来客", status: "已完成", words: 2860 },
  { id: "ep02", name: "第 02 集", title: "旧城迷局", status: "已完成", words: 3120 },
  { id: "ep03", name: "第 03 集", title: "长夜初醒", status: "创作中", words: 2480 },
  { id: "ep04", name: "第 04 集", title: "暗流涌动", status: "待开始", words: 0 },
];

const sourceChapters = [
  { name: "第一章 雨夜", detail: "主角登场 · 核心冲突建立", count: "3,240 字" },
  { name: "第二章 旧城", detail: "世界观展开 · 关键人物出现", count: "4,180 字" },
  { name: "第三章 来信", detail: "悬念推进 · 主线线索出现", count: "3,860 字" },
  { name: "第四章 暗巷", detail: "冲突升级 · 人物关系变化", count: "4,520 字" },
];

const characters = [
  { name: "沈知夜", role: "主角", description: "身世成谜的年轻调查者", color: "navy", version: "V3" },
  { name: "林晚", role: "重要角色", description: "掌握旧城秘密的记者", color: "rose", version: "V2" },
  { name: "顾长川", role: "对立角色", description: "旧城商会的实际掌控者", color: "olive", version: "V1" },
];

const scenes = [
  { name: "旧城街巷", type: "外景", description: "潮湿、狭窄、充满年代感" },
  { name: "旧书店", type: "内景", description: "木质陈设、暖色灯光" },
  { name: "天台", type: "外景", description: "城市夜景、冷色调" },
];

const props = [
  { name: "旧铜钥匙", description: "推动主线的重要线索道具", version: "V2" },
  { name: "黑色怀表", description: "角色随身物品", version: "V1" },
  { name: "匿名信件", description: "触发故事转折的关键物件", version: "V1" },
];

const shots = [
  { id: "S01", scene: "旧城街巷", size: "远景", camera: "缓慢推进", duration: "4s", description: "雨夜中的旧城街巷，远处一盏路灯闪烁" },
  { id: "S02", scene: "旧城街巷", size: "中景", camera: "跟随镜头", duration: "3s", description: "沈知夜撑伞走入街巷，脚步逐渐停下" },
  { id: "S03", scene: "旧书店", size: "特写", camera: "固定镜头", duration: "2s", description: "桌面上的旧铜钥匙被雨水打湿" },
  { id: "S04", scene: "旧书店", size: "近景", camera: "轻微推近", duration: "4s", description: "沈知夜拿起钥匙，神情发生变化" },
];

const mockJobs = [
  { id: "GEN-0281", type: "图片生成", object: "S01 · 旧城街巷", model: "Illustration Pro", status: "已完成", time: "09:32" },
  { id: "GEN-0280", type: "视频生成", object: "S02 · 人物入场", model: "Motion Studio", status: "运行中", time: "09:26" },
  { id: "GEN-0279", type: "图片生成", object: "沈知夜 · 角色设定", model: "Illustration Pro", status: "失败", time: "昨天 18:42" },
];

const reviews = [
  { id: "R-001", title: "角色形象一致性", target: "第 03 集 · 镜头 S04", level: "重要", status: "待处理" },
  { id: "R-002", title: "镜头衔接需要调整", target: "第 03 集 · 镜头 S08", level: "一般", status: "待处理" },
  { id: "R-003", title: "字幕安全区域检查", target: "第 02 集 · 成片", level: "提示", status: "已解决" },
];

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`ps-badge ${tone}`}>{children}</span>;
}

function Panel({
  title,
  eyebrow,
  action,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`ps-panel ${className}`}>
      <div className="ps-panel-head">
        <div>
          {eyebrow && <div className="ps-eyebrow">{eyebrow}</div>}
          <h3>{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ title, description, action, onAction }: { title: string; description: string; action?: string; onAction?: () => void }) {
  return (
    <div className="ps-empty">
      <div className="ps-empty-icon">◇</div>
      <b>{title}</b>
      <p>{description}</p>
      {action && <button className="ps-button primary" onClick={onAction}>{action}</button>}
    </div>
  );
}

type NavTarget = "business" | "capability" | "tasks";

export default function ProductionStages({
  stage = "source",
  projectName = "长夜行",
  isEmptyProject = false,
  onStageChange,
  onBack,
  onNavigate,
}: {
  stage?: StageKey;
  projectName?: string;
  isEmptyProject?: boolean;
  onStageChange?: (key: StageKey) => void;
  onBack?: () => void;
  onNavigate?: (target: NavTarget) => void;
}) {
  const setStage = (next: StageKey) => onStageChange?.(next);
  const [episode, setEpisode] = useState("ep03");
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [sourceFileName, setSourceFileName] = useState("");
  const [sourceAnalyzed, setSourceAnalyzed] = useState(false);
  const [assetTab, setAssetTab] = useState("角色");
  const [selectedAsset, setSelectedAsset] = useState("沈知夜");
  const [selectedShot, setSelectedShot] = useState("S01");
  const [selectedJob, setSelectedJob] = useState("GEN-0281");
  const [generationJobs, setGenerationJobs] = useState(() => isEmptyProject ? [] : [...mockJobs]);
  const [selectedReview, setSelectedReview] = useState("R-001");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [reviewStatuses, setReviewStatuses] = useState<Record<string, string>>(
    () => Object.fromEntries(reviews.map((item) => [item.id, item.status]))
  );
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("全部");
  const [notice, setNotice] = useState("");
  const [editorText, setEditorText] = useState(
    "场景：旧城街巷 · 夜 · 外\n\n雨水沿着屋檐不断落下。远处的路灯忽明忽暗。\n\n沈知夜撑着黑伞，缓缓走进巷子。他停下脚步，低头看向地面上的一封信。\n\n沈知夜（低声）：你还是来了。\n\n巷子深处，没有人回应。"
  );
  const [prompt, setPrompt] = useState(
    "电影感构图，雨夜中的旧城街巷，潮湿石板路，昏黄路灯，冷暖色调对比，东方悬疑氛围，精细环境细节"
  );
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("剧本生成 Skill · V1.2");
  const [selectedPrompt, setSelectedPrompt] = useState("剧本初稿生成 Prompt · V1.3");
  const [selectedProfile, setSelectedProfile] = useState("主文本生成 Profile · V3");
  const [showAdvancedExecution, setShowAdvancedExecution] = useState(false);
  const [adaptationTab, setAdaptationTab] = useState("改编定位");
  const [adaptationDirection, setAdaptationDirection] = useState("保留原著悬疑主线与人物关系，以更紧凑的视觉叙事强化开篇冲突，突出主角的身份谜团。");
  const [adaptationGenre, setAdaptationGenre] = useState("东方悬疑 · 奇幻");
  const [adaptationAudience, setAdaptationAudience] = useState("18–35 岁泛二次元用户");
  const [adaptationFormat, setAdaptationFormat] = useState("竖屏动态漫");
  const [adaptationTargetCount, setAdaptationTargetCount] = useState("24");
  const [adaptationEpisodes, setAdaptationEpisodes] = useState(() => isEmptyProject ? [] : [
    { id: "ad-01", title: "雨夜来客", event: "主角收到匿名信件", hook: "门后出现陌生人", status: "已确认" },
    { id: "ad-02", title: "旧城迷局", event: "调查旧城失踪事件", hook: "线索指向旧书店", status: "已确认" },
    { id: "ad-03", title: "长夜初醒", event: "发现钥匙隐藏秘密", hook: "信件署名竟是自己", status: "待确认" },
    { id: "ad-04", title: "暗流涌动", event: "对立人物正式登场", hook: "身份被当面揭穿", status: "草稿" },
  ]);
  const [selectedAdaptationEpisode, setSelectedAdaptationEpisode] = useState("ad-01");
  const [adaptationVersion, setAdaptationVersion] = useState(2);
  const [adaptationSaved, setAdaptationSaved] = useState(true);
  const [adaptationConfirmed, setAdaptationConfirmed] = useState(false);
  const [customAssets, setCustomAssets] = useState<Array<{ name: string; type: string; description: string; version: string }>>([]);
  const [assetDescriptions, setAssetDescriptions] = useState<Record<string, string>>({});
  const [assetDraftName, setAssetDraftName] = useState("");
  const [assetDraftDescription, setAssetDraftDescription] = useState("");
  const [showAssetCreate, setShowAssetCreate] = useState(false);
  const [assetVersion, setAssetVersion] = useState(2);
  const [storyboardShots, setStoryboardShots] = useState(() => isEmptyProject ? [] : [...shots]);
  const [storyboardSaved, setStoryboardSaved] = useState(true);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [deliveryChecklist, setDeliveryChecklist] = useState<boolean[]>(() => isEmptyProject ? [false, false, false, false, false, false] : [true, true, true, true, false, true]);
  const [deliveryVersions, setDeliveryVersions] = useState<Array<{ version: number; createdAt: string; status: string; note: string }>>([]);
  const [deliveryNote, setDeliveryNote] = useState("");
  const [deliveryTab, setDeliveryTab] = useState("审核问题");

  const current = stageDefinitions.find((item) => item.key === stage)!;
  const scriptEpisodeRows = adaptationEpisodes.length
    ? adaptationEpisodes.map((item, index) => ({ id: `ep${String(index + 1).padStart(2, "0")}`, name: `第 ${String(index + 1).padStart(2, "0")} 集`, title: item.title, status: item.status, words: 0 }))
    : isEmptyProject ? [] : episodes;
  const currentEpisode = scriptEpisodeRows.find((item) => item.id === episode) || scriptEpisodeRows[0] || { id: "", name: "尚未确认分集", title: "请先完成改编规划", status: "待确认", words: 0 };
  const filteredChapters = sourceChapters.filter((item) =>
    `${item.name}${item.detail}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredJobs = generationJobs.filter((job) => {
    const matchFilter = filter === "全部" || job.status === filter;
    const matchSearch = `${job.id}${job.object}${job.type}`.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const openModal = (title: string) => {
    setModalTitle(title);
    setShowModal(true);
  };

  const announce = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  };

  const changeStage = (next: StageKey) => {
    setStage(next);
    setSearch("");
    setFilter("全部");
    setNotice("");
  };

  const renderSource = () => isEmptyProject ? (
    <div className="ps-source-onboarding">
      <div className="ps-source-onboarding-copy">
        <div className="ps-source-onboarding-icon">◈</div>
        <div className="ps-eyebrow">SOURCE MATERIAL · FIRST STEP</div>
        <h2>{sourceAnalyzed ? "原著资料已加入项目" : sourceFileName ? "资料已准备就绪" : "从原著资料开始建立故事认知"}</h2>
        <p>{sourceAnalyzed ? "当前为模拟解析结果。后续可在此查看章节结构、人物线索和故事理解成果。" : "上传小说或故事文档，作为后续理解分析与改编规划的基础。也可以先浏览空项目，稍后再补充。"}</p>
        {sourceFileName && <div className="ps-source-selected-file"><span>文</span><div><b>{sourceFileName}</b><small>{sourceAnalyzed ? "已加入项目资料（模拟）" : "文件已选择，尚未开始解析"}</small></div><button onClick={() => { setSourceFileName(""); setSourceAnalyzed(false); }}>移除</button></div>}
        {!sourceFileName && <label className="ps-source-upload"><span>＋</span><b>选择原著文件</b><small>支持 TXT、DOCX、PDF</small><input type="file" accept=".txt,.doc,.docx,.pdf" onChange={(e) => { setSourceFileName(e.target.files?.[0]?.name || ""); setSourceAnalyzed(false); }} /></label>}
        <div className="ps-source-onboarding-actions">
          {sourceFileName && !sourceAnalyzed && <button className="ps-button primary" onClick={() => { setSourceAnalyzed(true); announce("原著资料已加入项目，解析结果为模拟展示，未上传文件"); }}>开始理解分析 →</button>}
          <button className="ps-button" onClick={() => announce("你可以稍后从原著理解阶段继续导入资料")}>{sourceFileName ? "稍后处理" : "暂时跳过"}</button>
        </div>
        <div className="ps-source-disclaimer">原型模拟：文件仅在当前浏览器选择，不会上传服务器；分析内容为演示数据。</div>
      </div>
      <aside className="ps-source-onboarding-aside">
        <div className="ps-source-step"><i>01</i><span><b>导入原著</b><small>小说正文、故事文档</small></span></div>
        <div className="ps-source-step"><i>02</i><span><b>理解故事</b><small>梗概、人物、世界观、冲突</small></span></div>
        <div className="ps-source-step"><i>03</i><span><b>形成成果</b><small>供改编规划阶段查看和引用</small></span></div>
        <div className="ps-source-next"><small>下一阶段</small><b>改编规划</b><span>原著理解成果将成为改编依据</span><button onClick={() => changeStage("adaptation")}>查看阶段入口 →</button></div>
      </aside>
    </div>
  ) : (

    <>
      <div className="ps-summary-grid">
        <div className="ps-summary-card"><span>原著资料</span><b>1 份</b><small>已导入完整原著</small></div>
        <div className="ps-summary-card"><span>章节数量</span><b>86 章</b><small>已完成章节解析</small></div>
        <div className="ps-summary-card"><span>人物档案</span><b>18 位</b><small>核心人物已提取</small></div>
        <div className="ps-summary-card"><span>理解成果</span><b>6 项</b><small>可用于改编规划</small></div>
      </div>

      <div className="ps-two-col">
        <Panel title="原著资料" eyebrow="SOURCE MATERIAL" action={<button className="ps-button" onClick={() => openModal("导入原著材料")}>＋ 导入材料</button>}>
          <div className="ps-source-file">
            <div className="ps-file-icon">文</div>
            <div className="ps-file-info"><b>长夜行_原著全文.docx</b><small>DOCX · 2.8 MB · 已完成解析</small></div>
            <Badge tone="success">解析完成</Badge>
            <button className="ps-more" onClick={() => openModal("原著资料详情")}>···</button>
          </div>
          <div className="ps-file-progress"><span style={{ width: "100%" }} /></div>
          <div className="ps-muted-line">导入时间：2026-11-27 14:32　·　最近解析：今天 08:45</div>
        </Panel>

        <Panel title="理解成果概览" eyebrow="UNDERSTANDING OUTPUTS">
          <div className="ps-result-list">
            {["故事梗概", "世界观设定", "核心人物档案", "人物关系图谱", "核心冲突", "关键情节线索"].map((item, index) => (
              <button key={item} className="ps-result-row" onClick={() => openModal(item)}>
                <span className="ps-result-index">{String(index + 1).padStart(2, "0")}</span>
                <b>{item}</b>
                <Badge tone="success">已生成</Badge>
                <span className="ps-arrow">›</span>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="原著章节结构" eyebrow="CHAPTER STRUCTURE" action={<input className="ps-search" placeholder="搜索章节..." value={search} onChange={(e) => setSearch(e.target.value)} />}>
        <div className="ps-chapter-layout">
          <div className="ps-chapter-list">
            {filteredChapters.map((chapter) => {
              const index = sourceChapters.indexOf(chapter);
              return (
                <button key={chapter.name} className={`ps-chapter-item ${selectedChapter === index ? "active" : ""}`} onClick={() => setSelectedChapter(index)}>
                  <b>{chapter.name}</b><small>{chapter.detail}</small><span>{chapter.count}</span>
                </button>
              );
            })}
          </div>
          <div className="ps-chapter-detail">
            <div className="ps-detail-top"><Badge tone="info">章节内容预览</Badge><span>原著 · {sourceChapters[selectedChapter]?.name}</span></div>
            <h4>{sourceChapters[selectedChapter]?.name}</h4>
            <p>夜色渐深，旧城的街巷被雨水浸透。街角的灯光忽明忽暗，远处传来钟声。沈知夜站在巷口，望着那扇多年未曾开启的门。</p>
            <p>他知道，今晚之后，一切都将不同。</p>
            <div className="ps-insight"><b>内容理解提示</b><p>本段承担主角登场与悬念建立的叙事功能，可作为第一集开场的重要素材。</p></div>
          </div>
        </div>
      </Panel>
    </>
  );

  const renderAdaptation = () => {
    const selectedOutline = adaptationEpisodes.find((item) => item.id === selectedAdaptationEpisode) || adaptationEpisodes[0];
    const updateOutline = (field: "title" | "event" | "hook", value: string) => {
      if (!selectedOutline) return;
      setAdaptationEpisodes((items) => items.map((item) => item.id === selectedOutline.id ? { ...item, [field]: value, status: "草稿" } : item));
      setAdaptationSaved(false);
      setAdaptationConfirmed(false);
    };
    const addOutline = () => {
      const id = `ad-${Date.now()}`;
      setAdaptationEpisodes((items) => [...items, { id, title: `第 ${String(items.length + 1).padStart(2, "0")} 集待命名`, event: "", hook: "", status: "草稿" }]);
      setSelectedAdaptationEpisode(id);
      setAdaptationTab("分集规划");
      setAdaptationSaved(false);
      setAdaptationConfirmed(false);
      setAdaptationConfirmed(false);
    };
    const moveOutline = (index: number, offset: number) => {
      const next = [...adaptationEpisodes];
      const target = index + offset;
      if (target < 0 || target >= next.length) return;
      [next[index], next[target]] = [next[target], next[index]];
      setAdaptationEpisodes(next);
      setAdaptationSaved(false);
      setAdaptationConfirmed(false);
    };
    const removeOutline = (id: string) => {
      if (!window.confirm("确认移除此分集规划？此操作仅影响当前原型会话。")) return;
      setAdaptationEpisodes((items) => items.filter((item) => item.id !== id));
      if (selectedAdaptationEpisode === id) setSelectedAdaptationEpisode("");
      setAdaptationSaved(false);
      setAdaptationConfirmed(false);
      announce("分集已移除（模拟），可继续调整规划");
    };
    const saveVersion = () => {
      setAdaptationVersion((version) => version + 1);
      setAdaptationSaved(true);
      setAdaptationConfirmed(false);
      announce(`改编规划已保存为 V${adaptationVersion + 1}（模拟版本）`);
    };
    return (
      <>
        <div className="ps-adaptation-heading">
          <div><div className="ps-eyebrow">ADAPTATION WORKSPACE</div><h2>把原著理解转化为可执行的故事方案</h2><p>{isEmptyProject ? "当前项目尚无原著理解成果。可以先建立规划草稿，导入并理解原著后再补充依据。" : "基于原著梗概、人物关系与世界观，逐步形成改编定位和分集结构。"}</p></div>
          <div className="ps-adaptation-version"><small>当前规划版本</small><b>V{adaptationVersion}</b><Badge tone={adaptationConfirmed ? "success" : adaptationSaved ? "info" : "warning"}>{adaptationConfirmed ? "已确认" : adaptationSaved ? "已保存" : "未保存修改"}</Badge></div>
        </div>
        <div className="ps-adaptation-source">
          <span className="ps-adaptation-source-icon">↗</span>
          <div><b>上游依据：原著理解成果</b><small>{isEmptyProject ? "尚未形成 · 当前为无原著依据的规划草稿" : "故事梗概 · 世界观设定 · 核心人物档案 · 人物关系图谱"}</small></div>
          <button className="ps-link" onClick={() => changeStage("source")}>查看原著理解 →</button>
        </div>
        <div className="ps-subnav">
          {["改编定位", "故事设定", "角色关系", "分集规划"].map((item) => <button key={item} className={adaptationTab === item ? "active" : ""} onClick={() => setAdaptationTab(item)}>{item}</button>)}
          <span className="ps-version">版本 V{adaptationVersion}</span>
        </div>
        {adaptationTab === "改编定位" && <div className="ps-two-col">
          <Panel title="改编定位" eyebrow="ADAPTATION DIRECTION">
            <div className="ps-form-grid">
              <label>作品类型<input value={adaptationGenre} onChange={(e) => { setAdaptationGenre(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }} /></label>
              <label>目标受众<input value={adaptationAudience} onChange={(e) => { setAdaptationAudience(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }} /></label>
              <label>内容形式<select value={adaptationFormat} onChange={(e) => { setAdaptationFormat(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }}><option>竖屏动态漫</option><option>横屏漫剧</option><option>短篇动态漫</option></select></label>
              <label>计划集数<input type="number" min="1" max="200" value={adaptationTargetCount} onChange={(e) => { setAdaptationTargetCount(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }} /></label>
            </div>
            <label className="ps-field-full">改编核心方向<textarea value={adaptationDirection} onChange={(e) => { setAdaptationDirection(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }} /></label>
            <div className="ps-adaptation-inline-actions"><button className="ps-button primary" onClick={saveVersion}>保存为新版本</button><span>编辑内容暂存在当前原型会话中</span></div>
          </Panel>
          <Panel title="改编原则" eyebrow="CREATIVE PRINCIPLES">
            {["保留原著核心人物动机", "强化前 3 集的故事钩子", "每集设置明确的戏剧冲突", "控制支线数量，突出主线", "保持世界观规则前后一致"].map((item, index) => <div className="ps-check-row" key={item}><span className="ps-check">✓</span><span>{item}</span><small>原则 {index + 1}</small></div>)}
          </Panel>
        </div>}
        {adaptationTab === "故事设定" && <div className="ps-two-col">
          <Panel title="故事设定" eyebrow="STORY BIBLE">
            <label className="ps-field-full">故事核心方向<textarea value={adaptationDirection} onChange={(e) => { setAdaptationDirection(e.target.value); setAdaptationSaved(false); setAdaptationConfirmed(false); }} /></label>
            <div className="ps-detail-meta"><span>作品类型</span><b>{adaptationGenre || "尚未填写"}</b></div>
            <div className="ps-detail-meta"><span>内容形式</span><b>{adaptationFormat}</b></div>
            <div className="ps-detail-meta"><span>计划集数</span><b>{adaptationTargetCount || "待定"} 集</b></div>
          </Panel>
          <Panel title="设定依据" eyebrow="SOURCE REFERENCES">
            <div className="ps-reference-card"><Badge tone={isEmptyProject ? "warning" : "success"}>{isEmptyProject ? "待补充" : "已引用"}</Badge><b>世界观与核心冲突</b><p>{isEmptyProject ? "导入原著并完成理解分析后，可在此查看原著设定并建立引用。" : "引用自原著理解成果包 · 世界观设定 / 核心冲突"}</p></div>
            <div className="ps-reference-card"><Badge tone={isEmptyProject ? "warning" : "success"}>{isEmptyProject ? "待补充" : "已引用"}</Badge><b>故事梗概</b><p>{isEmptyProject ? "当前没有可引用的原著梗概。" : "引用自原著理解成果包 · 故事梗概 V1"}</p></div>
          </Panel>
        </div>}
        {adaptationTab === "角色关系" && <div className="ps-two-col">
          <Panel title="角色设定与关系" eyebrow="CHARACTER RELATIONSHIPS">
            {isEmptyProject ? <EmptyState title="尚无原著人物档案" description="当前项目还没有原著理解成果。完成原著导入与分析后，人物档案和关系线索会在这里呈现。" action="返回原著理解" onAction={() => changeStage("source")} /> : characters.map((character) => <div className="ps-character-reference" key={character.name}><span className={`ps-character-avatar ${character.color}`}>{character.name.slice(0,1)}</span><div><b>{character.name} <small>{character.role}</small></b><p>{character.description}</p><span>来源：原著理解 · 核心人物档案 · {character.version}</span></div><Badge tone="success">继承引用</Badge></div>)}
          </Panel>
          <Panel title="关系与改编备注" eyebrow="RELATIONSHIP NOTES">
            {isEmptyProject ? <p className="ps-muted-line">暂无可引用的人物关系图谱。这里不会预置与空项目不符的示例角色。</p> : <><div className="ps-relationship-map"><span>沈知夜</span><i>调查 / 合作</i><span>林晚</span><i>对立 / 利益冲突</i><span>顾长川</span></div><p className="ps-muted-line">关系信息来自原著理解成果，当前展示为引用关系示意；改编阶段可补充人物动机变化。</p></>}
          </Panel>
        </div>}
        {adaptationTab === "分集规划" && <div className="ps-two-col ps-adaptation-outline-layout">
          <Panel title="分集大纲" eyebrow="EPISODE OUTLINE" action={<button className="ps-button primary" onClick={addOutline}>＋ 新增分集</button>}>
            {adaptationEpisodes.length ? <div className="ps-outline-list">{adaptationEpisodes.map((item, index) => <div key={item.id} className={selectedAdaptationEpisode === item.id ? "ps-outline-item active" : "ps-outline-item"}><button className="ps-outline-select" onClick={() => setSelectedAdaptationEpisode(item.id)}><span>{String(index + 1).padStart(2, "0")}</span><b>{item.title}</b><small>{item.event || "尚未填写核心事件"}</small><Badge tone={item.status === "已确认" ? "success" : item.status === "待确认" ? "info" : "neutral"}>{item.status}</Badge></button><div className="ps-outline-order"><button disabled={index === 0} onClick={() => moveOutline(index, -1)} title="上移">↑</button><button disabled={index === adaptationEpisodes.length - 1} onClick={() => moveOutline(index, 1)} title="下移">↓</button><button onClick={() => removeOutline(item.id)} title="移除分集">×</button></div></div>)}</div> : <EmptyState title="还没有分集规划" description="可以先创建规划草稿；原著资料补充后，再完善每集事件和结尾钩子。" action="新增第一集" onAction={addOutline} />}
          </Panel>
          <Panel title="分集详情" eyebrow="OUTLINE DETAIL">
            {selectedOutline ? <><div className="ps-outline-detail-head"><Badge tone="info">{adaptationEpisodes.findIndex((item) => item.id === selectedOutline.id) + 1} / {adaptationEpisodes.length} 集</Badge><span>编辑即形成未保存修改</span></div><label>分集标题<input value={selectedOutline.title} onChange={(e) => updateOutline("title", e.target.value)} /></label><label>核心事件<textarea value={selectedOutline.event} onChange={(e) => updateOutline("event", e.target.value)} /></label><label>结尾钩子<textarea value={selectedOutline.hook} onChange={(e) => updateOutline("hook", e.target.value)} /></label><div className="ps-adaptation-inline-actions"><button className="ps-button" onClick={() => { setAdaptationEpisodes((items) => items.map((item) => item.id === selectedOutline.id ? { ...item, status: "待确认" } : item)); setAdaptationSaved(false); setAdaptationConfirmed(false); }}>标记待确认</button><button className="ps-button primary" onClick={() => { setAdaptationEpisodes((items) => items.map((item) => item.id === selectedOutline.id ? { ...item, status: "已确认" } : item)); setAdaptationSaved(false); setAdaptationConfirmed(false); }}>确认本集大纲</button></div></> : <EmptyState title="选择一集开始编辑" description="在左侧选择分集，或新增一集开始规划。" />}
          </Panel>
        </div>}
        <div className="ps-adaptation-footer">
          <span>{adaptationEpisodes.length} 集规划 · {adaptationEpisodes.filter((item) => item.status === "已确认").length} 集已确认 · {isEmptyProject ? "原著依据待补充" : "已关联原著理解成果"}</span>
          <div><button className="ps-button" onClick={() => openModal("改编规划版本历史")}>版本历史</button><button className="ps-button" onClick={saveVersion}>保存草稿</button><button className="ps-button primary" disabled={!adaptationSaved || adaptationEpisodes.length === 0} onClick={() => { setAdaptationConfirmed(true); setAdaptationEpisodes((items) => items.map((item) => ({ ...item, status: "已确认" }))); announce("改编方案已确认（模拟），可进入剧本创作"); }}>确认方案</button><button className="ps-button primary" disabled={!adaptationConfirmed} onClick={() => changeStage("script")}>进入剧本创作 →</button></div>
        </div>
        <div className="ps-config-note">原型模拟：规划内容、版本与确认状态仅保存在当前页面会话，不会写入服务端。确认后可在剧本创作阶段查看本阶段成果概览。</div>
      </>
    );
  };


  const renderScript = () => isEmptyProject && (!adaptationConfirmed || scriptEpisodeRows.length === 0) ? (
    <div className="ps-script-gate">
      <div className="ps-source-onboarding-icon">▤</div>
      <div className="ps-eyebrow">SCRIPT CREATION · UPSTREAM REQUIRED</div>
      <h2>先确认改编方案，再开始剧本创作</h2>
      <p>剧本创作将承接改编定位、故事设定和已确认的分集大纲。当前项目尚未形成可用的上游成果。</p>
      <div className="ps-script-gate-summary"><span><b>{adaptationEpisodes.length}</b> 集已规划</span><span><b>{adaptationEpisodes.filter((item) => item.status === "已确认").length}</b> 集已确认</span><span><b>{adaptationConfirmed ? "已确认" : "未确认"}</b> 改编方案</span></div>
      <button className="ps-button primary" onClick={() => changeStage("adaptation")}>返回改编规划 →</button>
      <small>原型模拟：确认改编方案后，剧本工作区将展示对应分集大纲与引用信息。</small>
    </div>
  ) : (
    <>
      <div className="ps-script-upstream">
        <div><small>本阶段依据</small><b>改编规划 V{adaptationVersion} · {scriptEpisodeRows.length} 集分集大纲</b><span>{isEmptyProject ? "来自当前项目已确认的改编成果" : "演示项目的改编成果引用"}</span></div>
        <button className="ps-link" onClick={() => changeStage("adaptation")}>查看改编成果 →</button>
      </div>
      <Panel title="本次剧本生成配置" eyebrow="TASK EXECUTION CONFIGURATION" className="ps-execution-config" action={<Badge tone={currentEpisode.status === "已确认" || currentEpisode.status === "已完成" ? "success" : "warning"}>{currentEpisode.status === "已确认" || currentEpisode.status === "已完成" ? "分集大纲已确认" : "分集大纲待确认"}</Badge>}>
        <div className="ps-execution-grid">
          <label><span>专业能力 Skill</span><select value={selectedSkill} onChange={(e) => setSelectedSkill(e.target.value)}><option>剧本生成 Skill · V1.2</option><option>剧本生成 Skill · V1.1</option></select><small>推荐能力 · 仅选择已发布版本</small></label>
          <label><span>本次任务要求 Prompt</span><select value={selectedPrompt} onChange={(e) => setSelectedPrompt(e.target.value)}><option>剧本初稿生成 Prompt · V1.3</option><option>剧本初稿生成 Prompt · V1.2</option></select></label>
          <label><span>模型配置 Model Profile</span><select value={selectedProfile} onChange={(e) => setSelectedProfile(e.target.value)}><option>主文本生成 Profile · V3</option><option>备用文本生成 Profile · V1</option></select></label>
          <div className="ps-execution-context"><span>业务资料 Context</span><b>改编故事设定 · 当前集分集大纲 · 对应原著章节</b><small>当前集：{currentEpisode.name} · {currentEpisode.title} · {currentEpisode.status === "已确认" || currentEpisode.status === "已完成" ? "大纲已确认" : "建议先确认分集大纲"}</small></div>
        </div>
        <button className="ps-execution-advanced" onClick={() => setShowAdvancedExecution(!showAdvancedExecution)}>{showAdvancedExecution ? "收起高级配置" : "高级配置"} <span>{showAdvancedExecution ? "−" : "+"}</span></button>
        {showAdvancedExecution && <div className="ps-execution-advanced-body"><p>Skill、Prompt 与 Model Profile 版本将在任务开始时固定；更换模型不会改变 Skill 的专业内容。</p><p>高级模型参数按当前模型支持项展示。当前为模拟数据，未连接真实配置服务。</p></div>}
        <div className="ps-execution-foot"><span>Skill 负责专业方法 · Prompt 负责本次要求 · Context 提供业务资料 · Model 执行</span><button className="ps-link" onClick={() => onNavigate?.("capability")}>管理能力 <span>→</span></button></div>
      </Panel>
      <div className="ps-script-toolbar">
        <div className="ps-episode-tabs">
          {scriptEpisodeRows.map((item) => <button key={item.id} className={episode === item.id ? "active" : ""} onClick={() => setEpisode(item.id)}>{item.name}</button>)}
        </div>
        <div className="ps-toolbar-actions"><Badge tone="success">自动保存 · 模拟</Badge><button className="ps-button" onClick={() => openModal("剧本版本历史")}>版本历史</button><button className="ps-button primary" onClick={() => announce("剧本已保存（模拟）")}>保存版本</button></div>
      </div>
      <div className="ps-script-layout">
        <Panel title="场景结构" eyebrow="SCENE OUTLINE" className="ps-scene-panel">
          {["01 · 旧城街巷 · 夜 · 外", "02 · 旧书店 · 夜 · 内", "03 · 天台 · 夜 · 外", "04 · 旧书店 · 日 · 内"].map((item, index) => <button key={item} className={`ps-scene-item ${sceneIndex === index ? "active" : ""}`} onClick={() => { setSceneIndex(index); announce(`已选择场景 ${index + 1}`); }}><span>{String(index + 1).padStart(2, "0")}</span><b>{item}</b><small>{[4, 3, 2, 5][index]} 个镜头建议</small></button>)}
          <button className="ps-add-row" onClick={() => openModal("新增剧本场景")}>＋ 添加场景</button>
        </Panel>
        <Panel title={`${currentEpisode.name} · ${currentEpisode.title}`} eyebrow="SCRIPT EDITOR" className="ps-editor-panel" action={<span className="ps-word-count">约 {editorText.length} 字</span>}>
          <div className="ps-editor-toolbar"><button onClick={() => announce("标题样式已应用（模拟）")}>标题</button><button onClick={() => announce("场景格式已应用（模拟）")}>场景</button><button onClick={() => announce("对白格式已应用（模拟）")}>对白</button><button onClick={() => announce("动作格式已应用（模拟）")}>动作</button><span /><button onClick={() => announce("已打开编辑辅助（模拟）")}>✦ 写作辅助</button></div>
          <textarea className="ps-script-editor" value={editorText} onChange={(e) => setEditorText(e.target.value)} />
          <div className="ps-editor-foot"><span>最后编辑：今天 09:12</span><span>当前版本 V2 · 未连接真实保存服务</span></div>
        </Panel>
        <Panel title="创作辅助" eyebrow="WRITING ASSISTANT" className="ps-assistant-panel">
          <div className="ps-assistant-intro"><span>✦</span><div><b>剧本创作助手</b><small>基于当前场景提供辅助建议</small></div></div>
          <div className="ps-suggestion"><b>场景衔接</b><p>建议在人物进入旧书店前增加一个环境镜头，建立空间关系。</p><button className="ps-link" onClick={() => announce("建议已加入编辑区（模拟）")}>采用建议</button></div>
          <div className="ps-suggestion"><b>人物对白</b><p>当前对白较短，可以通过动作和停顿增强悬疑氛围。</p><button className="ps-link" onClick={() => announce("对白建议已查看（模拟）")}>查看建议</button></div>
          <div className="ps-assistant-note">建议内容为模拟数据，不会自动改写剧本。</div>
        </Panel>
      </div>
    </>
  );


  const renderAssets = () => {
    const baseAssetItems = assetTab === "角色" ? characters : assetTab === "场景" ? scenes : props;
    const assetItems = [...(isEmptyProject ? [] : baseAssetItems), ...customAssets.filter((item) => item.type === assetTab)];
    const selectedItem = assetItems.find((item: any) => item.name === selectedAsset);
    const selectedDescription = assetDescriptions[selectedAsset] ?? selectedItem?.description ?? "";
    const saveAsset = () => {
      if (!selectedAsset) return;
      setAssetDescriptions((items) => ({ ...items, [selectedAsset]: assetDraftDescription }));
      setAssetVersion((version) => version + 1);
      announce(`${selectedAsset}资产已保存为新版本（模拟）`);
    };
    const createAsset = () => {
      if (!assetDraftName.trim()) {
        announce("请先填写资产名称");
        return;
      }
      const item = { name: assetDraftName.trim(), type: assetTab, description: assetDraftDescription.trim(), version: "V1" };
      setCustomAssets((items) => [...items, item]);
      setSelectedAsset(item.name);
      setAssetDescriptions((items) => ({ ...items, [item.name]: item.description }));
      setAssetDraftName("");
      setAssetDraftDescription("");
      setShowAssetCreate(false);
      announce(`已新增${assetTab}资产（模拟）`);
    };
    if (isEmptyProject && !adaptationConfirmed) return (
      <div className="ps-script-gate">
        <div className="ps-source-onboarding-icon">◇</div>
        <div className="ps-eyebrow">VISUAL ASSETS · SOURCE REQUIRED</div>
        <h2>视觉资产将从已确认的剧本与角色设定中建立</h2>
        <p>当前空项目尚无可继承的角色、场景和道具。完成原著理解、改编规划与剧本创作后，再从上游成果提取资产，避免展示不属于当前项目的演示数据。</p>
        <button className="ps-button primary" onClick={() => changeStage("adaptation")}>查看改编规划 →</button>
      </div>
    );
    return (
      <>
        <Panel title="视觉资产提取 Skill" eyebrow="PROFESSIONAL CAPABILITY" action={<button className="ps-button" onClick={() => onNavigate?.("capability")}>查看 Skill 配置 →</button>}>
          <div className="ps-asset-skill-intro"><div><b>统一识别人物、场景与道具</b><p>提取能力负责从故事内容中识别和整理资产；资产库负责人工确认、版本管理与后续复用。视觉生成属于后续独立环节。</p></div><button className="ps-button primary" onClick={() => announce("视觉资产提取任务为模拟交互，尚未连接独立提取执行链")}>开始提取（模拟）</button></div>
        </Panel>
        <div className="ps-summary-grid">
          <div className="ps-summary-card"><span>角色资产</span><b>{isEmptyProject ? customAssets.filter((item) => item.type === "角色").length : 18 + customAssets.filter((item) => item.type === "角色").length}</b><small>人物设定与形象引用</small></div>
          <div className="ps-summary-card"><span>场景资产</span><b>{isEmptyProject ? customAssets.filter((item) => item.type === "场景").length : 26 + customAssets.filter((item) => item.type === "场景").length}</b><small>空间与环境设定</small></div>
          <div className="ps-summary-card"><span>道具资产</span><b>{isEmptyProject ? customAssets.filter((item) => item.type === "道具").length : 42 + customAssets.filter((item) => item.type === "道具").length}</b><small>剧情关键物件</small></div>
          <div className="ps-summary-card"><span>当前资产版本</span><b>V{assetVersion}</b><small>本地模拟版本</small></div>
        </div>
        <div className="ps-asset-layout">
          <Panel title="资产分类" eyebrow="ASSET LIBRARY" className="ps-asset-categories">
            {["角色", "场景", "道具"].map((item) => <button key={item} className={`ps-category ${assetTab === item ? "active" : ""}`} onClick={() => { setAssetTab(item); const first = item === "角色" ? (isEmptyProject ? "" : "沈知夜") : item === "场景" ? (isEmptyProject ? "" : "旧城街巷") : (isEmptyProject ? "" : "旧铜钥匙"); setSelectedAsset(first); const found = (item === "角色" ? characters : item === "场景" ? scenes : props).find((asset) => asset.name === first); setAssetDraftDescription(found?.description || ""); }}><span>{item === "角色" ? "♙" : item === "场景" ? "▧" : "◇"}</span><b>{item}</b><small>{(isEmptyProject ? 0 : item === "角色" ? 18 : item === "场景" ? 26 : 42) + customAssets.filter((asset) => asset.type === item).length} 项</small></button>)}
          </Panel>
          <Panel title={`${assetTab}资产`} eyebrow="ASSET COLLECTION" action={<button className="ps-button primary" onClick={() => { setAssetDraftName(""); setAssetDraftDescription(""); setShowAssetCreate(!showAssetCreate); }}>＋ 新增资产</button>} className="ps-asset-list-panel">
            {showAssetCreate && <div className="ps-asset-create"><label>资产名称<input value={assetDraftName} onChange={(e) => setAssetDraftName(e.target.value)} placeholder={`输入${assetTab}名称`} /></label><label>资产描述<textarea value={assetDraftDescription} onChange={(e) => setAssetDraftDescription(e.target.value)} placeholder="补充设定、外观或用途..." /></label><div><button className="ps-button" onClick={() => setShowAssetCreate(false)}>取消</button><button className="ps-button primary" onClick={createAsset}>创建资产</button></div></div>}
            <div className="ps-asset-grid">
              {assetItems.map((item: any, index) => <button key={item.name} className={`ps-asset-card ${selectedAsset === item.name ? "selected" : ""}`} onClick={() => { setSelectedAsset(item.name); setAssetDraftDescription(assetDescriptions[item.name] ?? item.description ?? ""); }}>
                <div className={`ps-asset-art art-${index}`}><span>{assetTab === "角色" ? "♙" : assetTab === "场景" ? "▧" : "◇"}</span></div>
                <div className="ps-asset-card-copy"><b>{item.name}</b><small>{item.role || item.type || item.description}</small><span>{item.version || "当前版本 V1"}</span></div>
              </button>)}
              {!assetItems.length && <EmptyState title="此分类还没有资产" description="新增资产后，可在此维护设定并形成版本。" action="新增资产" onAction={() => setShowAssetCreate(true)} />}
            </div>
          </Panel>
          <Panel title="资产详情" eyebrow="ASSET DETAIL" className="ps-asset-detail">
            {selectedItem ? <>
              <div className="ps-detail-art"><span>{assetTab === "角色" ? "♙" : assetTab === "场景" ? "▧" : "◇"}</span></div>
              <h4>{selectedAsset}</h4>
              <div className="ps-detail-meta"><span>当前版本</span><b>V{assetVersion}</b></div>
              <div className="ps-detail-meta"><span>关联项目</span><b>{projectName}</b></div>
              <div className="ps-detail-meta"><span>来源引用</span><Badge tone={isEmptyProject ? "info" : "success"}>{isEmptyProject ? "手动创建" : "上游成果引用"}</Badge></div>
              <label className="ps-asset-description">资产描述<textarea value={assetDraftDescription || selectedDescription} onChange={(e) => setAssetDraftDescription(e.target.value)} /></label>
              <button className="ps-button primary full" onClick={saveAsset}>保存新版本</button>
              <button className="ps-button full" onClick={() => openModal(`${selectedAsset}版本历史`)}>查看版本历史</button>
            </> : <EmptyState title="选择或创建资产" description="选择左侧资产查看设定，或新增当前分类的资产。" />}
          </Panel>
        </div>
        <div className="ps-config-note">原型模拟：资产编辑与版本仅保存在当前页面会话；尚未接入对象存储、真实素材文件或资产服务。</div>
      </>
    );
  };

  const renderStoryboard = () => {
    const activeShot = storyboardShots.find((item) => item.id === selectedShot) || storyboardShots[0];
    const updateShot = (field: "scene" | "size" | "camera" | "duration" | "description", value: string) => {
      if (!activeShot) return;
      setStoryboardShots((items) => items.map((item) => item.id === activeShot.id ? { ...item, [field]: value } : item));
      setStoryboardSaved(false);
    };
    const addShot = () => {
      const id = `S${String(Date.now()).slice(-4)}`;
      const item = { id, scene: "待选择场景", size: "中景", camera: "固定镜头", duration: "3s", description: "补充本镜头的画面内容与动作。" };
      setStoryboardShots((items) => [...items, item]);
      setSelectedShot(id);
      setStoryboardSaved(false);
    };
    const moveShot = (index: number, offset: number) => {
      const next = [...storyboardShots];
      const target = index + offset;
      if (target < 0 || target >= next.length) return;
      [next[index], next[target]] = [next[target], next[index]];
      setStoryboardShots(next);
      setStoryboardSaved(false);
    };
    const removeShot = (id: string) => {
      if (!window.confirm("确认移除此镜头？此操作仅影响当前原型会话。")) return;
      const next = storyboardShots.filter((item) => item.id !== id);
      setStoryboardShots(next);
      if (selectedShot === id) setSelectedShot(next[0]?.id || "");
      setStoryboardSaved(false);
      announce("镜头已移除（模拟），可通过新增镜头恢复");
    };
    if (!activeShot) return (
      <div className="ps-script-gate">
        <div className="ps-source-onboarding-icon">▦</div>
        <div className="ps-eyebrow">STORYBOARD · SCRIPT REQUIRED</div>
        <h2>先从已确认剧本建立镜头序列</h2>
        <p>分镜生产需要承接剧本场景、人物动作和视觉资产引用。当前项目还没有可用的镜头素材。</p>
        <button className="ps-button primary" onClick={addShot}>创建第一个镜头 →</button><button className="ps-button" onClick={() => changeStage("script")}>返回剧本创作</button>
      </div>
    );
    return (
      <>
        <div className="ps-script-upstream"><div><small>分镜依据</small><b>{currentEpisode.name} · {currentEpisode.title} · 剧本场景结构</b><span>镜头序列将引用对应剧本场景与视觉资产版本</span></div><button className="ps-link" onClick={() => changeStage("script")}>查看剧本 →</button></div>
        <div className="ps-script-toolbar">
          <div className="ps-episode-tabs">{scriptEpisodeRows.map((item) => <button key={item.id} className={episode === item.id ? "active" : ""} onClick={() => setEpisode(item.id)}>{item.name}</button>)}</div>
          <div className="ps-toolbar-actions"><Badge tone={storyboardSaved ? "success" : "warning"}>{storyboardSaved ? "已保存 · 模拟" : "有未保存修改"}</Badge><button className="ps-button" onClick={() => openModal("分镜版本历史")}>版本历史</button><button className="ps-button primary" onClick={() => { setStoryboardSaved(true); announce("分镜草稿已保存（模拟）"); }}>保存分镜</button></div>
        </div>
        <div className="ps-storyboard-layout">
          <Panel title="镜头列表" eyebrow="SHOT LIST" className="ps-shot-list">
            {storyboardShots.map((shot, index) => <div key={shot.id} className={selectedShot === shot.id ? "ps-shot-row active" : "ps-shot-row"}><button className="ps-shot-item" onClick={() => setSelectedShot(shot.id)}><div className="ps-shot-thumb"><span>{shot.id}</span></div><div><b>{shot.id} · {shot.scene}</b><small>{shot.size} · {shot.duration}</small></div></button><div className="ps-shot-order"><button disabled={index === 0} onClick={() => moveShot(index, -1)} title="上移">↑</button><button disabled={index === storyboardShots.length - 1} onClick={() => moveShot(index, 1)} title="下移">↓</button><button onClick={() => removeShot(shot.id)} title="移除镜头">×</button></div></div>)}
            <button className="ps-add-row" onClick={addShot}>＋ 新增镜头</button>
          </Panel>
          <div className="ps-storyboard-main">
            <Panel title="分镜画布" eyebrow="STORYBOARD CANVAS" action={<div className="ps-canvas-tools"><button onClick={() => announce("缩放比例已调整")}>−</button><span>100%</span><button onClick={() => announce("缩放比例已调整")}>＋</button></div>}>
              <div className="ps-canvas"><div className="ps-frame"><div className="ps-frame-scene"><span className="ps-moon" /><span className="ps-lamp" /><span className="ps-silhouette" /><span className="ps-ground" /></div><div className="ps-frame-caption">{activeShot.id}　{activeShot.description}</div></div></div>
              <div className="ps-storyboard-strip">{storyboardShots.map((shot) => <button key={shot.id} className={selectedShot === shot.id ? "active" : ""} onClick={() => setSelectedShot(shot.id)}><span>{shot.id}</span><small>{shot.duration}</small></button>)}</div>
            </Panel>
            <Panel title="镜头设计" eyebrow="SHOT DIRECTION">
              <div className="ps-form-grid">
                <label>景别<select value={activeShot.size} onChange={(e) => updateShot("size", e.target.value)}><option>远景</option><option>全景</option><option>中景</option><option>近景</option><option>特写</option></select></label>
                <label>运镜<select value={activeShot.camera} onChange={(e) => updateShot("camera", e.target.value)}><option>固定镜头</option><option>缓慢推进</option><option>跟随镜头</option><option>轻微推近</option><option>横向移动</option></select></label>
                <label>镜头时长<input value={activeShot.duration} onChange={(e) => updateShot("duration", e.target.value)} /></label>
                <label>关联场景<select value={activeShot.scene} onChange={(e) => updateShot("scene", e.target.value)}><option>{activeShot.scene}</option><option>旧城街巷</option><option>旧书店</option><option>天台</option></select></label>
              </div>
              <label className="ps-field-full">画面描述<textarea value={activeShot.description} onChange={(e) => updateShot("description", e.target.value)} /></label>
              <button className="ps-button primary" onClick={() => { setStoryboardSaved(true); announce(`镜头 ${activeShot.id} 设计已保存（模拟）`); }}>保存镜头设计</button>
            </Panel>
          </div>
          <Panel title="镜头检查" eyebrow="SHOT CHECK">
            {["角色与场景引用", "画面构图", "镜头连续性", "提示词完整性"].map((item, index) => <div className="ps-check-row" key={item}><span className="ps-check">{index < 2 ? "✓" : "·"}</span><span>{item}</span><Badge tone={index < 2 ? "success" : "neutral"}>{index < 2 ? "通过" : "待检查"}</Badge></div>)}
          </Panel>
        </div>
      </>
    );
  };

  const renderGeneration = () => isEmptyProject && storyboardShots.length === 0 ? (
    <div className="ps-script-gate">
      <div className="ps-source-onboarding-icon">✳</div>
      <div className="ps-eyebrow">VISUAL GENERATION · STORYBOARD REQUIRED</div>
      <h2>先完成分镜镜头，再创建视觉生成任务</h2>
      <p>生成任务需要明确的镜头、场景和画面描述。当前项目还没有可供生成的镜头内容。</p>
      <button className="ps-button primary" onClick={() => changeStage("storyboard")}>返回分镜生产 →</button>
    </div>
  ) : (
    <>
      <div className="ps-summary-grid">
        <div className="ps-summary-card"><span>生成任务</span><b>{generationJobs.length}</b><small>当前项目累计</small></div>
        <div className="ps-summary-card"><span>已完成</span><b>{generationJobs.filter((job) => job.status === "已完成").length}</b><small>生成结果可查看</small></div>
        <div className="ps-summary-card"><span>运行中 / 排队</span><b>{generationJobs.filter((job) => job.status === "运行中" || job.status === "排队中").length}</b><small>等待或正在处理</small></div>
        <div className="ps-summary-card"><span>失败任务</span><b>{generationJobs.filter((job) => job.status === "失败").length}</b><small>需要检查原因</small></div>
      </div>
      <div className="ps-generation-layout">
        <div className="ps-generation-main">
          <Panel title="生成任务" eyebrow="GENERATION JOBS" action={<button className="ps-button primary" onClick={() => announce("请在右侧配置生成参数后创建模拟任务")}>＋ 新建生成</button>}>
            <div className="ps-filter-row">
              <input className="ps-search" placeholder="搜索任务、镜头或资产..." value={search} onChange={(e) => setSearch(e.target.value)} />
              <select value={filter} onChange={(e) => setFilter(e.target.value)}><option>全部</option><option>排队中</option><option>已完成</option><option>运行中</option><option>失败</option></select>
            </div>
            <div className="ps-job-list">
              {filteredJobs.map((job) => <button key={job.id} className={`ps-job-row ${selectedJob === job.id ? "active" : ""}`} onClick={() => setSelectedJob(job.id)}><span className="ps-job-icon">{job.type === "图片生成" ? "▧" : "▶"}</span><span className="ps-job-info"><b>{job.object}</b><small>{job.id} · {job.type} · {job.model}</small></span><Badge tone={job.status === "已完成" ? "success" : job.status === "失败" ? "danger" : "info"}>{job.status}</Badge><small className="ps-job-time">{job.time}</small></button>)}
              {!filteredJobs.length && <EmptyState title="没有匹配的任务" description="尝试更换筛选条件或搜索关键词。" action="重置筛选" onAction={() => { setSearch(""); setFilter("全部"); announce("筛选条件已重置（模拟）"); }} />}
            </div>
          </Panel>
          <Panel title="生成结果" eyebrow="OUTPUT GALLERY" action={<button className="ps-link" onClick={() => announce("已切换结果视图（模拟）")}>查看全部结果 →</button>}>
            <div className="ps-output-grid">
              {!isEmptyProject ? ["旧城街巷 · 雨夜", "沈知夜 · 角色设定", "旧书店 · 室内场景"].map((item, index) => <button key={item} className="ps-output-card" onClick={() => openModal(`${item}生成结果`)}>
                <div className={`ps-output-art output-${index}`}><span>{index === 0 ? "☂" : index === 1 ? "♙" : "▧"}</span></div>
                <b>{item}</b><small>{index === 1 ? "待复核 · V2" : "已完成 · V1"}</small>
              </button>) : <EmptyState title="尚无生成结果" description="当前任务只会进入模拟队列，不会调用真实模型。" />}
            </div>
          </Panel>
        </div>
        <Panel title="生成配置" eyebrow="GENERATION SETTINGS" className="ps-generation-config">
          <label>生成类型<select defaultValue="图片生成"><option>图片生成</option><option>视频生成</option></select></label>
          <label>模型<select defaultValue="Illustration Pro"><option>Illustration Pro</option><option>Motion Studio</option><option>Concept Art</option></select></label>
          <label>画面比例<select defaultValue="9:16"><option>9:16</option><option>16:9</option><option>1:1</option></select></label>
          <label>生成数量<select defaultValue="4 张"><option>1 张</option><option>2 张</option><option>4 张</option><option>8 张</option></select></label>
          <label>提示词<textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} /></label>
          <button className="ps-button primary full" onClick={() => { const id = `GEN-${String(2900 + generationJobs.length + 1).padStart(4, "0")}`; const job = { id, type: "图片生成", object: `${selectedShot} · ${storyboardShots.find((shot) => shot.id === selectedShot)?.scene || "当前镜头"}`, model: "Illustration Pro", status: "排队中", time: "刚刚" }; setGenerationJobs((items) => [job, ...items]); setSelectedJob(id); announce(`已创建模拟生成任务 ${id}，未调用真实模型或产生费用`); }}>创建生成任务（模拟）</button>
          <div className="ps-config-note">此操作只展示原型交互，不会调用模型或产生费用。</div>
        </Panel>
      </div>
    </>
  );


  const renderDelivery = () => {
    const reviewItems = isEmptyProject ? [] : reviews;
    const openIssues = reviewItems.filter((item) => reviewStatuses[item.id] !== "已解决");
    const checklistLabels = ["剧本版本已确认", "主要视觉资产已确认", "分镜内容已完成", "生成结果已筛选", "审核问题已处理", "成品预览已检查"];
    const checklistComplete = deliveryChecklist.every(Boolean);
    const canCreateDelivery = !isEmptyProject && checklistComplete && openIssues.length === 0;
    const selectedReviewItem = reviewItems.find((item) => item.id === selectedReview) || reviewItems[0];
    const createDeliveryVersion = () => {
      if (!canCreateDelivery) {
        announce("请先完成交付检查清单并处理所有未解决审核问题");
        return;
      }
      const version = deliveryVersions.length + 2;
      setDeliveryVersions((items) => [{ version, createdAt: "刚刚", status: "待最终确认", note: deliveryNote.trim() }, ...items]);
      setDeliveryNote("");
      announce(`交付版本 V${version} 已创建（模拟），尚未导出或发布`);
    };
    if (isEmptyProject) return (
      <div className="ps-script-gate">
        <div className="ps-source-onboarding-icon">✓</div>
        <div className="ps-eyebrow">REVIEW & DELIVERY · OUTPUT REQUIRED</div>
        <h2>完成创作与视觉生成后，再开始审核交付</h2>
        <p>审核交付将汇总已确认的剧本、视觉资产、分镜和生成结果。当前空项目还没有可供审核的生产成果。</p>
        <button className="ps-button primary" onClick={() => changeStage("script")}>返回剧本创作 →</button>
      </div>
    );
    return (
      <>
        <div className="ps-delivery-heading">
          <div><div className="ps-eyebrow">QUALITY REVIEW · FINAL DELIVERY</div><h2>审核创作成果，形成可追溯的交付版本</h2><p>审核问题处理、交付检查和版本记录在此汇总。当前所有操作均为原型模拟。</p></div>
          <div className="ps-delivery-current"><small>当前交付版本</small><b>V{deliveryVersions[0]?.version || 1}</b><span>{deliveryVersions[0]?.status || "尚未创建新版本"}</span></div>
        </div>
        <div className="ps-summary-grid">
          <div className="ps-summary-card"><span>审核问题</span><b>{reviewItems.length}</b><small>当前审核范围</small></div>
          <div className="ps-summary-card"><span>待处理问题</span><b>{openIssues.length}</b><small>需要处理或复核</small></div>
          <div className="ps-summary-card"><span>审核通过</span><b>{reviewItems.length - openIssues.length}</b><small>已解决问题</small></div>
          <div className="ps-summary-card"><span>交付版本</span><b>{deliveryVersions.length + 1}</b><small>包含初始演示版本</small></div>
        </div>
        <div className="ps-delivery-tabs">
          {["审核问题", "交付检查", "版本记录"].map((tab) => <button key={tab} className={deliveryTab === tab ? "active" : ""} onClick={() => setDeliveryTab(tab)}>{tab}{tab === "审核问题" && openIssues.length > 0 && <i>{openIssues.length}</i>}</button>)}
        </div>
        {deliveryTab === "审核问题" && <div className="ps-two-col">
          <Panel title="审核问题清单" eyebrow="REVIEW ISSUES" action={<button className="ps-button" onClick={() => openModal("创建审核批次")}>＋ 新建审核</button>}>
            {reviewItems.map((item) => <button key={item.id} className={`ps-review-row ${selectedReview === item.id ? "active" : ""}`} onClick={() => setSelectedReview(item.id)}><span className={`ps-review-level ${item.level === "重要" ? "high" : item.level === "一般" ? "medium" : "low"}`} /><span className="ps-review-copy"><b>{item.title}</b><small>{item.target}</small></span><Badge tone={reviewStatuses[item.id] === "已解决" ? "success" : reviewStatuses[item.id] === "待复核" ? "info" : "warning"}>{reviewStatuses[item.id] || "待处理"}</Badge></button>)}
            {!reviewItems.length && <EmptyState title="暂无审核问题" description="完成分镜和生成成果后，可创建审核批次。" />}
          </Panel>
          <Panel title="审核处理" eyebrow="REVIEW DETAIL">
            {selectedReviewItem ? <div className="ps-review-detail">
              <Badge tone={reviewStatuses[selectedReviewItem.id] === "已解决" ? "success" : "warning"}>{reviewStatuses[selectedReviewItem.id] || "待处理"}</Badge>
              <h4>{selectedReviewItem.title}</h4>
              <p>请结合关联镜头与视觉资产进行检查。处理结论会影响交付检查状态。</p>
              <div className="ps-detail-meta"><span>问题编号</span><b>{selectedReviewItem.id}</b></div>
              <div className="ps-detail-meta"><span>关联对象</span><b>{selectedReviewItem.target}</b></div>
              <div className="ps-detail-meta"><span>问题等级</span><b>{selectedReviewItem.level}</b></div>
              <label className="ps-review-note">处理意见<textarea value={reviewNotes[selectedReviewItem.id] || ""} onChange={(e) => setReviewNotes((items) => ({ ...items, [selectedReviewItem.id]: e.target.value }))} placeholder="记录问题原因、修改要求或复核结论..." /></label>
              <div className="ps-review-detail-actions">
                <button className="ps-button" onClick={() => { setReviewStatuses((items) => ({ ...items, [selectedReviewItem.id]: "待复核" })); announce("已转为待复核（模拟）"); }}>转为待复核</button>
                <button className="ps-button" onClick={() => changeStage("storyboard")}>查看分镜</button>
                <button className="ps-button primary" onClick={() => { setReviewStatuses((items) => ({ ...items, [selectedReviewItem.id]: "已解决" })); announce("审核问题已标记解决（模拟）"); }}>标记已解决</button>
              </div>
            </div> : <EmptyState title="选择一项审核问题" description="查看问题详情并记录处理意见。" />}
          </Panel>
        </div>}
        {deliveryTab === "交付检查" && <Panel title="交付检查清单" eyebrow="DELIVERY READINESS" action={<Badge tone={checklistComplete && openIssues.length === 0 ? "success" : "warning"}>{checklistComplete && openIssues.length === 0 ? "可以创建交付版本" : "尚未满足交付条件"}</Badge>}>
          <p className="ps-delivery-check-intro">逐项核对交付内容。勾选表示本轮原型检查已完成，不代表后端数据已验证。</p>
          <div className="ps-delivery-checklist">{checklistLabels.map((item, index) => <label key={item} className={deliveryChecklist[index] ? "complete" : ""}><input type="checkbox" checked={deliveryChecklist[index]} onChange={(e) => setDeliveryChecklist((items) => items.map((value, i) => i === index ? e.target.checked : value))} /><span><b>{item}</b><small>{["检查剧本版本与分集内容", "检查角色、场景和道具引用版本", "检查镜头序列与场景关联", "筛选可用于交付的生成结果", "处理全部未解决审核问题", "预览成片与字幕、安全区域"][index]}</small></span><Badge tone={deliveryChecklist[index] ? "success" : "neutral"}>{deliveryChecklist[index] ? "已检查" : "待检查"}</Badge></label>)}</div>
          {openIssues.length > 0 && <div className="ps-delivery-warning">仍有 {openIssues.length} 项审核问题未解决，不能创建正式交付版本。<button className="ps-link" onClick={() => setDeliveryTab("审核问题")}>前往处理 →</button></div>}
          <div className="ps-delivery-note"><label>交付版本备注<textarea value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} placeholder="记录本次交付范围、修改说明或版本备注..." /></label><button className="ps-button primary" disabled={!canCreateDelivery} onClick={createDeliveryVersion}>创建交付版本</button></div>
        </Panel>}
        {deliveryTab === "版本记录" && <Panel title="交付版本记录" eyebrow="DELIVERY HISTORY" action={<Badge tone="neutral">{deliveryVersions.length + 1} 个版本</Badge>}>
          <div className="ps-delivery-version-row"><div className="ps-version-mark">V1</div><div><b>初始演示交付版本</b><small>系统演示数据 · 包含剧本、资产、分镜与生成结果</small></div><Badge tone="success">已有版本</Badge><button className="ps-link" onClick={() => openModal("V1 交付内容预览")}>预览内容 →</button></div>
          {deliveryVersions.map((item) => <div className="ps-delivery-version-row" key={item.version}><div className="ps-version-mark">V{item.version}</div><div><b>交付版本 V{item.version}</b><small>{item.createdAt} · {item.note || "无备注"}</small></div><Badge tone={item.status === "已确认" ? "success" : "warning"}>{item.status}</Badge><button className="ps-link" onClick={() => openModal(`V${item.version} 交付内容预览`)}>预览内容 →</button>{item.status !== "已确认" && <button className="ps-link" onClick={() => { setDeliveryVersions((items) => items.map((version) => version.version === item.version ? { ...version, status: "已确认" } : version)); announce(`交付版本 V${item.version} 已确认（模拟）`); }}>确认版本</button>}</div>)}
          <div className="ps-config-note">版本仅保存在当前原型会话；未生成真实压缩包、下载文件或外部发布链接。</div>
        </Panel>}
        <div className="ps-delivery-bottom-actions"><button className="ps-button" onClick={() => changeStage("generation")}>← 返回视觉生成</button><button className="ps-button" onClick={() => setDeliveryTab("交付检查")}>查看交付检查</button><button className="ps-button primary" onClick={() => { setDeliveryTab("版本记录"); announce("已打开交付版本记录"); }}>查看交付版本 →</button></div>
      </>
    );
  };

  const content = useMemo(() => {
    switch (stage) {
      case "source": return renderSource();
      case "adaptation": return renderAdaptation();
      case "script": return renderScript();
      case "assets": return renderAssets();
      case "storyboard": return renderStoryboard();
      case "generation": return renderGeneration();
      case "delivery": return renderDelivery();
      default: return renderSource();
    }
  }, [stage, episode, selectedChapter, sceneIndex, assetTab, selectedAsset, selectedShot, selectedJob, selectedReview, reviewStatuses, search, filter, editorText, prompt, showModal, sourceFileName, sourceAnalyzed, isEmptyProject, adaptationTab, adaptationDirection, adaptationGenre, adaptationAudience, adaptationFormat, adaptationTargetCount, adaptationEpisodes, selectedAdaptationEpisode, adaptationVersion, adaptationSaved, adaptationConfirmed, customAssets, assetDescriptions, assetDraftName, assetDraftDescription, showAssetCreate, assetVersion, storyboardShots, storyboardSaved, generationJobs, reviewNotes, deliveryChecklist, deliveryVersions, deliveryNote, deliveryTab]);

  return (
    <div className="ps-shell">
      <main className="ps-main">
        <div className="ps-stage-progress">
          {stageDefinitions.map((item, index) => <React.Fragment key={item.key}><button className={stage === item.key ? "active" : index < stageDefinitions.findIndex((s) => s.key === stage) ? "past" : ""} onClick={() => changeStage(item.key)}><span>{index + 1}</span>{item.name}</button>{index < 6 && <i />}</React.Fragment>)}
        </div>
        <div className="ps-stage-actions">
          <span>使用上方进度条切换阶段</span>
          <div>
            <button className="ps-button" onClick={() => announce("工作区帮助为模拟入口")}>帮助</button>
            <button className="ps-button primary" onClick={() => openModal(`${current.name}工作区操作`)}>＋ 新建内容</button>
          </div>
        </div>
        <div className="ps-stage-owner">
          <span><i>林</i><small>项目归属</small><b>林知远</b></span>
          <span><i className="muted">周</i><small>最近操作</small><b>周予安 · 今天 09:12</b></span>
          <span className="ps-stage-owner-note">本阶段成果可被后续阶段引用，确认后再继续流转</span>
        </div>
        <div className="ps-content">{content}</div>
        <section className="ps-flow-bridge">
          <div><small>上游输入</small><b>{({
            source: "项目基础信息与原著资料",
            adaptation: "原著理解成果 · 故事梗概 / 人物关系 / 世界观",
            script: "改编定位 · 故事设定 · 分集规划",
            assets: "剧本人物、场景与道具引用",
            storyboard: "已确认剧本与视觉资产版本",
            generation: "分镜镜头、景别、运镜与视觉提示词",
            delivery: "剧本、视觉资产、分镜及生成结果",
          } as Record<StageKey, string>)[stage]}</b><span>可查看来源内容与版本</span></div>
          <div className="ps-flow-arrow">→</div>
          <div><small>本阶段产出</small><b>{({
            source: "原著理解成果包",
            adaptation: "改编方案与分集大纲",
            script: "分集剧本与场景文本",
            assets: "角色、场景、道具资产及版本",
            storyboard: "镜头序列与分镜描述",
            generation: "图片、视频生成结果及筛选版本",
            delivery: "审核结论与交付版本",
          } as Record<StageKey, string>)[stage]}</b><span>将成为下一阶段可引用资料</span></div>
          <button className="ps-button primary" onClick={() => changeStage(stageDefinitions[Math.min(stageDefinitions.findIndex((item) => item.key === stage) + 1, 6)].key)}>{stage === "delivery" ? "查看交付成果" : "进入下一阶段"} →</button>
        </section>
        <footer className="ps-footer">AI 漫剧创作平台 · 独立交互原型 · 模拟数据，不代表真实业务状态</footer>
      </main>

      {notice && <div className="ps-toast">{notice}<button onClick={() => setNotice("")}>×</button></div>}

      {showModal && <div className="ps-modal-backdrop" onClick={() => setShowModal(false)}><div className="ps-modal" onClick={(e) => e.stopPropagation()}><div className="ps-modal-head"><b>{modalTitle}</b><button onClick={() => setShowModal(false)}>×</button></div><div className="ps-modal-body"><div className="ps-modal-symbol">✦</div><h3>{modalTitle}</h3><p>这里是独立原型中的交互预览。正式业务操作、数据保存和文件处理尚未接入。</p><label>备注<textarea placeholder="可在此输入模拟内容..." /></label></div><div className="ps-modal-foot"><button className="ps-button" onClick={() => setShowModal(false)}>取消</button><button className="ps-button primary" onClick={() => { setShowModal(false); announce("已完成模拟操作，未写入真实数据"); }}>确认预览</button></div></div></div>}
    </div>
  );
}
