import { useMemo, useRef, useState } from "react";
import {
  Archive, ArrowDownToLine, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight,
  CircleAlert, Clock3, Code2, FileArchive, FilePlus2, FileText, Folder, FolderPlus,
  History, LayoutTemplate, Layers3, Package, Plus, Search, Settings2, Sparkles, Upload,
  X, Zap
} from "lucide-react";
import { INITIAL_ITEMS, type CapabilitySection } from "./capabilityData";
import "./CapabilityWorkspaceRedesigned.css";
import ModelWorkspace from "./ModelWorkspace";
import PromptStudio from "./PromptStudioV2";

type Props = {
  section: CapabilitySection;
  onSectionChange: (s: CapabilitySection) => void;
  onNavigate: (w: "business" | "capability" | "tasks") => void;
  externalQuery?: string;
  scenario?: unknown;
  onScenarioChange?: (s: unknown) => void;
};
type Skill = {
  id: string; name: string; description: string; stage: string; published: string;
  draft: boolean; updated: string; files: Record<string, string>;
};
type View = "library" | "detail" | "editor" | "versions";
type Modal = "create" | "import" | "publish" | null;

const starterFiles: Record<string, string> = {
  "SKILL.md": "# 剧本生成 Skill\n\n## 能力目标\n根据用户选定的、已经确认的分集大纲，生成一整集可供后续分镜制作的剧本。\n\n## 适用范围\n适用于完成原著分析和分集规划后的剧本创作环节。\n\n## 输入资料\n- 全局故事资料与人物设定\n- 全局分集规划\n- 用户选定的当前集分集大纲\n- 对应原著章节（辅助核实）\n- 本次任务的额外创作要求\n\n## 创作边界\n- 不得改变当前集大纲的核心事件和剧情走向\n- 可以合理调整情节衔接、场次安排和对白\n- 不擅自改变已经确认的人物核心设定\n\n## 输出\n一次生成整集剧本，使用平台统一剧本格式，生成后按场次审核。",
  "workflow.md": "# 工作流程\n\n1. 理解全局故事资料和人物设定。\n2. 阅读用户选定的当前集分集大纲。\n3. 核对必要的原著章节信息。\n4. 按大纲组织整集场次、动作和对白。\n5. 检查核心事件、人物设定与剧情走向是否一致。\n6. 输出完整剧本供用户逐场审核。",
  "writing-principles.md": "# 剧作原则与改编约束\n\n- 尊重已确认分集大纲的核心事件与剧情走向。\n- 人物行为应符合已确认的性格、动机、背景和关系。\n- 场次衔接应清晰，避免无必要的重复叙述。\n- 对白应服务人物塑造、冲突和情节推进。",
  "screenplay-format.md": "# 平台剧本格式\n\n此文件用于维护平台统一剧本格式规范。具体格式待专业设计确认，当前不预设外部项目格式。",
  "examples/example.md": "# 示例\n\n此处放置经过审核的剧本示例。"
};
const initialSkills: Skill[] = [
  { id:"story-analysis", name:"故事分析 Skill", description:"分析原著，提取故事信息、人物关系、关键事件与叙事线索。", stage:"原著理解", published:"V1.0", draft:false, updated:"今天 09:32", files:{...starterFiles,"SKILL.md":"# 故事分析 Skill\n\n## 能力目标\n分析原著并提取结构化故事信息。\n\n## 输出方向\n故事主线、关键事件、人物设定、人物关系、重要伏笔与世界观资料。\n"} },
  { id:"adaptation", name:"分集规划 Skill", description:"依据原著分析和改编要求，规划全局分集结构与单集大纲。", stage:"改编规划", published:"V1.0", draft:false, updated:"今天 09:18", files:{...starterFiles,"SKILL.md":"# 分集规划 Skill\n\n## 能力目标\n依据原著分析和改编要求规划分集大纲。\n"} },
  { id:"screenplay", name:"剧本生成 Skill", description:"依据用户确认的分集大纲，生成完整单集剧本。", stage:"剧本创作", published:"V1.2", draft:true, updated:"今天 10:06", files:starterFiles },
  { id:"storyboard", name:"分镜 Skill", description:"将已审核的剧本转化为可供视觉制作的分镜脚本。", stage:"分镜生产", published:"尚未发布", draft:true, updated:"昨天 16:20", files:{"SKILL.md":"# 分镜 Skill\n\n## 能力目标\n将剧本转化为分镜脚本。\n\n## 专业内容\n待专业人员补充。"} },
  { id:"visual-assets", name:"视觉资产提取 Skill", description:"从故事内容中统一识别和组织人物、场景、道具三类视觉资产。", stage:"视觉资产", published:"尚未发布", draft:true, updated:"昨天 15:10", files:{"SKILL.md":"# 视觉资产提取 Skill\n\n## 能力目标\n从故事内容中识别人物、场景和道具资产。\n\n## 专业内容\n待专业人员补充。"} }
];
const skillTemplates = [
  ["故事分析","原著理解"],["分集规划","改编规划"],["剧本生成","剧本创作"],
  ["分镜","分镜生产"],["视觉资产提取","视觉资产"]
];
const versions = [
  {version:"V1.2",date:"2026-11-29 16:42",note:"完善人物设定约束与逐场审核要求",status:"当前发布"},
  {version:"V1.1",date:"2026-11-25 11:08",note:"调整剧本输入资料说明",status:"历史版本"},
  {version:"V1.0",date:"2026-11-21 18:30",note:"初始发布版本",status:"历史版本"}
];
const sections = [
  {key:"skill" as const,label:"Skill 能力库",desc:"专业能力包的创建、编辑与发布"}
];
const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export default function CapabilityWorkspaceRedesigned({section,onSectionChange,onNavigate,externalQuery=""}:Props) {
  const [skills,setSkills] = useState(initialSkills);
  const [selectedContextId,setSelectedContextId] = useState("context.novel_world");
  const [selectedId,setSelectedId] = useState("screenplay");
  const [view,setView] = useState<View>("library");
  const [modal,setModal] = useState<Modal>(null);
  const [query,setQuery] = useState("");
  const [fileName,setFileName] = useState("SKILL.md");
  const [fileDraft,setFileDraft] = useState(starterFiles["SKILL.md"]);
  const [newName,setNewName] = useState("新建 Skill");
  const [newDescription,setNewDescription] = useState("");
  const [template,setTemplate] = useState("空白 Skill");
  const [importName,setImportName] = useState("");
  const [importMode,setImportMode] = useState<"replace"|"merge">("replace");
  const [message,setMessage] = useState("原型 · 模拟数据 · 未连接真实服务");
  const [showPreview,setShowPreview] = useState(false);
  const [advanced,setAdvanced] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const skill = skills.find(x=>x.id===selectedId) || skills[0];
  const filtered = useMemo(()=>skills.filter(x=>(x.name+" "+x.description+" "+x.stage).toLowerCase().includes((query||externalQuery).toLowerCase())),[skills,query,externalQuery]);
  const updateSkill = (patch:Partial<Skill>) => setSkills(p=>p.map(x=>x.id===selectedId?{...x,...patch}:x));
  const openSkill = (id:string,next:View="detail") => {
    setSelectedId(id); const target=skills.find(x=>x.id===id);
    if(target){setFileName(Object.keys(target.files)[0]||"SKILL.md");setFileDraft(target.files[Object.keys(target.files)[0]]||"");}
    setView(next);
  };
  const saveFile = () => { updateSkill({files:{...skill.files,[fileName]:fileDraft},draft:true,updated:"刚刚"}); setMessage("草稿已保存（本地原型模拟），已发布版本不受影响。"); };
  const createSkill = () => {
    const label=template==="空白 Skill"?"新建 Skill":template+" Skill";
    const files=template==="空白 Skill"?{"SKILL.md":"# "+label+"\n\n## 能力目标\n\n请填写此 Skill 的专业能力说明。\n"}:{...starterFiles,"SKILL.md":"# "+label+"\n\n## 能力目标\n\n请补充该能力的专业目标、输入和输出。\n"};
    const item:Skill={id:"skill-"+Date.now(),name:newName.trim()||label,description:newDescription||"尚未填写能力简介",stage:skillTemplates.find(x=>x[0]===template)?.[1]||"未分类",published:"尚未发布",draft:true,updated:"刚刚",files};
    setSkills(p=>[item,...p]);setSelectedId(item.id);setFileName("SKILL.md");setFileDraft(files["SKILL.md"]);setModal(null);setView("editor");setMessage("已创建草稿 Skill 包。");
  };
  const handleZip = (file?:File) => {
    if(!file)return;
    setImportName(file.name);
    setModal("import");
    setMessage("已选择 ZIP 文件。当前原型仅演示导入检查与确认界面，不会解压或写入文件。");
  };
  const confirmImport = () => { updateSkill({draft:true,updated:"刚刚"});setModal(null);setMessage("导入操作已在原型中模拟；真实 ZIP 解压、结构校验与文件替换尚未接入。"); };
  const publish = () => { const parts=skill.published.startsWith("V")?skill.published.slice(1).split(".").map(Number):[1,0]; const next=skill.published==="尚未发布"?"V1.0":"V"+parts[0]+"."+(parts[1]+1); updateSkill({published:next,draft:false,updated:"刚刚"});setModal(null);setView("detail");setMessage("模拟发布完成。正式系统应生成不可变版本，不修改历史版本。"); };
  const exportZip = () => setMessage("ZIP 导出入口已设计；当前原型未接入真实打包与下载。");
  const fileKeys=Object.keys(skill.files);
  const selectFile=(name:string)=>{setFileName(name);setFileDraft(skill.files[name]||"");setShowPreview(false);};
  const currentSection=section==="prompt"?"prompt":section==="model"?"model":section==="context"?"context":section==="diagnostics"?"diagnostics":"skill";

  if(currentSection==="prompt") return <PromptStudio/>;
  if(currentSection==="model") return <ModelWorkspace/>;
  if(currentSection==="context") {
    const contextItems = INITIAL_ITEMS.filter(item=>item.kind==="context");
    const selectedContext = contextItems.find(item=>item.id===selectedContextId) || contextItems[0];
    const usedByNames = (selectedContext.usedBy || []).map(id=>INITIAL_ITEMS.find(item=>item.identifier===id)?.name || id);
    return <div className="cr-root cr-context-workspace">
      <div className="cr-section-head">
        <div><span className="cr-eyebrow">CONTEXT WORKSPACE</span><h2>Context 配置</h2>
          <p>为不同 AI 任务定义可使用的项目资料与生产成果。原始资料仍由项目业务模块维护，Context 不复制或另存一份。</p>
        </div>
      </div>
      <section className="cr-context-explainer">
        <div className="cr-context-explainer-title"><BookOpen size={18}/><div><b>Context 在创作流程中做什么？</b><p>它是 AI 执行任务前的“资料准备规则”，不是让你手动整理资料的地方。</p></div></div>
        <div className="cr-context-flow">
          <div><span>01</span><b>业务模块维护资料</b><small>原著、人物设定、已确认剧本等</small></div>
          <ArrowRight size={16}/>
          <div><span>02</span><b>Context 组织可用资料</b><small>按任务需要选择、校验和组合</small></div>
          <ArrowRight size={16}/>
          <div><span>03</span><b>任务执行时固定输入</b><small>记录本次实际使用的资料版本</small></div>
        </div>
        <div className="cr-context-tip"><Check size={14}/>普通创作人员不需要在这里拼装资料；只需在业务任务中补充本次要求，系统会自动准备其余上下文。</div>
      </section>
      <div className="cr-context-content">
        <section className="cr-context-list">
          <div className="cr-context-list-head"><div><b>可供能力引用的 Context</b><span>{contextItems.length} 个配置</span></div><small>由高级人员维护与检查</small></div>
          {contextItems.map(item=><button key={item.id} className={selectedContext.id===item.id?"cr-context-item active":"cr-context-item"} onClick={()=>setSelectedContextId(item.id)}>
            <span className="cr-context-item-icon"><Layers3 size={17}/></span>
            <span className="cr-context-item-main"><b>{item.name}</b><small>{item.description}</small><em>{(item.fields||[]).length} 个资料字段 · {(item.usedBy||[]).length} 处能力引用</em></span>
            <span className={item.status==="正常"?"cr-status good":"cr-status muted"}>{item.status==="正常"?"可用":"草稿"}</span>
            <ChevronRight size={15}/>
          </button>)}
        </section>
        <aside className="cr-context-detail">
          <div className="cr-context-detail-head"><div><span className="cr-eyebrow">CONTEXT DETAIL</span><h3>{selectedContext.name}</h3><p>{selectedContext.description}</p></div><span className={selectedContext.status==="正常"?"cr-status good":"cr-status muted"}>{selectedContext.status==="正常"?"可用":"草稿"}</span></div>
          <div className="cr-context-meta"><span>标识 <b>{selectedContext.identifier}</b></span><span>版本 <b>{selectedContext.version}</b></span></div>
          <div className="cr-context-detail-section"><b>包含哪些资料</b><small>执行时由系统从对应业务数据中获取</small>
            <div className="cr-context-fields">{(selectedContext.fields||[]).map(field=><div key={field.name}><span><b>{field.name}</b><small>{field.note}</small></span><em>{field.source}</em></div>)}</div>
          </div>
          <div className="cr-context-detail-section"><b>哪些能力会使用它</b>
            {usedByNames.length>0?<div className="cr-context-uses">{usedByNames.map(name=><span key={name}>{name}</span>)}</div>:<p className="cr-context-empty">暂未被能力引用</p>}
          </div>
          <div className="cr-context-footnote"><CircleAlert size={14}/><span>这里展示的是资料结构与引用关系，不是资料内容本身。资料的新增、编辑和审核请在对应项目业务环节完成。</span></div>
        </aside>
      </div>
    </div>;
  }
  if(currentSection==="diagnostics") return <div className="cr-root"><div className="cr-section-head"><div><span className="cr-eyebrow">RUNS & DIAGNOSTICS</span><h2>运行与诊断</h2><p>查看业务生产与能力验证记录。当前仅展示原型模拟数据。</p></div></div><div className="cr-placeholder"><ActivityIcon/><b>运行记录仍由任务中心统一承载</b><p>可前往任务中心查看任务状态和执行结果。</p><button onClick={()=>onNavigate("tasks")}>打开任务中心 <ArrowRight size={14}/></button></div></div>;

  return <div className="cr-root">
    <div className="cr-workspace-head">
      <div><span className="cr-eyebrow">CAPABILITY WORKSPACE / SKILL</span><h2>Skill 能力库</h2><p>以专业文件包维护可复用能力，在业务环节中选择已发布版本。</p></div>
      <div className="cr-head-actions"><button className="cr-button secondary" onClick={()=>{setModal("create");setTemplate("空白 Skill");}}><Plus size={14}/>新建 Skill</button><button className="cr-button primary" onClick={()=>fileInput.current?.click()}><Upload size={14}/>导入 ZIP</button><input ref={fileInput} hidden type="file" accept=".zip,application/zip" onChange={e=>handleZip(e.target.files?.[0])}/></div>
    </div>
    {view !== "library" && <div className="cr-skill-tabs">
      <button className={view==="library"?"active":""} onClick={()=>setView("library")}>能力库</button>
      {view!=="library"&&<><ChevronRight size={13}/><button className={view==="detail"?"active":""} onClick={()=>setView("detail")}>{skill.name}</button></>}
      {view==="editor"&&<><ChevronRight size={13}/><button className="active">编辑工作区</button></>}
      {view==="versions"&&<><ChevronRight size={13}/><button className="active">版本历史</button></>}
    </div>}

    {view==="library"&&<div className="cr-library">
      <div className="cr-library-toolbar"><div><b>核心创作能力</b><span>{skills.length} 个 Skill</span></div><label className="cr-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索 Skill 名称、用途或业务环节"/></label></div>
      <div className="cr-skill-grid">{filtered.map((item)=> <button className="cr-skill-card" key={item.id} onClick={()=>openSkill(item.id)}>
        <div className="cr-skill-card-top"><span className="cr-skill-icon"><Zap size={19}/></span><span className={item.published==="尚未发布"?"cr-status muted":"cr-status good"}>{item.published==="尚未发布"?"未发布":item.published}</span></div>
        <b>{item.name}</b><p>{item.description}</p>
        <div className="cr-skill-card-meta"><span>{item.stage}</span><span>{item.draft?"有未发布修改":"已同步发布"}</span></div>
        <div className="cr-skill-card-foot"><span>更新于 {item.updated}</span><ChevronRight size={15}/></div>
      </button>)}</div>
      <div className="cr-library-foot"><div><Package size={16}/><span><b>专业能力包</b><small>支持平台内编辑与本地 ZIP 维护；草稿与已发布版本相互隔离。</small></span></div><button onClick={()=>setModal("create")}>从模板创建 <ArrowRight size={14}/></button></div>
    </div>}

    {view==="detail"&&<div className="cr-detail-layout">
      <section className="cr-detail-main">
        <div className="cr-detail-title"><span className="cr-skill-icon large"><Zap size={23}/></span><div><div className="cr-title-line"><h3>{skill.name}</h3><span className={skill.published==="尚未发布"?"cr-status muted":"cr-status good"}>{skill.published==="尚未发布"?"未发布":"已发布"}</span></div><p>{skill.description}</p></div></div>
        <div className="cr-detail-stats"><div><small>当前发布版本</small><b>{skill.published}</b></div><div><small>草稿状态</small><b>{skill.draft?"有未发布修改":"与发布版本一致"}</b></div><div><small>适用业务环节</small><b>{skill.stage}</b></div></div>
        <div className="cr-detail-section"><div className="cr-section-title"><b>能力包文件</b><button onClick={()=>setView("editor")}>进入编辑 <ArrowRight size={13}/></button></div><div className="cr-file-list">{Object.keys(skill.files).map(name=><button key={name} onClick={()=>{selectFile(name);setView("editor");}}><FileText size={15}/><span>{name}</span><small>{name==="SKILL.md"?"入口文件":"文件"}</small><ChevronRight size={14}/></button>)}</div></div>
        <div className="cr-detail-section"><div className="cr-section-title"><b>业务使用</b><span>剧本创作任务示例</span></div><div className="cr-usage"><div><span>专业能力</span><b>{skill.name} · {skill.published}</b></div><div><span>本次任务要求</span><b>剧本初稿生成 Prompt · V1.3</b></div><div><span>模型配置</span><b>主文本生成 Profile · V3</b></div><div><span>业务资料</span><b>全局故事资料 + 已确认分集大纲 + 原著章节</b></div></div><p className="cr-hint">示意配置。实际任务开始时应固定所选版本及业务资料快照；此处不连接真实执行服务。</p></div>
      </section>
      <aside className="cr-detail-side"><div className="cr-side-card"><b>版本与操作</b><div className="cr-side-version"><span>当前发布</span><strong>{skill.published}</strong></div><div className="cr-side-version"><span>草稿</span><strong>{skill.draft?"有未发布修改":"无"}</strong></div><button className="cr-button primary full" onClick={()=>{setFileName(Object.keys(skill.files)[0]||"SKILL.md");setFileDraft(skill.files[Object.keys(skill.files)[0]]||"");setView("editor");}}>编辑 Skill</button><button className="cr-button secondary full" onClick={exportZip}><ArrowDownToLine size={14}/>导出 ZIP</button><button className="cr-button secondary full" onClick={()=>setView("versions")}><History size={14}/>版本历史</button><button className="cr-button secondary full" onClick={()=>setModal("publish")}><Check size={14}/>检查并发布</button></div></aside>
    </div>}

    {view==="editor"&&<div className="cr-editor-shell">
      <div className="cr-editor-toolbar"><div><b>{skill.name}</b><span className="cr-status draft">草稿编辑</span><small>修改不会覆盖当前已发布版本</small></div><div><button className="cr-button secondary" onClick={()=>setShowPreview(!showPreview)}>{showPreview?"返回编辑":"预览"}</button><button className="cr-button secondary" onClick={()=>fileInput.current?.click()}><Upload size={13}/>导入 ZIP</button><button className="cr-button secondary" onClick={exportZip}><ArrowDownToLine size={13}/>导出 ZIP</button><button className="cr-button primary" onClick={saveFile}>保存草稿</button></div></div>
      <div className="cr-editor-body">
        <aside className="cr-file-tree"><div className="cr-pane-head">文件 <span><button title="新建文件" onClick={()=>{const n="new-file.md";updateSkill({files:{...skill.files,[n]:"# 新文件\n\n"}});selectFile(n);}}><FilePlus2 size={14}/></button><button title="新建文件夹（示意）" onClick={()=>setMessage("目录管理为原型交互示意。")}><FolderPlus size={14}/></button></span></div>
          {fileKeys.map(name=><button key={name} className={fileName===name?"selected":""} onClick={()=>selectFile(name)}>{name.includes("/")?<Folder size={14}/>:<FileText size={14}/>}<span>{name}</span></button>)}
        </aside>
        <section className="cr-code-pane"><div className="cr-pane-head"><span><Code2 size={14}/>{fileName}</span><small>Markdown · UTF-8</small></div><textarea aria-label="Markdown 文件编辑器" spellCheck={false} value={fileDraft} onChange={e=>setFileDraft(e.target.value)}/><div className="cr-editor-status"><span>Markdown</span><span>本地草稿 · 未连接文件存储</span></div></section>
        {showPreview&&<aside className="cr-preview-pane"><div className="cr-pane-head">内容预览</div><pre>{fileDraft}</pre></aside>}
      </div>
      <div className="cr-editor-bottom"><span><CircleAlert size={13}/>自动保存未接入；请使用“保存草稿”保存本地原型状态。</span><button className="cr-button primary" onClick={()=>setModal("publish")}>检查并发布 <ArrowRight size={13}/></button></div>
    </div>}

    {view==="versions"&&<div className="cr-versions"><div className="cr-section-title"><div><b>版本历史</b><p>已发布版本独立保存；后续草稿修改不影响历史任务引用。</p></div><button className="cr-button secondary" onClick={exportZip}><ArrowDownToLine size={14}/>导出当前发布包</button></div><div className="cr-version-list">{versions.map(v=><article key={v.version}><span className="cr-version-dot"/><div><div className="cr-title-line"><b>{v.version}</b><span className={v.status==="当前发布"?"cr-status good":"cr-status muted"}>{v.status}</span></div><p>{v.note}</p><small>{v.date}</small></div><button className="cr-button secondary" onClick={()=>setMessage(v.version+" 内容查看为原型示意，未连接版本存储。")}>查看版本</button></article>)}</div></div>}
    <div className="cr-feedback"><Check size={13}/>{message}<button onClick={()=>setMessage("")} aria-label="关闭提示"><X size={13}/></button></div>

    {modal&&<div className="cr-modal-backdrop" onClick={()=>setModal(null)}><div className="cr-modal" onClick={e=>e.stopPropagation()}>
      <div className="cr-modal-head"><div><b>{modal==="create"?"新建 Skill":modal==="import"?"导入 Skill ZIP":"发布前检查"}</b><p>{modal==="create"?"选择模板或从空白包开始。":modal==="import"?"检查文件包并预览导入影响。":"检查通过后创建一个新的不可变版本。"}</p></div><button onClick={()=>setModal(null)}><X size={17}/></button></div>
      {modal==="create"&&<div className="cr-modal-content"><label>创建方式<select value={template} onChange={e=>setTemplate(e.target.value)}><option>空白 Skill</option>{skillTemplates.map(x=><option key={x[0]}>{x[0]}</option>)}</select></label><label>Skill 名称<input value={newName} onChange={e=>setNewName(e.target.value)}/></label><label>能力简介<textarea value={newDescription} onChange={e=>setNewDescription(e.target.value)} placeholder="描述这个 Skill 的专业用途"/></label><div className="cr-template-note"><LayoutTemplate size={15}/>模板仅提供入口文件与基础目录，不预置未经审核的专业规则。</div></div>}
      {modal==="import"&&<div className="cr-modal-content"><div className="cr-import-file"><FileArchive size={24}/><div><b>{importName}</b><small>ZIP 文件 · 原型模拟检查</small></div></div><div className="cr-check-list"><span><Check size={14}/>已选择 ZIP 文件</span><span><Check size={14}/>导入目标：当前 Skill 草稿</span><span><CircleAlert size={14}/>真实目录解析、入口文件与引用检查尚未接入</span></div><label>导入策略<select value={importMode} onChange={e=>setImportMode(e.target.value as "replace"|"merge")}><option value="replace">完整替换当前草稿（模拟）</option><option value="merge">合并到当前草稿（模拟）</option></select></label><p className="cr-hint">确认前应预览文件差异。导入不会覆盖已发布版本。当前按钮仅演示交互，不会解压 ZIP。</p></div>}
      {modal==="publish"&&<div className="cr-modal-content"><div className="cr-check-list"><span><Check size={14}/>入口文件 SKILL.md 存在</span><span><Check size={14}/>文件内容可读取</span><span><CircleAlert size={14}/>文件引用与包结构检查尚未接入</span><span><CircleAlert size={14}/>专业内容需由专业人员预览确认</span></div><label>版本说明<textarea placeholder="简要说明本次版本变更"/></label><p className="cr-hint">这是发布流程示意。真实发布必须在完整检查通过后执行。</p></div>}
      <div className="cr-modal-foot"><button className="cr-button secondary" onClick={()=>setModal(null)}>取消</button><button className="cr-button primary" onClick={modal==="create"?createSkill:modal==="import"?confirmImport:publish}>{modal==="create"?"创建并编辑":modal==="import"?"确认导入（模拟）":"确认发布（模拟）"}</button></div>
    </div></div>}
  </div>;
}
function ActivityIcon(){return <Clock3 size={26}/>;}
