import { useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Bot, Check, ChevronDown, CircleAlert, Cloud, Copy, Eye, KeyRound, Layers3, Plus, RefreshCw, Search, ShieldCheck, SlidersHorizontal, Sparkles, TestTube2, Trash2, X } from "lucide-react";
import "./ModelWorkspace.css";

type Tab = "profiles" | "catalog" | "providers" | "tests";
type Provider = { id:string; name:string; kind:string; protocol:string; auth:string; status:string; models:number; baseUrl:string };
type Model = { id:string; name:string; provider:string; modelId:string; inputs:string[]; outputs:string[]; verified:boolean; params:string[] };
type Profile = { id:string; name:string; provider:string; model:string; version:string; status:string; refs:number; temperature:string; maxTokens:string; };
const seedProviders:Provider[]=[
 {id:"p-volc",name:"火山引擎（Ark）",kind:"预置供应商",protocol:"Ark / OpenAI 兼容",auth:"Bearer Token",status:"连接正常",models:3,baseUrl:"https://ark.cn-beijing.volces.com/api/v3"},
 {id:"p-ali",name:"阿里云百炼（DashScope）",kind:"预置供应商",protocol:"DashScope",auth:"API Key",status:"连接正常",models:4,baseUrl:"https://dashscope.aliyuncs.com/compatible-mode/v1"},
 {id:"p-custom",name:"工作室自定义接口",kind:"自定义供应商",protocol:"OpenAI Compatible",auth:"自定义 Header",status:"待测试",models:1,baseUrl:"https://api.example.com/v1"}
];
const seedModels:Model[]=[
 {id:"m-doubao",name:"Doubao-Seed-1.6",provider:"火山引擎（Ark）",modelId:"doubao-seed-1-6-251015",inputs:["文本","图片"],outputs:["文本生成"],verified:true,params:["temperature","max_tokens","thinking"]},
 {id:"m-qwen",name:"Qwen-Max",provider:"阿里云百炼（DashScope）",modelId:"qwen-max",inputs:["文本"],outputs:["文本生成"],verified:true,params:["temperature","max_tokens","structured_output"]},
 {id:"m-image",name:"通义万相",provider:"阿里云百炼（DashScope）",modelId:"wanx-v1",inputs:["文本","图片"],outputs:["图片生成"],verified:false,params:["尺寸","比例","数量","参考图"]},
 {id:"m-video",name:"视频生成模型（示例）",provider:"工作室自定义接口",modelId:"video-model-v1",inputs:["文本","图片"],outputs:["视频生成"],verified:false,params:["时长","分辨率","比例","参考素材"]}
];
const seedProfiles:Profile[]=[
 {id:"pr1",name:"主文本生成配置",provider:"火山引擎（Ark）",model:"Doubao-Seed-1.6",version:"V3",status:"已发布",refs:3,temperature:"0.7",maxTokens:"8192"},
 {id:"pr2",name:"备用文本配置",provider:"阿里云百炼（DashScope）",model:"Qwen-Max",version:"V1",status:"已发布",refs:1,temperature:"0.5",maxTokens:"4096"},
 {id:"pr3",name:"图片生成实验配置",provider:"阿里云百炼（DashScope）",model:"通义万相",version:"草稿",status:"草稿",refs:0,temperature:"",maxTokens:""}
];
const capabilities=["全部","文本","图片","视频","音频"];
function Field({label,children,hint}:{label:string;children:React.ReactNode;hint?:string}){return <label className="mw-field"><span>{label}</span>{children}{hint&&<small>{hint}</small>}</label>}

function ProfileSetupFlow({providers,models,profiles,setProviders,setModels,setProfiles,runTest,notify}:{providers:Provider[];models:Model[];profiles:Profile[];setProviders:React.Dispatch<React.SetStateAction<Provider[]>>;setModels:React.Dispatch<React.SetStateAction<Model[]>>;setProfiles:React.Dispatch<React.SetStateAction<Profile[]>>;runTest:(target:string,kind:string)=>void;notify:(s:string)=>void}){
 const [creating,setCreating]=useState(false),[profileName,setProfileName]=useState(""),[providerId,setProviderId]=useState(providers[0]?.id||""),[modelId,setModelId]=useState("");
 const [temperature,setTemperature]=useState("0.7"),[maxTokens,setMaxTokens]=useState("8192"),[topP,setTopP]=useState("1"),[advanced,setAdvanced]=useState(false);
 const [showProvider,setShowProvider]=useState(false),[showModel,setShowModel]=useState(false),[newProviderName,setNewProviderName]=useState(""),[newBaseUrl,setNewBaseUrl]=useState(""),[newProtocol,setNewProtocol]=useState("OpenAI Compatible"),[newAuth,setNewAuth]=useState("Bearer Token"),[newModelName,setNewModelName]=useState(""),[newModelId,setNewModelId]=useState("");
 const [testDone,setTestDone]=useState(false),[testPassed,setTestPassed]=useState(false),[editingProfileId,setEditingProfileId]=useState<string|null>(null),[publishVersion,setPublishVersion]=useState("V1");
 const selectedProvider=providers.find(p=>p.id===providerId),availableModels=models.filter(m=>m.provider===selectedProvider?.name),selectedModel=availableModels.find(m=>m.id===modelId)||availableModels[0],supportsTemperature=selectedModel?.params.includes("temperature")??false,supportsMaxTokens=selectedModel?.params.includes("max_tokens")??false,supportsTopP=selectedModel?.params.includes("top_p")??false;
 const reset=()=>{setProfileName("");setProviderId(providers[0]?.id||"");setModelId("");setTemperature("0.7");setMaxTokens("8192");setTopP("1");setTestDone(false);setTestPassed(false);setEditingProfileId(null);setPublishVersion("V1");setShowProvider(false);setShowModel(false);setCreating(true);};
 const addProvider=()=>{if(!newProviderName.trim()||!newBaseUrl.trim())return;const p:Provider={id:"p-"+Date.now(),name:newProviderName.trim(),kind:"自定义供应商",protocol:newProtocol,auth:newAuth,status:"待测试",models:0,baseUrl:newBaseUrl.trim()};setProviders(old=>[...old,p]);setProviderId(p.id);setModelId("");setNewProviderName("");setNewBaseUrl("");setShowProvider(false);notify("供应商已添加。");};
 const addModel=()=>{if(!newModelName.trim()||!newModelId.trim()||!selectedProvider)return;const m:Model={id:"m-"+Date.now(),name:newModelName.trim(),provider:selectedProvider.name,modelId:newModelId.trim(),inputs:["文本"],outputs:["文本生成"],verified:false,params:[]};setModels(old=>[...old,m]);setModelId(m.id);setNewModelName("");setNewModelId("");setShowModel(false);notify("模型已登记并选中。");};
 const editProfile=(p:Profile)=>{const provider=providers.find(x=>x.name===p.provider),model=models.find(x=>x.name===p.model&&x.provider===p.provider);setProviderId(provider?.id||"");setModelId(model?.id||"");setProfileName(p.name+(p.status==="已发布"?"（新版本）":""));setEditingProfileId(p.status==="草稿"?p.id:null);setPublishVersion(p.status==="已发布"&&p.version.startsWith("V")&&Number.isFinite(Number(p.version.slice(1)))?"V"+(Number(p.version.slice(1))+1):"V1");setTemperature(p.temperature||"0.7");setMaxTokens(p.maxTokens||"8192");setTestDone(false);setTestPassed(false);setCreating(true);notify(p.status==="已发布"?"已载入配置，保存后将形成新版本。":"已载入草稿。");};
 const save=(published:boolean)=>{if(!profileName.trim()||!selectedProvider||!selectedModel)return;const saved:Profile={id:editingProfileId||"pr-"+Date.now(),name:profileName.trim(),provider:selectedProvider.name,model:selectedModel.name,version:published?publishVersion:"草稿",status:published?"已发布":"草稿",refs:editingProfileId?(profiles.find(p=>p.id===editingProfileId)?.refs||0):0,temperature:supportsTemperature?temperature:"",maxTokens:supportsMaxTokens?maxTokens:""};if(editingProfileId)setProfiles(old=>old.map(p=>p.id===editingProfileId?saved:p));else setProfiles(old=>[saved,...old]);notify(published?"配置已发布（原型模拟），可在业务执行时选择。":"草稿已保存（原型模拟）。");if(published){setCreating(false);setEditingProfileId(null);}};
 return <div className="mw-flow">
  <div className="mw-config-home">
   <div><div className="mw-flow-kicker">MODEL CONFIGURATIONS</div><h3>我的模型配置</h3><p>管理可在项目任务中直接选用的模型配置。</p></div>
   {!creating&&<button className="mw-primary mw-create-entry" onClick={reset}><Plus size={15}/>添加模型配置</button>}
  </div>
  {creating&&<section className="mw-compose">
   <div className="mw-compose-head"><div><h4>{editingProfileId?"编辑模型配置":"新建模型配置"}</h4><p>选择模型后，会自动显示该模型可调整的参数。</p></div><button className="mw-compose-close" onClick={()=>setCreating(false)}><X size={17}/></button></div>
   <div className="mw-compose-grid">
    <div className="mw-compose-main">
     <Field label="配置名称"><input value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="例如：主文本生成配置"/></Field>
     <div className="mw-select-row"><Field label="供应商"><select value={providerId} onChange={e=>{setProviderId(e.target.value);setModelId("");setTestDone(false);}}>{providers.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Field><button className="mw-text-action" onClick={()=>setShowProvider(v=>!v)}><Plus size={13}/>添加供应商</button></div>
     {selectedProvider&&<div className="mw-selection-meta"><span>{selectedProvider.protocol}</span><span>{selectedProvider.status}</span></div>}
     <div className="mw-select-row"><Field label="模型"><select value={selectedModel?.id||""} onChange={e=>{setModelId(e.target.value);setTestDone(false);}}>{availableModels.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></Field><button className="mw-text-action" onClick={()=>setShowModel(v=>!v)}><Plus size={13}/>登记模型</button></div>
     {selectedModel&&<div className="mw-selection-meta"><span>{selectedModel.name}</span><span>{selectedModel.verified?"已验证":"尚未验证"}</span></div>}
     {showProvider&&<div className="mw-inline-panel"><b>添加供应商</b><div className="mw-inline-grid"><Field label="供应商名称"><input value={newProviderName} onChange={e=>setNewProviderName(e.target.value)} placeholder="供应商名称"/></Field><Field label="API 地址"><input value={newBaseUrl} onChange={e=>setNewBaseUrl(e.target.value)} placeholder="https://api.example.com/v1"/></Field><Field label="认证方式"><select value={newAuth} onChange={e=>setNewAuth(e.target.value)}><option>Bearer Token</option><option>API Key Header</option><option>无需认证</option></select></Field><Field label="接口协议"><select value={newProtocol} onChange={e=>setNewProtocol(e.target.value)}><option>OpenAI Compatible</option><option>DashScope</option><option>Ark</option></select></Field></div><button className="mw-primary" disabled={!newProviderName.trim()||!newBaseUrl.trim()} onClick={addProvider}>保存供应商</button></div>}
     {showModel&&<div className="mw-inline-panel"><b>登记模型</b><div className="mw-inline-grid"><Field label="模型名称"><input value={newModelName} onChange={e=>setNewModelName(e.target.value)} placeholder="模型名称"/></Field><Field label="Model ID"><input value={newModelId} onChange={e=>setNewModelId(e.target.value)} placeholder="供应商提供的模型 ID"/></Field></div><button className="mw-primary" disabled={!newModelName.trim()||!newModelId.trim()||!selectedProvider} onClick={addModel}>保存并选择</button></div>}
    </div>
    <div className="mw-compose-side">
     <div className="mw-params-head"><b>调用参数</b><span>{selectedModel?.name||"选择模型后显示"}</span></div>
     {supportsTemperature&&<Field label="Temperature"><input type="number" min="0" max="2" step="0.1" value={temperature} onChange={e=>setTemperature(e.target.value)}/></Field>}
     {supportsMaxTokens&&<Field label="最大输出 Token"><input type="number" min="1" value={maxTokens} onChange={e=>setMaxTokens(e.target.value)}/></Field>}
     {supportsTopP&&<><button className="mw-advanced-toggle" onClick={()=>setAdvanced(v=>!v)}>{advanced?"收起更多参数":"更多参数"}<ChevronDown size={14}/></button>{advanced&&<Field label="Top P"><input type="number" min="0" max="1" step="0.05" value={topP} onChange={e=>setTopP(e.target.value)}/></Field>}</>}
     {!supportsTemperature&&!supportsMaxTokens&&!supportsTopP&&<p className="mw-param-empty">{selectedModel?"该模型没有可在此调整的通用参数。":"选择模型后显示可用参数。"}</p>}
    </div>
   </div>
   <div className="mw-publish-area">
    <div className="mw-publish-test"><div><b>测试配置</b><p>{testDone?(testPassed?"模拟调用成功，可以发布。":"模拟调用未通过，请检查配置。"):"发布前先确认配置可以正常调用。"}</p></div><button onClick={()=>{if(!selectedModel)return;const ok=selectedModel.name!=="通义万相";runTest(profileName||selectedModel.name,"模型调用测试");setTestDone(true);setTestPassed(ok);}} disabled={!selectedModel}><TestTube2 size={14}/>测试</button></div>
    <div className="mw-publish-actions"><button onClick={()=>save(false)} disabled={!profileName.trim()||!selectedModel}>保存草稿</button><button className="mw-primary" onClick={()=>save(true)} disabled={!profileName.trim()||!selectedModel||!testDone||!testPassed}>发布配置</button></div>
   </div>
   <p className="mw-prototype-note">原型演示：保存、测试和发布仅更新本地模拟数据，不会连接真实供应商。</p>
  </section>}
  <section className="mw-saved-profiles">
   <div className="mw-saved-head"><div><h4>已保存的配置</h4><p>发布后的配置可在业务任务中选择；再次调整会形成新版本。</p></div><span>{profiles.length} 套</span></div>
   {profiles.length===0?<div className="mw-config-empty"><Bot size={24}/><b>还没有模型配置</b><span>添加一套配置，即可在项目任务中选择使用。</span><button className="mw-primary" onClick={reset}>添加模型配置</button></div>:profiles.map(p=><article key={p.id}><div className="mw-saved-icon"><Bot size={16}/></div><div className="mw-saved-main"><b>{p.name}</b><small>{p.model} · {p.provider}</small><em>{p.version} · {p.status}</em></div><div className="mw-saved-meta"><span>{p.temperature?"Temperature "+p.temperature:"模型默认参数"}</span><small>{p.refs} 处引用</small></div><button onClick={()=>editProfile(p)}>{p.status==="草稿"?"继续编辑":"创建新版本"}</button></article>)}
  </section>
 </div>;
}

export default function ModelWorkspace(){
 const [tab,setTab]=useState<Tab>("profiles");
 const [providers,setProviders]=useState(seedProviders);
 const [models,setModels]=useState(seedModels);
 const [profiles,setProfiles]=useState(seedProfiles);
 const [query,setQuery]=useState("");
 const [cap,setCap]=useState("全部");
 const [drawer,setDrawer]=useState<"provider"|"model"|null>(null);
 const [detail,setDetail]=useState<string|null>(null);
 const [name,setName]=useState("");
 const [provider,setProvider]=useState(seedProviders[0].name);
 const [modelIdValue,setModelIdValue]=useState("custom-model-id");
 const [modelInputs,setModelInputs]=useState("文本");
 const [modelOutputs,setModelOutputs]=useState("文本生成");
 const [baseUrl,setBaseUrl]=useState("");
 const [protocol,setProtocol]=useState("OpenAI Compatible");
 const [auth,setAuth]=useState("Bearer Token");
 const [testMessage,setTestMessage]=useState("尚未执行测试");
 const [testState,setTestState]=useState<"idle"|"ok"|"fail">("idle");
 const [testFilter,setTestFilter]=useState("全部");
 const [records,setRecords]=useState([{id:"T-1024",target:"主文本生成配置",kind:"模型调用测试",status:"成功",time:"今天 09:42",detail:"请求与响应结构验证通过"},{id:"T-1023",target:"火山引擎（Ark）",kind:"供应商连接测试",status:"成功",time:"今天 09:30",detail:"连接与认证验证通过"},{id:"T-1022",target:"通义万相",kind:"模型调用测试",status:"失败",time:"昨天 16:18",detail:"模型能力声明尚未完成验证"}]);
 const filteredModels=useMemo(()=>models.filter(m=>(cap==="全部"||m.inputs.includes(cap)||m.outputs.includes(cap+"生成"))&&(!query||[m.name,m.provider,m.modelId].join(" ").toLowerCase().includes(query.toLowerCase()))),[models,cap,query]);
 const notify=(s:string)=>setTestMessage(s);
 const runTest=(target:string,kind:string)=>{const ok=kind==="供应商连接测试"||target!=="通义万相";const row={id:"T-"+(1025+records.length),target,kind,status:ok?"成功":"失败",time:"刚刚",detail:ok?"模拟请求完成，未访问真实服务":"模拟验证未通过，请检查协议和能力声明"};setRecords(p=>[row,...p]);setTestState(ok?"ok":"fail");notify(ok?"模拟测试通过：未发起真实网络请求。":"模拟测试未通过：未发起真实网络请求。");};
 const createProvider=()=>{if(!name.trim())return;setProviders(p=>[{id:"p-"+Date.now(),name:name.trim(),kind:"自定义供应商",protocol,auth,status:"待测试",models:0,baseUrl:baseUrl||"未配置"},...p]);setName("");setBaseUrl("");setDrawer(null);notify("已添加本地模拟供应商。");};
 const tabs:[Tab,string,string][]=[["profiles","我的模型配置","创建与版本管理"],["catalog","模型目录","模型资源与能力"],["providers","供应商管理","连接与认证"],["tests","测试记录","诊断历史"]];
 return <div className="mw-root">
  <div className="mw-head"><div><div className="mw-eyebrow">MODEL WORKSPACE</div><h2>模型配置</h2><p>创建、测试并管理可供业务执行选择的模型配置。</p></div><span className="mw-demo">独立原型 · 模拟数据</span></div>
  <div className="mw-tabs">{tabs.map(([key,label,sub])=><button key={key} className={tab===key?"active":""} onClick={()=>{setTab(key);setQuery("");setDetail(null);}}><b>{label}</b><small>{sub}</small></button>)}</div>
  {tab==="profiles"&&<ProfileSetupFlow providers={providers} models={models} profiles={profiles} setProviders={setProviders} setModels={setModels} setProfiles={setProfiles} runTest={runTest} notify={notify}/>}
  {tab==="catalog"&&<><div className="mw-toolbar"><div><h3>模型目录</h3><p>登记供应商下的模型，核实其输入、输出能力和可用参数。</p></div><div className="mw-toolbar-actions"><button onClick={()=>notify("已生成同步差异预览：新增 1、更新 0、下架 0；未自动导入。")}><RefreshCw size={14}/>同步模型</button><button className="mw-primary" onClick={()=>{setDrawer("model");setName("");setModelIdValue("");setModelInputs("文本");setModelOutputs("文本生成");}}><Plus size={14}/>手动登记</button></div></div><div className="mw-filters"><label><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索模型、Model ID 或供应商"/></label><div>{capabilities.map(x=><button key={x} className={cap===x?"active":""} onClick={()=>setCap(x)}>{x}</button>)}</div></div><div className="mw-model-grid">{filteredModels.map(m=><article className="mw-model-card" key={m.id}><div className="mw-model-top"><span className="mw-model-icon"><Bot size={18}/></span><span className={m.verified?"mw-verified":"mw-unverified"}>{m.verified?"已验证":"待验证"}</span></div><h3>{m.name}</h3><p>{m.provider}</p><code>{m.modelId}</code><div className="mw-capabilities"><div><small>输入</small>{m.inputs.map(x=><i key={x}>{x}</i>)}</div><div><small>输出</small>{m.outputs.map(x=><i key={x}>{x}</i>)}</div></div><div className="mw-card-foot"><span>{m.params.length} 项可配置参数</span><button onClick={()=>setDetail(detail===m.id?null:m.id)}>{detail===m.id?"收起":"查看详情"} <ArrowRight size={12}/></button></div>{detail===m.id&&<div className="mw-detail"><b>模型能力与参数</b><p>支持参数：{m.params.join("、")}</p><p>能力依据供应商文档、元数据及实际调用验证；声明能力不等于已验证能力。</p><button onClick={()=>runTest(m.name,"模型调用测试")}><TestTube2 size={13}/>模型调用测试</button></div>}</article>)}</div></>}
  {tab==="providers"&&<><div className="mw-toolbar"><div><h3>供应商管理</h3><p>供应商保存连接地址与认证信息；模型继承供应商认证，不重复配置凭证。</p></div><button className="mw-primary" onClick={()=>{setDrawer("provider");setName("");}}><Plus size={14}/>添加供应商</button></div><div className="mw-provider-list">{providers.map(p=><article key={p.id} className="mw-provider"><div className="mw-provider-icon"><Cloud size={19}/></div><div className="mw-grow"><h3>{p.name}</h3><p>{p.kind} · {p.protocol}</p><code>{p.baseUrl}</code></div><div className="mw-provider-meta"><span>{p.auth}</span><b className={p.status==="连接正常"?"good":""}>{p.status}</b><small>{p.models} 个模型</small></div><div className="mw-provider-actions"><button onClick={()=>runTest(p.name,"供应商连接测试")}><TestTube2 size={13}/>连接测试</button><button onClick={()=>notify("供应商详情：连接配置、关联模型和测试历史（模拟）。")}>详情</button></div></article>)}</div><div className="mw-callout"><KeyRound size={16}/><span>API Key 不明文回显；修改凭证时留空表示不更改已有凭证。Bearer Token 仅是认证方式，不代表接口协议兼容。</span></div></>}
  {tab==="tests"&&<><div className="mw-toolbar"><div><h3>测试记录</h3><p>区分供应商连接测试与具体模型调用测试。</p></div><div className="mw-toolbar-actions"><button onClick={()=>setTestFilter("全部")}>全部记录</button><button onClick={()=>setTestFilter("模型调用测试")}>模型调用</button><button onClick={()=>setTestFilter("供应商连接测试")}>供应商连接</button></div></div><div className="mw-test-list">{records.filter(r=>testFilter==="全部"||r.kind===testFilter).map(r=><article key={r.id}><span className={r.status==="成功"?"mw-test-ok":"mw-test-fail"}>{r.status==="成功"?<Check size={15}/>:<CircleAlert size={15}/>}</span><div className="mw-grow"><b>{r.target}</b><p>{r.kind} · {r.detail}</p></div><small>{r.time}</small><code>{r.id}</code></article>)}</div></>}
  <div className="mw-foot"><b>原型边界</b><span>以上数据和测试均为本地模拟；未连接真实 Provider、模型 API、数据库或任务服务。</span></div>
  {testMessage!=="尚未执行测试"&&<div className={"mw-toast "+(testState==="fail"?"fail":"")}>{testMessage}<button onClick={()=>setTestMessage("尚未执行测试")}><X size={13}/></button></div>}
  {drawer&&<div className="mw-mask" onClick={()=>setDrawer(null)}><section className="mw-drawer" onClick={e=>e.stopPropagation()}><header><div><small>MODEL WORKSPACE</small><h3>{drawer==="provider"?"添加供应商":drawer==="model"?"手动登记模型":"新建模型配置"}</h3></div><button onClick={()=>setDrawer(null)}><X size={18}/></button></header>
   {drawer==="provider"&&<><Field label="供应商类型"><select value="自定义供应商" disabled><option>自定义供应商</option></select></Field><Field label="供应商名称"><input value={name} onChange={e=>setName(e.target.value)} placeholder="例如：工作室推理服务"/></Field><Field label="API Base URL"><input value={baseUrl} onChange={e=>setBaseUrl(e.target.value)} placeholder="https://api.example.com/v1"/></Field><Field label="认证方式"><select value={auth} onChange={e=>setAuth(e.target.value)}><option>Bearer Token</option><option>API Key Header</option><option>自定义 Header</option><option>无需认证</option></select></Field><Field label="接口协议"><select value={protocol} onChange={e=>setProtocol(e.target.value)}><option>OpenAI Compatible</option><option>DashScope</option><option>Ark</option><option>自定义适配协议</option></select></Field><Field label="API Key / Token" hint="原型不保存真实密钥，请勿填写真实凭证。"><input type="password" placeholder="仅用于展示凭证输入交互"/></Field><div className="mw-callout">认证方式与接口协议是两个独立配置项；高级 Header 适配由正式系统受控实现。</div><button className="mw-primary full" onClick={createProvider}>测试并保存（模拟）</button></>}
   {drawer==="model"&&<><Field label="所属供应商"><select value={provider} onChange={e=>setProvider(e.target.value)}>{providers.map(p=><option key={p.id}>{p.name}</option>)}</select></Field><Field label="模型显示名称"><input value={name} onChange={e=>setName(e.target.value)} placeholder="例如：自定义模型"/></Field><Field label="Model ID"><input value={modelIdValue} onChange={e=>setModelIdValue(e.target.value)} placeholder="provider-model-id"/></Field><Field label="输入能力"><select value={modelInputs} onChange={e=>setModelInputs(e.target.value)}><option>文本</option><option>文本、图片</option><option>文本、图片、视频</option><option>文本、音频</option></select></Field><Field label="输出能力"><select value={modelOutputs} onChange={e=>setModelOutputs(e.target.value)}><option>文本生成</option><option>图片生成</option><option>视频生成</option><option>音频生成</option></select></Field><p className="mw-hint">能力信息用于模型筛选与任务适配；新登记模型默认待验证，参数不会自动假定。</p><button className="mw-primary full" disabled={!name.trim()||!modelIdValue.trim()} onClick={()=>{if(name.trim()&&modelIdValue.trim()){setModels(p=>[{id:"m-"+Date.now(),name:name.trim(),provider,modelId:modelIdValue.trim(),inputs:modelInputs.split("、"),outputs:[modelOutputs],verified:false,params:[]},...p]);setName("");setModelIdValue("");setDrawer(null);notify("已登记模型元数据；能力仍待实际调用验证。");}}}>登记模型</button></>}
  </section></div>}
 </div>;
}
