import { useMemo, useState } from "react";
import { AlertCircle, Bot, Check, ChevronDown, ChevronRight, ClipboardCheck, FileText, LockKeyhole, Plus, Save, Send, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import { stages } from "./PromptStudio";
import "./PromptStudioV2.css";

type PromptTask = (typeof stages)[number]["tasks"][number];
type Draft = { id: string; name: string; desc: string; body: string; status: "草稿" | "已发布"; inputs: PromptTask["inputs"]; outputs: PromptTask["outputs"]; sourceTask?: PromptTask };
const stageLabel = (s: string) => stages.find(x => x.id === s)?.name ?? s;
const initialBody = (t: PromptTask) => [
  `# 专业角色\n${t.role}`,
  `# 任务目标\n${t.goal}`,
  `# 执行方式\n${t.task}`,
  `# 执行要求\n${t.rules.map((r,i)=>`${i+1}. ${r}`).join("\n")}`,
  "# 业务结果\n请形成满足本任务业务要求的完整结果，并严格遵循系统规定的输出契约。"
].join("\n\n");

export default function PromptStudio() {
  const [stageId,setStageId]=useState("source");
  const stage=stages.find(x=>x.id===stageId)!;
  const [custom,setCustom]=useState<Record<string,Draft[]>>({});
  const [drafts,setDrafts]=useState<Record<string,Draft>>({});
  const [selected,setSelected]=useState<PromptTask|null>(null);
  const [isNew,setIsNew]=useState(false);
  const [name,setName]=useState("");
  const [desc,setDesc]=useState("");
  const [body,setBody]=useState("");
  const [mode,setMode]=useState<"manual"|"assistant">("manual");
  const [guidanceOpen,setGuidanceOpen]=useState(true);
  const [showInput,setShowInput]=useState(false);
  const [showOutput,setShowOutput]=useState(false);
  const [view,setView]=useState<"edit"|"test">("edit");
  const [chatInput,setChatInput]=useState("");
  const [chat,setChat]=useState<string[]>(["我会根据当前业务任务提供专业编写建议。你可以让我检查角色视角、执行逻辑、约束和业务结果。"]);
  const [notice,setNotice]=useState("独立原型 · Mock 数据 · 未连接真实服务");
  const [saved,setSaved]=useState(false);
  const [tested,setTested]=useState(false);

  const customList=custom[stageId]??[];
  const allItems=[...stage.tasks,...customList.map(x=>({id:x.id,name:x.name,desc:x.desc,role:"",goal:"",task:"",rules:[],inputs:x.inputs,outputs:x.outputs}))] as PromptTask[];
  const counts=useMemo(()=>Object.fromEntries(stages.map(s=>[s.id,s.tasks.length+(custom[s.id]?.length??0)])),[custom]);
  const currentDraft=selected?drafts[selected.id]:undefined;
  const guidance=selected ? [
    {title:"专业角色与视角",body:selected.role||"结合当前任务选择合适的专业身份与判断视角，不必为了角色扮演添加空泛头衔。"},
    {title:"分析重点与执行方式",body:selected.task||"明确需要分析的材料、判断过程和完成步骤。"},
    {title:"执行边界与风险",body:selected.rules.join(" ")||"明确事实依据、处理边界及信息不足时的处理方式。"},
    {title:"业务结果与质量",body:selected.desc+"；最终结果应能被后续业务环节理解和使用。"}
  ] : [];
  const openExisting=(task:PromptTask)=>{
    const d=drafts[task.id];
    setSelected(task);setIsNew(false);setName(d?.name??task.name);setDesc(d?.desc??task.desc);setBody(d?.body??initialBody(task));
    setMode("manual");setView("edit");setGuidanceOpen(true);setShowInput(false);setShowOutput(false);setTested(false);setSaved(false);setChat(["我已读取当前任务的专业指导。你可以让我检查或完善这份 Prompt。"]);
  };
  const openNew=()=>{
    setSelected(null);setIsNew(true);setName("");setDesc("");setBody("");setMode("manual");setView("edit");
    setGuidanceOpen(true);setShowInput(false);setShowOutput(false);setTested(false);setSaved(false);
    setNotice(`新建提示词 · 自动归属「${stage.name}」阶段`);
  };
  const save=()=>{
    if(!name.trim()){setNotice("请先填写提示词名称。");return;}
    const id=selected?.id??`custom-${stageId}-${Date.now()}`;
    const draft:Draft={id,name:name.trim(),desc:desc.trim(),body,status:"草稿",inputs:selected?.inputs??[],outputs:selected?.outputs??[],sourceTask:selected??undefined};
    setDrafts(p=>({...p,[id]:draft}));
    if(isNew)setCustom(p=>({...p,[stageId]:[...(p[stageId]??[]),draft]}));
    else if(selected?.id.startsWith("custom-"))setCustom(p=>({...p,[stageId]:(p[stageId]??[]).map(x=>x.id===id?draft:x)}));
    setSaved(true);setNotice("草稿已保存到当前原型会话（Mock）。");setIsNew(false);setSelected({...({id,name:draft.name,desc:draft.desc,role:"",goal:"",task:"",rules:[],inputs:draft.inputs,outputs:draft.outputs} as PromptTask)});
  };
  const publish=()=>{if(!name.trim()){setNotice("请先填写提示词名称。");return;}const id=selected?.id??`custom-${stageId}-${Date.now()}`;const published:Draft={id,name:name.trim(),desc:desc.trim(),body,status:"已发布",inputs:selected?.inputs??[],outputs:selected?.outputs??[],sourceTask:selected??undefined};setDrafts(p=>({...p,[id]:published}));if(isNew)setCustom(p=>({...p,[stageId]:[...(p[stageId]??[]),published]}));else if(selected?.id.startsWith("custom-"))setCustom(p=>({...p,[stageId]:(p[stageId]??[]).map(x=>x.id===id?published:x)}));setSaved(true);setIsNew(false);setSelected({id,name:published.name,desc:published.desc,role:"",goal:"",task:"",rules:[],inputs:published.inputs,outputs:published.outputs} as PromptTask);setNotice("模拟发布完成；列表状态已更新为已发布。未连接真实模型或后端。");};
  const ask=()=>{if(!chatInput.trim())return;setChat(p=>[...p,`你的问题：${chatInput.trim()}`,"建议把这项要求融入完整 Prompt 的相关段落中，而不是新增一个必须填写的表单字段。请结合业务结果和输出契约检查是否需要补充。"]);setChatInput("");setNotice("AI 专业建议为预设 Mock 内容。");};
  const switchStage=(id:string)=>{setStageId(id);setSelected(null);setIsNew(false);setNotice(`已切换到「${stageLabel(id)}」阶段。`);};
  const close=()=>{setSelected(null);setIsNew(false);};
  const count=counts[stageId] as number;

  return <div className="ps2-root">
    <header className="ps2-header">
      <div><div className="ps2-eyebrow">PROMPT STUDIO</div><h2>Prompt 工作区</h2><p>围绕业务任务设计可执行、可验证的 AI 提示词。</p></div>
      <div className="ps2-head-actions"><span className="ps2-mock"><i/>独立原型 · Mock 数据</span><button className="ps2-primary" onClick={openNew}><Plus size={15}/>新建提示词</button></div>
    </header>
    <div className="ps2-notice"><Check size={13}/>{notice}</div>
    <div className="ps2-principle"><ShieldCheck size={17}/><span><b>业务契约优先</b> 输入材料和输出结构由业务系统定义；Prompt 聚焦专业视角、任务执行和业务结果。</span></div>
    <nav className="ps2-stage-tabs" aria-label="业务阶段">
      {stages.map(s=><button key={s.id} className={stageId===s.id?"active":""} onClick={()=>switchStage(s.id)}>{s.name}<small>{counts[s.id] as number}</small></button>)}
      <span className="ps2-stage-muted">审核交付 <small>暂不配置 AI 审核</small></span>
    </nav>
    <section className="ps2-list-panel">
      <div className="ps2-list-heading"><div><span className="ps2-kicker">PROMPTS / {stage.name.toUpperCase()}</span><h3>{stage.name} · 提示词列表</h3><p>{stage.note}。选择提示词进行编辑，或创建当前阶段的新提示词。</p></div><span className="ps2-count">{count} 个提示词</span></div>
      <div className="ps2-list">{allItems.map((item,i)=><button className="ps2-item" key={item.id} onClick={()=>openExisting(item)}>
        <span className="ps2-number">{String(i+1).padStart(2,"0")}</span><span className="ps2-item-main"><b>{item.name}</b><small>{item.desc}</small></span>
        <span className="ps2-state">{drafts[item.id]?.status??(item.id.startsWith("custom-")?"草稿":"示例")}</span><span className="ps2-edit">编辑 <ChevronRight size={14}/></span>
      </button>)}</div>
      <div className="ps2-list-foot">业务阶段只负责分类；列表中的每一项都是独立提示词。新建时自动归属当前阶段。</div>
    </section>
    {isNew&&<div className="ps2-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>
      <section className="ps2-modal" role="dialog" aria-modal="true" aria-label="新建提示词">
        <div className="ps2-modal-header"><div><span>NEW PROMPT · {stage.name}</span><b>新建提示词</b></div><button onClick={close} aria-label="关闭"><X size={18}/></button></div>
        <EditorContents stage={stage} selected={null} name={name} setName={setName} desc={desc} setDesc={setDesc} body={body} setBody={setBody} mode={mode} setMode={setMode} guidanceOpen={guidanceOpen} setGuidanceOpen={setGuidanceOpen} guidance={[]} showInput={showInput} setShowInput={setShowInput} showOutput={showOutput} setShowOutput={setShowOutput} view={view} setView={setView} chat={chat} chatInput={chatInput} setChatInput={setChatInput} ask={ask} tested={tested} setTested={setTested} save={save} publish={publish} saved={saved}/>
      </section>
    </div>}
    {selected&&<div className="ps2-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>
      <section className="ps2-modal" role="dialog" aria-modal="true" aria-label="编辑提示词">
        <div className="ps2-modal-header"><div><span>EDIT PROMPT · {stage.name}</span><b>编辑提示词</b></div><button onClick={close} aria-label="关闭"><X size={18}/></button></div>
        <EditorContents stage={stage} selected={selected} name={name} setName={setName} desc={desc} setDesc={setDesc} body={body} setBody={setBody} mode={mode} setMode={setMode} guidanceOpen={guidanceOpen} setGuidanceOpen={setGuidanceOpen} guidance={guidance} showInput={showInput} setShowInput={setShowInput} showOutput={showOutput} setShowOutput={setShowOutput} view={view} setView={setView} chat={chat} chatInput={chatInput} setChatInput={setChatInput} ask={ask} tested={tested} setTested={setTested} save={save} publish={publish} saved={saved}/>
      </section>
    </div>}
    <div className="ps2-footer"><AlertCircle size={13}/>任务、专业指导和契约均为 UI 评审用 Mock 数据；不连接正式后端、数据库或模型服务。</div>
  </div>;
}

function EditorContents(p:any){
 const {stage,selected,name,setName,desc,setDesc,body,setBody,mode,setMode,guidanceOpen,setGuidanceOpen,guidance,showInput,setShowInput,showOutput,setShowOutput,view,setView,chat,chatInput,setChatInput,ask,tested,setTested,save,publish,saved}=p;
 const inputs=selected?.inputs??[];const outputs=selected?.outputs??[];
 return <>
  <div className="ps2-editor-title"><div className="ps2-title-fields"><input value={name} onChange={e=>setName(e.target.value)} placeholder="输入提示词名称" aria-label="提示词名称"/><input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="简要说明这项提示词要完成的业务结果" aria-label="提示词说明"/></div><span className="ps2-draft-label">草稿 · 未发布</span></div>
  <div className="ps2-toolbar"><div className="ps2-modes"><button className={mode==="assistant"?"active":""} onClick={()=>setMode("assistant")}><Sparkles size={14}/>AI 助手创建</button><button className={mode==="manual"?"active":""} onClick={()=>setMode("manual")}><UserRound size={14}/>自主创建</button></div><div className="ps2-view-tabs"><button className={view==="edit"?"active":""} onClick={()=>setView("edit")}><FileText size={13}/>Prompt 编辑</button><button className={view==="test"?"active":""} onClick={()=>setView("test")}><ClipboardCheck size={13}/>测试与预览</button></div></div>
  {mode==="assistant"&&<div className="ps2-assistant"><div className="ps2-assistant-title"><span><Bot size={16}/></span><div><b>Prompt 专业助手</b><small>结合「{stage.name}」业务任务提供编写建议</small></div><em>Mock 助手</em></div><div className="ps2-chat">{chat.map((m:string,i:number)=><p key={i}>{m}</p>)}</div><div className="ps2-chat-input"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")ask();}} placeholder="例如：帮我检查角色定位和执行边界"/><button onClick={ask}><Send size={13}/>发送</button></div></div>}
  {view==="edit"?<div className="ps2-editor-body">
    <aside className={`ps2-guidance ${guidanceOpen?"":"collapsed"}`}>
      <button className="ps2-guidance-toggle" onClick={()=>setGuidanceOpen(!guidanceOpen)}><span><Sparkles size={15}/>专业编写指导</span><ChevronDown size={14}/></button>
      {guidanceOpen&&<div className="ps2-guidance-content">
        <p className="ps2-guidance-intro">根据当前业务任务整理的编写建议，不是必填表单。可采纳、修改、追问或忽略。</p>
        {guidance.length?guidance.map((g:any,i:number)=><div className="ps2-guidance-card" key={g.title}><small>0{i+1}</small><b>{g.title}</b><p>{g.body}</p></div>):<div className="ps2-guidance-empty"><Sparkles size={18}/><b>为新任务建立专业指导</b><p>先描述这项提示词的业务目标。AI 助手可帮助梳理专业角色、执行方法、约束和预期结果。</p></div>}
        <div className="ps2-guidance-tip"><ShieldCheck size={13}/>系统定义业务契约，专业指导辅助编写 Prompt。</div>
      </div>}
    </aside>
    <main className="ps2-main-editor">
      <div className="ps2-section-title"><div><b>Prompt 正文</b><small>一份完整文本，自由组织标题、段落和列表，不必逐项填写。</small></div><span>主要编辑区</span></div>
      <textarea className="ps2-body-editor" value={body} onChange={e=>setBody(e.target.value)} placeholder="请围绕当前业务任务编写完整 Prompt。可说明专业角色、任务目标、分析与执行方式、执行边界，以及最终业务结果。无需按固定栏目逐项填写。"/>
      <div className="ps2-editor-hint"><Sparkles size={13}/>可以让 AI 助手检查内容完整性、逻辑冲突和业务结果可用性。</div>
      <div className="ps2-contracts">
        <details open={showInput} onToggle={e=>setShowInput((e.currentTarget as HTMLDetailsElement).open)}><summary><LockKeyhole size={13}/>输入材料 · {inputs.length} 项 · 系统只读</summary><div className="ps2-contract-list">{inputs.length?inputs.map((x:any)=><div key={x.name}><b>{x.name}</b><small>{x.type} · {x.required?"必需":"可选"}</small><span>{x.source}</span></div>):<p>新建提示词尚未配置业务输入契约；此处仅展示，不允许在 Prompt 正文中自行定义系统输入。</p>}</div></details>
        <details open={showOutput} onToggle={e=>setShowOutput((e.currentTarget as HTMLDetailsElement).open)}><summary><LockKeyhole size={13}/>输出契约 · {outputs.length} 项 · 系统只读</summary><div className="ps2-contract-list">{outputs.length?outputs.map((x:any)=><div key={x.name}><b>{x.name}</b><small>{x.type} · {x.required?"必需":"可选"}</small><span>{x.source}</span></div>):<p>新建提示词尚未配置业务输出契约；实际发布前须由业务系统提供契约定义。</p>}</div></details>
      </div>
      <div className="ps2-preview"><details><summary><FileText size={13}/>完整 Prompt 预览 <span>由正文原样呈现</span></summary><pre>{body||"尚未编写 Prompt。"}</pre></details></div>
    </main>
  </div>:<div className="ps2-test-view"><div><b>测试与预览</b><p>使用当前任务的 Mock 输入材料，检查提示词是否符合业务输出契约。</p></div><div className="ps2-test-summary"><span>输入材料 <b>{inputs.length} 项</b></span><span>输出字段 <b>{outputs.length} 项</b></span><span>Prompt 字数 <b>{body.length}</b></span></div><button className="ps2-primary" onClick={()=>setTested(true)}>运行 Mock 测试</button>{tested?<div className="ps2-test-result"><Check size={16}/><b>模拟检查完成</b><p>已检查 Prompt 正文存在性和契约字段展示。此结果不代表真实模型生成质量。</p></div>:<div className="ps2-test-empty">尚未运行测试。当前不会调用真实模型。</div>}</div>}
  <div className="ps2-modal-footer"><span>{saved?"草稿已保存（本地 Mock）":"修改仅保留在当前原型会话中"} · 输入输出契约由系统定义</span><div><button className="ps2-secondary" onClick={save}><Save size={14}/>保存草稿</button><button className="ps2-primary" onClick={publish}>发布版本</button></div></div>
 </>;
}
