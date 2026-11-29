import { useMemo, useState } from "react";
import { AlertCircle, Bot, Check, ChevronDown, ChevronRight, ClipboardCheck, FileText, LockKeyhole, Save, Send, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import { stages } from "./PromptStudio";
import "./PromptStudioV2.css";

type Stage = (typeof stages)[number];
type ContractField = { name: string; type: string; required: boolean; source: string };
type StagePrompt = { name: string; desc: string; body: string; status: "草稿" | "已发布"; version: string };
const stageContent: Record<string, { desc: string; body: string; inputs: ContractField[]; outputs: ContractField[]; guidance: string[] }> = {
  source: {
    desc: "基于项目原著材料形成准确、完整、可供创作参考的原著理解成果。",
    body: "# 专业定位\n请以资深文学分析与漫剧内容顾问的专业视角开展工作。\n\n# 工作目标\n充分理解用户提供的原著，形成准确、全面、便于用户确认和后续使用的原著理解成果。\n\n# 创作与分析要求\n以原著内容为依据，梳理故事、人物、关系、情节和主题；区分原文事实、合理推断与未知信息；对存在歧义或材料不足之处明确说明，不得编造原著中不存在的事实。\n\n# 最终交付\n形成结构清晰、依据明确的原著理解成果，遵循系统规定的输出契约。",
    inputs: [{name:"项目原著材料",type:"原著正文 / 版本信息",required:true,source:"项目原著模块"},{name:"项目背景",type:"项目上下文",required:false,source:"项目系统"}],
    outputs: [{name:"原著理解成果",type:"结构化业务结果",required:true,source:"原著理解阶段输出"}],
    guidance:["说明分析范围与原著依据，避免把推断写成事实。","覆盖故事、人物、关系、主题及重要情节等核心理解内容。","对信息缺失、歧义和不确定结论明确标注。"]
  },
  adaptation: {
    desc: "结合原著及用户的创作意图，形成用户认可的漫剧改编规划成果。",
    body: "# 专业定位\n请以资深漫剧总编、内容策划与改编顾问的专业视角开展工作。\n\n# 工作目标\n根据用户提供的原著及相关参考材料，形成符合项目定位和用户创作意图的改编规划成果。\n\n# 创作与规划要求\n充分理解材料中的故事主题、人物动机和关键关系；结合用户目标提出合理的改编构想；说明重要调整的依据与理由；尊重原著核心价值，同时允许用户明确提出新的创作方向。不要将某一种拆解步骤或固定创作顺序设为完成规划的前提。\n\n# 最终交付\n形成完整、清晰、可供用户确认和后续创作引用的改编规划成果，遵循系统规定的输出契约。",
    inputs: [{name:"原著及参考材料",type:"原著正文 / 用户上传材料",required:true,source:"项目资料"},{name:"已有创作成果",type:"用户选择的阶段成果",required:false,source:"项目成果库"},{name:"用户改编要求",type:"文本",required:false,source:"本次业务请求"}],
    outputs: [{name:"改编规划成果",type:"结构化业务结果",required:true,source:"改编规划阶段输出"}],
    guidance:["明确改编定位、受众、风格和用户目标，但不预设唯一创作路线。","区分原著依据、改编建议和新增创意。","交付成果应完整表达用户需要的改编规划，不把内部步骤变成固定前置条件。"]
  },
  script: {
    desc: "根据用户提供的原著、参考资料及创作要求，完成用户需要的剧本成果。",
    body: "# 专业定位\n请以专业漫剧编剧的视角开展剧本创作。\n\n# 工作目标\n根据用户本次提供或选择的材料，完成符合项目定位和创作要求的剧本成果。用户可以直接提供小说原著，也可以选择已有的改编规划、人物设定、分集大纲或其他参考成果。\n\n# 创作要求\n充分理解本次输入材料和用户要求，自主判断适合的创作组织方式；保持人物动机、故事逻辑和情节关系的一致性；尊重用户明确确认的设定与约束；材料不足或要求存在冲突时，明确指出需要确认的内容。不要将故事结构设计、人物设计、分集规划等内部创作步骤固化为必须依次执行的流程。\n\n# 最终交付\n直接交付用户本次需要的剧本成果，确保内容完整、表达清晰，并严格遵循系统规定的输出契约。",
    inputs: [{name:"本次创作材料",type:"小说原著 / 用户选择的参考成果",required:true,source:"项目资料与用户选择"},{name:"已有业务成果",type:"可选阶段成果",required:false,source:"项目成果库"},{name:"用户创作要求",type:"文本",required:false,source:"本次业务请求"}],
    outputs: [{name:"剧本创作成果",type:"结构化剧本业务结果",required:true,source:"剧本创作阶段输出"}],
    guidance:["强调阶段最终目标和剧本交付质量，不要固化内部创作步骤。","允许直接以小说原著为输入，不把改编规划或分集大纲设为默认强制前置条件。","明确用户确认内容、创作自由度、事实依据和信息不足时的处理方式。"]
  },
  assets: {
    desc: "根据项目材料建立、完善并形成可复用的视觉资产成果。",
    body: "# 专业定位\n请以专业影视美术设定师与视觉资产统筹的视角开展工作。\n\n# 工作目标\n根据用户提供的项目材料和视觉要求，完成本次需要的视觉资产成果。\n\n# 创作要求\n准确识别和表达资产身份、外观、结构、材质、色彩及标志性特征；保持已确认设定的一致性；区分来源依据、合理推断和待确认信息；尊重项目既定视觉风格，不擅自覆盖已确认资产。\n\n# 最终交付\n形成清晰、稳定、可供项目后续使用的视觉资产成果，遵循系统规定的输出契约。",
    inputs: [{name:"项目资料",type:"剧本 / 原著 / 用户参考材料",required:true,source:"项目资料"},{name:"已有资产与视觉参考",type:"资产版本 / 图片等",required:false,source:"项目资产库"},{name:"项目视觉要求",type:"风格与用户要求",required:false,source:"项目设置与本次请求"}],
    outputs: [{name:"视觉资产成果",type:"资产设定及关联信息",required:true,source:"视觉资产阶段输出"}],
    guidance:["明确资产设定的依据和适用范围。","强调人物、场景、道具等视觉特征的稳定性与可复用性。","区分已确认信息与待确认内容，避免擅自创造事实。"]
  },
  storyboard: {
    desc: "根据用户提供的剧本及参考资料，形成满足制作需要的分镜成果。",
    body: "# 专业定位\n请以专业分镜导演与影视镜头设计师的视角开展工作。\n\n# 工作目标\n根据用户提供的剧本、视觉资产和创作要求，完成本次需要的分镜成果。\n\n# 创作要求\n准确理解剧本叙事、人物行为和场景关系；镜头设计服务于剧情表达；保持空间、动作和视觉连续性；遵循已确认的资产设定和项目视觉风格；不擅自改变剧本事实和人物行为。\n\n# 最终交付\n形成清晰、连贯、可供后续视觉生产使用的分镜成果，遵循系统规定的输出契约。",
    inputs: [{name:"剧本及相关内容",type:"剧本版本 / 用户提供材料",required:true,source:"剧本成果与项目资料"},{name:"视觉资产",type:"资产版本引用",required:false,source:"项目资产库"},{name:"用户分镜要求",type:"文本",required:false,source:"本次业务请求"}],
    outputs: [{name:"分镜成果",type:"结构化分镜业务结果",required:true,source:"分镜生产阶段输出"}],
    guidance:["围绕分镜最终交付质量组织提示词，不强制采用固定拆解步骤。","明确叙事表达、镜头逻辑、空间连续性和资产一致性要求。","将用户明确要求与模型可自主判断的创作空间区分开。"]
  },
  generation: {
    desc: "根据用户选择的视觉内容与生成要求，完成图片或视频生成相关成果。",
    body: "# 专业定位\n请以专业 AI 视觉生成指导与影视视觉设计的视角开展工作。\n\n# 工作目标\n根据用户提供的分镜、视觉资产、参考素材和生成要求，完成本次需要的视觉生成成果或生成指令成果。\n\n# 执行要求\n充分理解目标画面、主体特征、动作、构图、环境和视觉风格；遵循所选模型实际支持的能力与参数；保持已确认资产特征；明确无法满足的要求和可能存在的生成偏差。\n\n# 最终交付\n交付符合本次业务目标的视觉生成成果及必要说明，遵循系统规定的输出契约。",
    inputs: [{name:"生成目标与参考材料",type:"分镜 / 资产 / 参考图片或视频",required:true,source:"项目成果与用户选择"},{name:"模型能力信息",type:"模型能力描述",required:false,source:"模型配置"},{name:"用户生成要求",type:"文本与参数偏好",required:false,source:"本次业务请求"}],
    outputs: [{name:"视觉生成成果",type:"图片 / 视频 / 生成相关结果",required:true,source:"视觉生成阶段输出"}],
    guidance:["把目标画面、动作、风格和资产一致性作为核心要求。","只提出当前所选模型支持的参数与能力。","说明生成限制和不确定性，不承诺模型无法保证的结果。"]
  }
};
const defaultPrompt = (stage: Stage): StagePrompt => {
 const c = stageContent[stage.id];
 return { name: stage.name + " Prompt", desc: c.desc, body: c.body, status: "已发布", version: "v1.0" };
};

export default function PromptStudio() {
 const [stageId,setStageId]=useState("source");
 const stage=stages.find(x=>x.id===stageId) ?? ({ id: "delivery", name: "审核交付", note: "审核交付阶段暂不配置 AI 审核 Prompt" } as unknown as Stage);
 const [prompts,setPrompts]=useState<Record<string,StagePrompt>>(()=>Object.fromEntries(stages.filter(s=>s.id!=="delivery").map(s=>[s.id,defaultPrompt(s)])));
 const [editorOpen,setEditorOpen]=useState(false);
 const [name,setName]=useState("");
 const [desc,setDesc]=useState("");
 const [body,setBody]=useState("");
 const [mode,setMode]=useState<"manual"|"assistant">("manual");
 const [guidanceOpen,setGuidanceOpen]=useState(true);
 const [showInput,setShowInput]=useState(false);
 const [showOutput,setShowOutput]=useState(false);
 const [view,setView]=useState<"edit"|"test">("edit");
 const [chatInput,setChatInput]=useState("");
 const [chat,setChat]=useState<string[]>(["我会围绕当前业务阶段的最终目标，帮助你完善一份完整 Prompt。不会把阶段内部步骤固化成多个提示词。"]);
 const [notice,setNotice]=useState("独立原型 · Mock 数据 · 未连接真实服务");
 const [saved,setSaved]=useState(false);
 const [tested,setTested]=useState(false);
 const current=prompts[stageId];
 const c=stageContent[stageId];
 const openEditor=()=>{
  setName(current.name);setDesc(current.desc);setBody(current.body);setMode("manual");setView("edit");setGuidanceOpen(true);
  setShowInput(false);setShowOutput(false);setTested(false);setSaved(false);
  setChat(["我已读取当前阶段的 Prompt。你可以让我检查目标、专业要求、创作边界和最终交付。"]);
  setEditorOpen(true);
 };
 const save=(publish=false)=>{
  if(!name.trim()){setNotice("请先填写 Prompt 名称。");return;}
  setPrompts(p=>({...p,[stageId]:{name:name.trim(),desc:desc.trim(),body,status:publish?"已发布":"草稿",version:publish?"v1.1":(p[stageId]?.version??"v1.0")}}));
  setSaved(true);setNotice(publish?"模拟发布完成；当前阶段 Prompt 已更新为已发布版本。":"草稿已保存到当前原型会话（Mock）。");
 };
 const ask=()=>{
  if(!chatInput.trim())return;
  setChat(p=>[...p,"你的问题："+chatInput.trim(),"建议围绕阶段最终业务目标、专业判断、必要边界和交付质量完善正文；不必把内部创作过程拆成固定步骤或多个 Prompt。"]);
  setChatInput("");setNotice("AI 专业建议为预设 Mock 内容。");
 };
 const switchStage=(id:string)=>{setStageId(id);setNotice("已切换到「"+(stages.find(s=>s.id===id)?.name??id)+"」阶段。");};
 const count=useMemo(()=>Object.keys(prompts).length, [prompts]);
 return <div className="ps2-root">
  <header className="ps2-header">
   <div><div className="ps2-eyebrow">PROMPT STUDIO</div><h2>Prompt 工作区</h2><p>每个业务阶段配置一份完整 Prompt，围绕阶段目标交付业务成果。</p></div>
   <div className="ps2-head-actions"><span className="ps2-mock"><i/>独立原型 · Mock 数据</span></div>
  </header>
  <div className="ps2-notice"><Check size={13}/>{notice}</div>
  <div className="ps2-principle"><ShieldCheck size={17}/><span><b>阶段目标优先</b> 各业务阶段独立；一个阶段一份 Prompt，不固化阶段内部步骤。输入材料与输出契约由业务系统定义。</span></div>
  <nav className="ps2-stage-tabs" aria-label="业务阶段">
   {stages.map(s=><button key={s.id} className={stageId===s.id?"active":""} onClick={()=>switchStage(s.id)}>{s.name}<small>1 个 Prompt</small></button>)}<button className={stageId==="delivery"?"active":""} onClick={()=>switchStage("delivery")}>审核交付<small>暂不配置</small></button>
  </nav>
  <section className="ps2-stage-panel">
   <div className="ps2-stage-heading"><div><span className="ps2-kicker">BUSINESS STAGE / {stage.name.toUpperCase()}</span><h3>{stage.name}</h3><p>{stage.note}。本阶段独立完成自身业务目标，不自动触发其他阶段。</p></div><span className="ps2-count">{stage.id==="delivery"?"暂不配置 AI 审核":"阶段级 Prompt"}</span></div>
   {stage.id==="delivery"?<div className="ps2-unconfigured"><ShieldCheck size={22}/><b>审核交付阶段暂不配置 AI Prompt</b><p>当前保留业务阶段入口，后续根据审核交付业务设计再确定是否需要 Prompt。</p></div>:<div className="ps2-prompt-card">
    <div className="ps2-prompt-card-icon"><FileText size={20}/></div>
    <div className="ps2-prompt-card-main"><div className="ps2-prompt-card-title"><b>{current.name}</b><span className={current.status==="已发布"?"ps2-state-published":"ps2-state-draft"}>{current.status}</span></div><p>{current.desc}</p><small>{current.version} · 一份阶段级完整 Prompt</small></div>
    <button className="ps2-primary" onClick={openEditor}>编辑 Prompt <ChevronRight size={14}/></button>
   </div>}
   <div className="ps2-stage-foot"><span>本阶段 Prompt 不代表固定执行步骤，也不意味着一次执行只发生一次模型调用。</span>{stage.id!=="delivery"&&<span>当前 Mock：{count} 个阶段配置</span>}</div>
  </section>
  {editorOpen&&<div className="ps2-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setEditorOpen(false);}}>
   <section className="ps2-modal" role="dialog" aria-modal="true" aria-label="编辑阶段 Prompt">
    <div className="ps2-modal-header"><div><span>STAGE PROMPT · {stage.name}</span><b>编辑阶段 Prompt</b></div><button onClick={()=>setEditorOpen(false)} aria-label="关闭"><X size={18}/></button></div>
    <div className="ps2-editor-title"><div className="ps2-title-fields"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Prompt 名称" aria-label="Prompt 名称"/><input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="说明本阶段要完成的业务目标" aria-label="Prompt 说明"/></div><span className="ps2-draft-label">{saved?"已保存":"编辑中"}</span></div>
    <div className="ps2-toolbar"><div className="ps2-modes"><button className={mode==="assistant"?"active":""} onClick={()=>setMode("assistant")}><Sparkles size={14}/>AI 专业助手</button><button className={mode==="manual"?"active":""} onClick={()=>setMode("manual")}><UserRound size={14}/>自主编辑</button></div><div className="ps2-view-tabs"><button className={view==="edit"?"active":""} onClick={()=>setView("edit")}><FileText size={13}/>Prompt 编辑</button><button className={view==="test"?"active":""} onClick={()=>setView("test")}><ClipboardCheck size={13}/>测试与预览</button></div></div>
    {mode==="assistant"&&<div className="ps2-assistant"><div className="ps2-assistant-title"><span><Bot size={16}/></span><div><b>阶段 Prompt 专业助手</b><small>围绕「{stage.name}」阶段最终目标提供建议</small></div><em>Mock 助手</em></div><div className="ps2-chat">{chat.map((m,i)=><p key={i}>{m}</p>)}</div><div className="ps2-chat-input"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")ask();}} placeholder="例如：帮我检查阶段目标和最终交付是否清楚"/><button onClick={ask}><Send size={13}/>发送</button></div></div>}
    {view==="edit"?<div className="ps2-editor-body">
     <aside className={`ps2-guidance ${guidanceOpen?"":"collapsed"}`}>
      <button className="ps2-guidance-toggle" onClick={()=>setGuidanceOpen(!guidanceOpen)}><span><Sparkles size={15}/>专业编写指导</span><ChevronDown size={14}/></button>
      {guidanceOpen&&<div className="ps2-guidance-content"><p className="ps2-guidance-intro">这是阶段级 Prompt 的编写建议，不是必填表单，也不要求按建议拆分执行步骤。</p>{c.guidance.map((g,i)=><div className="ps2-guidance-card" key={i}><small>0{i+1}</small><p>{g}</p></div>)}<div className="ps2-guidance-tip"><ShieldCheck size={13}/>系统定义业务契约，用户决定最终 Prompt 内容。</div></div>}
     </aside>
     <main className="ps2-main-editor">
      <div className="ps2-section-title"><div><b>Prompt 正文</b><small>一份完整文本，自由组织标题、段落和列表，不要求填写固定栏目。</small></div><span>阶段级指令</span></div>
      <textarea className="ps2-body-editor" value={body} onChange={e=>{setBody(e.target.value);setSaved(false);}} placeholder="围绕本阶段的业务目标编写完整 Prompt。可以自由组织专业定位、目标、要求和最终交付。"/>
      <div className="ps2-editor-hint"><Sparkles size={13}/>可以让 AI 助手检查目标清晰度、逻辑冲突、业务边界和交付质量。</div>
      <div className="ps2-contracts">
       <details open={showInput} onToggle={e=>setShowInput((e.currentTarget as HTMLDetailsElement).open)}><summary><LockKeyhole size={13}/>输入材料 · {c.inputs.length} 项 · 系统只读</summary><div className="ps2-contract-list">{c.inputs.map(x=><div key={x.name}><b>{x.name}</b><small>{x.type} · {x.required?"必需":"可选"}</small><span>{x.source}</span></div>)}</div></details>
       <details open={showOutput} onToggle={e=>setShowOutput((e.currentTarget as HTMLDetailsElement).open)}><summary><LockKeyhole size={13}/>输出契约 · {c.outputs.length} 项 · 系统只读</summary><div className="ps2-contract-list">{c.outputs.map(x=><div key={x.name}><b>{x.name}</b><small>{x.type} · {x.required?"必需":"可选"}</small><span>{x.source}</span></div>)}</div></details>
      </div>
      <div className="ps2-preview"><details><summary><FileText size={13}/>完整 Prompt 预览 <span>当前正文原样呈现</span></summary><pre>{body||"尚未编写 Prompt。"}</pre></details></div>
     </main>
    </div>:<div className="ps2-test-view"><div><b>阶段 Prompt 测试与预览</b><p>检查正文是否存在、阶段输入输出契约是否明确。当前仅为本地 Mock，不代表真实模型生成质量。</p></div><div className="ps2-test-summary"><span>输入材料 <b>{c.inputs.length} 项</b></span><span>输出结果 <b>{c.outputs.length} 项</b></span><span>Prompt 字数 <b>{body.length}</b></span></div><button className="ps2-primary" onClick={()=>setTested(true)}>运行 Mock 检查</button>{tested?<div className="ps2-test-result"><Check size={16}/><b>模拟检查完成</b><p>已检查 Prompt 正文和阶段契约展示；没有调用真实模型。</p></div>:<div className="ps2-test-empty">尚未运行检查。</div>}</div>}
    <div className="ps2-modal-footer"><span>{saved?"草稿已保存（当前会话 Mock）":"修改仅保留在当前原型会话中"} · 输入输出契约由系统定义</span><div><button className="ps2-secondary" onClick={()=>save(false)}><Save size={14}/>保存草稿</button><button className="ps2-primary" onClick={()=>save(true)}>发布版本</button></div></div>
   </section>
  </div>}
  <div className="ps2-footer"><AlertCircle size={13}/>阶段 Prompt、专业指导和契约均为 UI 评审用 Mock 数据；不连接正式后端、数据库或真实模型服务。</div>
 </div>;
}
