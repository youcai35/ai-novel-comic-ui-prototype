import { useState } from "react";
import {
  Activity, AlertTriangle, ArrowRight, Check, ChevronRight, CircleHelp, Copy,
  FileText, GitBranch, Info, Link2, Plus, Save, ShieldCheck, Sparkles, Wand2, X, Zap
} from "lucide-react";
import type {
  CapabilityActions, CapabilityItem, CapabilityKind, Condition, NoticeTone,
  PanelState, Scenario, Variable, VersionRecord
} from "./capabilityData";
import { DEP_EDGES, DEP_NODES, RUN_RECORDS, SCENARIO_LABEL, SCENARIO_ORDER, VAR_TYPES, validateVarValue } from "./capabilityData";

export interface NewItemPayload { name: string; identifier: string; description: string; scene: string; category: string; }
export interface PanelContext {
  panel: PanelState;
  items: CapabilityItem[];
  versions: Record<string, VersionRecord[]>;
  actions: CapabilityActions;
  close: () => void;
  onNavigate: (w: "business" | "capability" | "tasks") => void;
  onCreate: (kind: CapabilityKind, payload: NewItemPayload) => void;
}

const TITLES: Record<PanelState["kind"], string> = {
  versions: "版本时间线与发布", references: "引用关系与影响", test: "测试工作区",
  run: "运行详情", new: "新建能力", variable: "变量定义", status: "状态反馈说明",
  impact: "变更影响分析", detail: "维护活动详情",
};

export function CapabilityDrawer(ctx: PanelContext) {
  const { panel, close } = ctx;
  return (
    <div className="cw-mask" onClick={close}>
      <div className="cw-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={TITLES[panel.kind]}>
        <div className="cw-drawer-head">
          <div><span className="cw-eyebrow">CAPABILITY WORKSPACE</span><h2>{TITLES[panel.kind]}</h2></div>
          <button className="cw-icon-btn" onClick={close} aria-label="关闭"><X size={18} /></button>
        </div>
        <div className="cw-drawer-body">
          {panel.kind === "versions" && <VersionsPanel {...ctx} />}
          {panel.kind === "references" && <ReferencesPanel {...ctx} />}
          {panel.kind === "test" && <TestPanel {...ctx} />}
          {panel.kind === "run" && <RunPanel {...ctx} />}
          {panel.kind === "new" && <NewPanel {...ctx} />}
          {panel.kind === "variable" && <VariablePanel {...ctx} />}
          {panel.kind === "status" && <StatusPanel {...ctx} />}
          {panel.kind === "impact" && <ImpactPanel {...ctx} />}
          {panel.kind === "detail" && <DetailPanel {...ctx} />}
        </div>
        <div className="cw-drawer-foot"><span>独立原型 · 模拟数据 · 未连接真实服务</span><button className="cw-btn" onClick={close}>关闭</button></div>
      </div>
    </div>
  );
}

function findItem(ctx: PanelContext): CapabilityItem | undefined {
  return ctx.items.find((i) => i.id === ctx.panel.itemId) || ctx.items[0];
}

/* ------------------------------ 版本时间线 ------------------------------ */
function VersionsPanel(ctx: PanelContext) {
  const { panel, versions, actions, close } = ctx;
  const item = findItem(ctx); if (!item) return null;
  const list = versions[item.id] || [];
  const [activeId, setActiveId] = useState(panel.versionId || list[0]?.id || "");
  const [left, setLeft] = useState(list[0]?.id || "");
  const [right, setRight] = useState(list[1]?.id || list[0]?.id || "");
  const [note, setNote] = useState("补充变量约束与校验说明");
  const active = list.find((v) => v.id === activeId) || list[0];
  const l = list.find((v) => v.id === left); const r = list.find((v) => v.id === right);
  const diffLines = l && r ? Math.abs(l.body.split("\n").length - r.body.split("\n").length) + (l.body === r.body ? 0 : 1) : 0;
  const history = RUN_RECORDS.filter((x) => x.ability === item.identifier);
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>{item.name}</strong><small>当前发布版本 {item.version} · {item.refs} 处引用</small></div></div>
        <div className="cw-version-timeline">
          {list.map((v) => (
            <button key={v.id} className={`cw-timeline-row ${v.id === active?.id ? "active" : ""}`} onClick={() => setActiveId(v.id)}>
              <span className={`cw-version-dot ${v.immutable ? "pub" : "draft"}`} />
              <span><strong>{v.label}</strong><small>{v.time} · {v.author}</small><em>{v.note}</em></span>
              <span className="cw-tag">{v.immutable ? "不可变" : "草稿"}</span>
            </button>
          ))}
        </div>
      </div>
      {active && (
        <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>版本详情</strong><small>{active.label} · 引用 {active.refs} 处</small></div></div>
          <pre className="cw-json-preview short">{active.body}</pre>
          <div className="cw-warn-note"><ShieldCheck size={13} />正式版本不可修改或覆盖；回退需基于历史版本创建新草稿，再发布新版本。</div>
          {active.immutable && <button className="cw-btn primary wide" onClick={() => { actions.update(item.id, { body: active.body }); actions.notify(`已基于 ${active.label} 创建新草稿，发布后才会影响引用`, "success"); close(); }}><GitBranch size={14} /> 基于此版本创建草稿</button>}
        </div>
      )}
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>正文与配置差异</strong><small>差异行数 {diffLines}</small></div></div>
        <div className="cw-diff-selects">
          <select className="cw-select" value={left} onChange={(e) => setLeft(e.target.value)}>{list.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select>
          <ArrowRight size={15} />
          <select className="cw-select" value={right} onChange={(e) => setRight(e.target.value)}>{list.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</select>
        </div>
        <div className="cw-diff-grid"><div><span>{l?.label}</span><pre>{l?.body}</pre></div><div><span>{r?.label}</span><pre>{r?.body}</pre></div></div>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>发布说明</strong><small>下次发布时随版本记录</small></div></div>
        <textarea className="cw-input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="cw-btn" onClick={() => actions.notify("发布说明已保存到当前草稿（模拟）", "success")}><Save size={13} /> 保存说明</button>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>历史任务追溯</strong><small>{history.length} 条关联运行记录</small></div></div>
        {history.length ? history.map((h) => <button className="cw-link-row" key={h.id} onClick={() => actions.openPanel({ kind: "run", runId: h.id })}><Activity size={13} />{h.name} · {h.version} · {h.time}</button>) : <p className="cw-hint">暂无历史任务记录。</p>}
      </div>
    </>
  );
}

/* ------------------------------ 引用关系 ------------------------------ */
function ReferencesPanel(ctx: PanelContext) {
  const { actions, close } = ctx;
  const item = findItem(ctx); if (!item) return null;
  const projects = ["长夜行", "山海纪事", "雾都来信", "能力验证任务组", "审核交付流程"];
  const refs = projects.slice(0, Math.min(item.refs, 5)).map((p, i) => ({ project: p, version: i % 2 === 0 ? item.version : "v1.0", state: i % 3 === 0 ? "可升级" : "保持当前" }));
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>{item.name} · 引用情况</strong><small>{item.refs} 处引用 · {item.version} 为当前发布版本</small></div></div>
        {refs.length === 0 && <div className="cw-empty small"><strong>暂无引用</strong><p>该能力目前没有被业务项目使用</p></div>}
        {refs.map((r) => (
          <div className="cw-ref-row" key={r.project}>
            <span><strong>{r.project}</strong><small>引用 {r.version} · {r.state}</small></span>
            <button className="cw-btn tiny" onClick={() => actions.notify(`已模拟「${r.project}」切换到 ${item.version}：需使用方明确确认`, "info")}>切换版本</button>
          </div>
        ))}
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>统一版本与发布规则</strong></div></div>
        {[
          "草稿保存不等于发布，草稿可继续修改。",
          "正式发布生成不可变版本，历史版本不可覆盖。",
          "发布新版本不会自动替换业务项目已有引用。",
          "使用方必须明确选择是否切换版本。",
          "历史任务保留实际使用的能力版本。",
          "停用或归档前需检查引用关系与依赖影响。",
        ].map((s, i) => <div className="cw-rule-row" key={i}><span>{String(i + 1).padStart(2, "0")}</span>{s}</div>)}
      </div>
      <div className="cw-inline-actions">
        <button className="cw-btn" onClick={() => actions.notify(`已向 ${refs.length} 个使用方发送版本通知（模拟）`, "success")}><Sparkles size={13} /> 通知使用方</button>
        <button className="cw-btn primary" onClick={() => { actions.goto("dependency"); actions.openPanel({ kind: "impact", itemId: item.id }); close(); }}><GitBranch size={13} /> 查看变更影响</button>
      </div>
    </>
  );
}

/* ------------------------------ 测试工作区 ------------------------------ */
function TestPanel(ctx: PanelContext) {
  const { actions } = ctx;
  const item = findItem(ctx); if (!item) return null;
  if (item.kind === "prompt") return <PromptTest item={item} versions={ctx.versions[item.id] || []} actions={actions} />;
  if (item.kind === "rule") return <RuleTest item={item} actions={actions} />;
  if (item.kind === "model") return <ModelTest item={item} actions={actions} />;
  if (item.kind === "skill") return <SkillTest item={item} actions={actions} />;
  if (item.kind === "context") return <ContextTest item={item} actions={actions} />;
  return <DependencyTest actions={actions} />;
}

function TestBanner({ kind }: { kind: string }) {
  return <div className="cw-test-banner"><Info size={14} /><span><strong>本地{kind}测试（模拟）</strong> · 不调用真实模型、数据库或外部服务；真实执行能力未接入。</span></div>;
}

function PromptTest({ item, versions, actions }: { item: CapabilityItem; versions: VersionRecord[]; actions: CapabilityActions }) {
  const vars = item.variables || [];
  const published = versions.filter((v) => v.immutable);
  const [values, setValues] = useState<Record<string, string>>({});
  const [source, setSource] = useState("当前草稿");
  const [result, setResult] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const sourceBody = source === "当前草稿" ? item.body : (versions.find((v) => v.label === source)?.body ?? item.body);
  const run = () => {
    const typeErrors = vars.flatMap((v) => validateVarValue(v, values[v.name] || ""));
    const refs = Array.from(sourceBody.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]);
    const undef = refs.filter((r) => !vars.some((v) => v.name === r)).map((r) => `正文引用了未定义变量 {{${r}}}`);
    const all = [...typeErrors, ...undef];
    setErrors(all);
    setResult(sourceBody.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_, n) => values[n]?.trim() || `[未填写·${n}]`));
    actions.notify(all.length ? `渲染完成，但有 ${all.length} 项校验提示（类型与约束已校验）` : `本地模板渲染完成 · 来源：${source}`, all.length ? "warn" : "success");
  };
  return (
    <>
      <TestBanner kind="模板渲染" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>测试来源</strong><small>选择当前草稿或指定正式版本</small></div></div>
        <div className="cw-chip-row">{["当前草稿", ...published.map((v) => v.label)].map((s) => <button key={s} className={source === s ? "cw-chip active" : "cw-chip"} onClick={() => { setSource(s); setResult(""); setErrors([]); const body = s === "当前草稿" ? item.body : (versions.find((v) => v.label === s)?.body ?? item.body); actions.notify(`测试来源切换为「${s}」· 正文 ${body.length} 字`); }}>{s}</button>)}</div>
      </div>
      <div className="cw-test-columns">
        <div><div className="cw-block-head"><div><strong>输入变量值</strong><small>{vars.length} 个变量 · 按类型与约束校验</small></div><button className="cw-btn tiny" onClick={() => { setValues(Object.fromEntries(vars.map((v) => [v.name, v.sample || v.defaultValue]))); actions.notify("已填充示例值"); }}><Wand2 size={12} /> 填充示例</button></div>
          {vars.map((v) => <label className="cw-test-field" key={v.name}><span>{v.label} <code>{"{{" + v.name + "}}"}</code>{v.required && <em>必填</em>}</span><input className="cw-input" value={values[v.name] || ""} placeholder={v.sample || v.defaultValue || "输入值"} onChange={(e) => setValues({ ...values, [v.name]: e.target.value })} /><small>{v.type} · {v.constraint || "无约束"}</small></label>)}
          {vars.length === 0 && <p className="cw-hint">该提示词尚未定义变量。</p>}
        </div>
        <div><div className="cw-block-head"><div><strong>渲染结果</strong><small>来源：{source} · {sourceBody.length} 字 · 本地替换非模型输出</small></div></div>
          <pre className="cw-test-result">{result || "点击「执行渲染」查看结果"}</pre>
          {errors.length > 0 && errors.map((e, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{e}</span></div>)}
        </div>
      </div>
      <div className="cw-inline-actions"><button className="cw-btn primary" onClick={run}><Zap size={14} /> 执行渲染</button>
        <button className="cw-btn" onClick={() => actions.notify("测试样例已保存到本地草稿（模拟）", "success")}><Save size={13} /> 保存样例</button>
        <button className="cw-btn" onClick={() => actions.notify("渲染结果已复制（模拟）", "success")}><Copy size={13} /> 复制结果</button></div>
    </>
  );
}

function matchCondition(c: Condition, facts: Record<string, string>) {
  const actual = facts[c.field];
  if (actual === undefined) return { hit: false, why: `缺少事实 ${c.field}` };
  const a = actual.trim(); const b = c.value.trim();
  let hit = false;
  switch (c.op) {
    case "等于": hit = a === b; break;
    case "不等于": hit = a !== b; break;
    case "大于": hit = Number(a) > Number(b); break;
    case "小于": hit = Number(a) < Number(b); break;
    case "大于等于": hit = Number(a) >= Number(b); break;
    case "小于等于": hit = Number(a) <= Number(b); break;
    case "属于": hit = b.split(",").map((x) => x.trim()).includes(a); break;
    case "包含": hit = a.includes(b); break;
    default: hit = a === b;
  }
  return { hit, why: hit ? "条件命中" : `实际值 ${a || "空"} 不满足 ${c.op} ${b}` };
}

function RuleTest({ item, actions }: { item: CapabilityItem; actions: CapabilityActions }) {
  const conditions = item.conditions || [];
  const [facts, setFacts] = useState<Record<string, string>>(Object.fromEntries((item.facts || []).map((f) => [f.name, f.value])));
  const [results, setResults] = useState<{ hit: boolean; why: string }[] | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const run = () => {
    const r = conditions.map((c) => matchCondition(c, facts)); setResults(r);
    const failed = r.filter((x) => !x.hit).length;
    actions.notify(failed ? `匹配完成：${r.length - failed}/${r.length} 条命中，${failed} 条未命中` : `匹配完成：全部 ${r.length} 条条件命中`, failed ? "warn" : "success");
  };
  return (
    <>
      <TestBanner kind="规则匹配" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>输入事实</strong><small>可在下方直接修改并重新执行</small></div></div>
        {Object.entries(facts).map(([k, v]) => <label className="cw-test-field inline" key={k}><span><code>{k}</code></span><input className="cw-input" value={v} onChange={(e) => setFacts({ ...facts, [k]: e.target.value })} /></label>)}
        {Object.keys(facts).length === 0 && <p className="cw-hint">尚未定义 Fact，请先返回编辑器添加。</p>}
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>逐条条件结果</strong><small>{conditions.length} 条条件</small></div></div>
        {conditions.map((c, i) => {
          const r = results?.[i];
          return <button key={i} className={`cw-match-row ${r ? r.hit ? "ok" : "bad" : ""} ${focus === i ? "focus" : ""}`} onClick={() => { setFocus(i); actions.notify(`已定位第 ${i + 1} 条条件：${c.field} ${c.op} ${c.value}`); }}>
            <span>{String(i + 1).padStart(2, "0")}</span><code>{c.field} {c.op} {c.value}</code><em>{r ? r.why : "待执行"}</em><ChevronRight size={13} />
          </button>;
        })}
      </div>
      <div className="cw-inline-actions"><button className="cw-btn primary" onClick={run}><Zap size={14} /> 执行规则匹配</button><button className="cw-btn" onClick={() => { setResults(null); setFocus(null); actions.notify("已清空匹配结果"); }}>清空结果</button></div>
    </>
  );
}

function ModelTest({ item, actions }: { item: CapabilityItem; actions: CapabilityActions }) {
  const [input, setInput] = useState("请用一句话概括本章主线事件。");
  const [local, setLocal] = useState(false); const [remote, setRemote] = useState(false);
  return (
    <>
      <TestBanner kind="配置校验 / 连接" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>测试输入</strong><small>仅用于配置校验，不会发起真实调用</small></div></div>
        <textarea className="cw-input" rows={3} value={input} onChange={(e) => setInput(e.target.value)} />
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>三层测试区分</strong></div></div>
        <div className="cw-test-level"><Check size={14} /><span><strong>本地配置校验</strong><small>检查参数、Profile 与凭据引用是否完整</small></span><button className="cw-btn tiny" onClick={() => { setLocal(true); actions.notify(`本地配置校验通过：${(item.params || []).length} 项参数、凭据引用有效`, "success"); }}>运行</button></div>
        <div className="cw-test-level"><Wand2 size={14} /><span><strong>本地模板 / 规则测试</strong><small>不涉及 Provider，仅验证配置渲染</small></span><button className="cw-btn tiny" onClick={() => { setLocal(true); actions.notify("本地配置渲染完成（模拟）", "success"); }}>运行</button></div>
        <div className="cw-test-level blocked"><CircleHelp size={14} /><span><strong>真实模型 / 服务执行</strong><small>独立原型未接入真实 Provider</small></span><button className="cw-btn tiny" onClick={() => { setRemote(true); actions.notify("真实连接测试未接入：原型不连接真实 API / 数据库 / Worker", "warn"); }}>检查</button></div>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>结果</strong></div></div>
        <div className="cw-check-ok"><ShieldCheck size={16} /><strong>{local ? "本地校验通过" : "尚未运行本地校验"}</strong><p>参数 {(item.params || []).length} 项 · 凭据引用 <code>{item.credential}</code>（脱敏）</p></div>
        {remote && <div className="cw-warn-note"><AlertTriangle size={13} />真实连接测试未接入，结果仅为占位说明，不代表调用成功或失败。</div>}
      </div>
    </>
  );
}

function SkillTest({ item, actions }: { item: CapabilityItem; actions: CapabilityActions }) {
  const inputs = item.inputs || [];
  const [values, setValues] = useState<Record<string, string>>({});
  const [out, setOut] = useState("");
  return (
    <>
      <TestBanner kind="输入输出结构" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>输入参数</strong><small>{inputs.length} 项</small></div></div>
        {inputs.map((i) => <label className="cw-test-field" key={i.name}><span>{i.name}{i.required && <em>必填</em>}</span><input className="cw-input" value={values[i.name] || ""} placeholder={i.note} onChange={(e) => setValues({ ...values, [i.name]: e.target.value })} /><small>{i.type}</small></label>)}
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>模拟输出结构</strong></div></div>
        <pre className="cw-test-result">{out || "点击「执行结构测试」查看模拟输出"}</pre></div>
      <button className="cw-btn primary" onClick={() => {
        const miss = inputs.filter((i) => i.required && !values[i.name]?.trim());
        setOut(JSON.stringify({ skill: item.identifier, version: item.version, status: miss.length ? "输入不完整" : "模拟成功（无真实执行）", outputs: Object.fromEntries((item.outputs || []).map((o) => [o.name, `<${o.type} 模拟值>`])) }, null, 2));
        actions.notify(miss.length ? `输入不完整：${miss.map((m) => m.name).join("、")}` : "结构测试完成（模拟输出）", miss.length ? "warn" : "success");
      }}><Zap size={14} /> 执行结构测试</button>
    </>
  );
}

function ContextTest({ item, actions }: { item: CapabilityItem; actions: CapabilityActions }) {
  const fields = item.fields || []; const [run, setRun] = useState(false);
  const org = (item.params || []).find((p) => p.key === "organization")?.value || "按主题";
  return (
    <>
      <TestBanner kind="结构预览" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>结构预览</strong><small>{org} · {fields.length} 个字段</small></div></div>
        <pre className="cw-json-preview">{JSON.stringify({ context: item.identifier, version: item.version, organization: org, fields: Object.fromEntries(fields.map((f) => [f.name, { type: f.type, source: f.source }])) }, null, 2)}</pre>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>字段校验</strong></div></div>
        {run ? <div className="cw-check-ok"><Check size={16} /><strong>本地结构校验通过</strong><p>{fields.length} 个字段类型与来源完整，无重复字段名（模拟）。</p></div> : <p className="cw-hint">点击「运行结构校验」查看结果。</p>}
      </div>
      <button className="cw-btn primary" onClick={() => { setRun(true); actions.notify("本地结构校验通过（模拟）", "success"); }}><ShieldCheck size={14} /> 运行结构校验</button>
    </>
  );
}

function DependencyTest({ actions }: { actions: CapabilityActions }) {
  const [run, setRun] = useState(false);
  const missing = DEP_NODES.filter((n) => n.status === "缺失"); const warn = DEP_NODES.filter((n) => n.status === "待检查");
  return (
    <>
      <TestBanner kind="依赖检查" />
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>依赖关系检查</strong><small>{DEP_NODES.length} 节点 / {DEP_EDGES.length} 条关系</small></div></div>
        <div className="cw-check-ok"><GitBranch size={16} /><strong>未发现循环依赖</strong><p>关系图当前为有向无环结构（模拟检查）。</p></div>
        <div className="cw-warn-note"><AlertTriangle size={13} />缺失依赖 {missing.length} 个：{missing.map((m) => m.label).join("、")}；待检查节点 {warn.length} 个。</div>
        {run && <div className="cw-rule-row"><span>01</span>建议先发布缺失的 Context，再重新执行依赖检查。</div>}
      </div>
      <button className="cw-btn primary" onClick={() => { setRun(true); actions.notify(`依赖检查完成：${missing.length} 个缺失依赖、${warn.length} 个待检查节点`, "warn"); }}><ShieldCheck size={14} /> 重新检查依赖</button>
    </>
  );
}

/* ------------------------------ 运行详情 ------------------------------ */
function RunPanel(ctx: PanelContext) {
  const { panel, onNavigate } = ctx;
  const rec = RUN_RECORDS.find((r) => r.id === panel.runId) || RUN_RECORDS[0];
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>{rec.name}</strong><small>{rec.id} · {rec.time}</small></div><span className={`cw-status-pill ${rec.status === "成功" ? "ok" : rec.status === "失败" ? "danger" : "warn"}`}>{rec.status}</span></div>
        <div className="cw-detail-grid">
          {[["任务类型", rec.type], ["关联能力", rec.ability], ["关联版本", rec.version], ["关联任务", rec.task], ["执行耗时", rec.duration], ["错误原因", rec.reason]].map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}
        </div>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>详细运行信息</strong></div></div><p className="cw-detail-text">{rec.detail}</p>
        <div className="cw-warn-note"><Info size={13} />历史任务保留实际使用的能力版本，版本升级不会改写历史记录。</div>
      </div>
      <div className="cw-inline-actions"><button className="cw-btn primary" onClick={() => { onNavigate("tasks"); ctx.close(); }}><ArrowRight size={14} /> 前往平台任务中心</button><button className="cw-btn" onClick={() => ctx.actions.notify("运行详情已复制（模拟）", "success")}><Copy size={13} /> 复制详情</button></div>
    </>
  );
}

/* ------------------------------ 新建能力 ------------------------------ */
function NewPanel(ctx: PanelContext) {
  const { panel, actions, onCreate, close } = ctx;
  const [kind, setKind] = useState<CapabilityKind>(panel.targetKind || "prompt");
  const [name, setName] = useState(""); const [identifier, setIdentifier] = useState("");
  const [description, setDescription] = useState(""); const [scene, setScene] = useState("原著理解"); const [category, setCategory] = useState("内容理解");
  const submit = () => {
    if (!name.trim() || !identifier.trim()) { actions.notify("新建失败：名称与标识不能为空，已填写内容已保留", "error"); return; }
    onCreate(kind, { name: name.trim(), identifier: identifier.trim(), description: description.trim() || "（待补充能力说明）", scene, category });
    close();
  };
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>能力类型</strong><small>不同类型使用不同的专业编辑器</small></div></div>
        <div className="cw-chip-row">{(["prompt", "rule", "model", "skill", "context", "dependency"] as CapabilityKind[]).map((k) => <button key={k} className={kind === k ? "cw-chip active" : "cw-chip"} onClick={() => setKind(k)}>{k.toUpperCase()}</button>)}</div>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>基本信息</strong></div></div>
        <label className="cw-test-field"><span>能力名称</span><input className="cw-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：章节摘要生成" /></label>
        <label className="cw-test-field"><span>标识（唯一）</span><input className="cw-input mono" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="prompt.chapter_summary" /></label>
        <label className="cw-test-field"><span>能力说明</span><textarea className="cw-input" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <label className="cw-test-field"><span>业务场景</span><input className="cw-input" value={scene} onChange={(e) => setScene(e.target.value)} /></label>
        <label className="cw-test-field"><span>分类</span><input className="cw-input" value={category} onChange={(e) => setCategory(e.target.value)} /></label>
      </div>
      <div className="cw-warn-note"><Info size={13} />新建后默认为草稿状态，不会自动发布，也不会被业务项目引用。</div>
      <button className="cw-btn primary wide" onClick={submit}><Plus size={14} /> 创建草稿</button>
    </>
  );
}

/* ------------------------------ 变量定义 ------------------------------ */
function VariablePanel(ctx: PanelContext) {
  const { panel, actions, close } = ctx;
  const item = findItem(ctx); if (!item) return null;
  const editing = panel.editVar;
  const existing = editing !== undefined ? (item.variables || [])[editing] : undefined;
  const [name, setName] = useState(existing?.name || ""); const [label, setLabel] = useState(existing?.label || "");
  const [type, setType] = useState<Variable["type"]>(existing?.type || "String");
  const [required, setRequired] = useState(existing?.required ?? true);
  const [defaultValue, setDefaultValue] = useState(existing?.defaultValue || "");
  const [constraint, setConstraint] = useState(existing?.constraint || "");
  const [sample, setSample] = useState(existing?.sample || "");
  const [description, setDescription] = useState(existing?.description || "");
  const submit = () => {
    if (!name.trim()) { actions.notify("变量名称不能为空，已填写内容已保留", "error"); return; }
    const v: Variable = { name: name.trim(), label: label.trim() || name.trim(), type, required, defaultValue, constraint, sample, description: description || "（待补充说明）" };
    const list = [...(item.variables || [])];
    if (editing !== undefined) list[editing] = v; else list.push(v);
    actions.update(item.id, { variables: list });
    actions.notify(editing !== undefined ? `变量 ${v.name} 已更新（草稿）` : `变量 ${v.name} 已新增（草稿）`, "success");
    close();
  };
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>{editing !== undefined ? "编辑变量" : "新增变量"}</strong><small>支持 String / Number / Boolean / Object / Array / Enum</small></div></div>
        <div className="cw-form-grid">
          <label className="cw-test-field"><span>变量名称</span><input className="cw-input mono" value={name} onChange={(e) => setName(e.target.value)} placeholder="chapter_text" /></label>
          <label className="cw-test-field"><span>显示名称</span><input className="cw-input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="章节原文" /></label>
          <label className="cw-test-field"><span>数据类型</span><select className="cw-select" value={type} onChange={(e) => setType(e.target.value as Variable["type"])}>{VAR_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="cw-test-field"><span>是否必填</span><button className={required ? "cw-toggle on wide" : "cw-toggle wide"} onClick={() => setRequired(!required)}>{required ? "必填" : "可选"}</button></label>
          <label className="cw-test-field"><span>默认值</span><input className="cw-input" value={defaultValue} onChange={(e) => setDefaultValue(e.target.value)} /></label>
          <label className="cw-test-field"><span>输入约束</span><input className="cw-input" value={constraint} onChange={(e) => setConstraint(e.target.value)} placeholder="长度 200–20000 字" /></label>
          <label className="cw-test-field"><span>示例值</span><input className="cw-input" value={sample} onChange={(e) => setSample(e.target.value)} /></label>
          <label className="cw-test-field"><span>变量说明</span><input className="cw-input" value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        </div>
      </div>
      <div className="cw-warn-note"><Info size={13} />正文中使用 <code>{"{{" + (name || "variable_name") + "}}"}</code> 引用；未定义的变量会在校验时提示。</div>
      <button className="cw-btn primary wide" onClick={submit}><Save size={14} /> {editing !== undefined ? "保存变量" : "添加变量"}</button>
    </>
  );
}

/* ------------------------------ 状态反馈说明 ------------------------------ */
function StatusPanel({ actions }: PanelContext) {
  const states: { label: string; tone: NoticeTone; desc: string }[] = [
    { label: "空数据", tone: "info", desc: "列表搜索无结果时显示空态与「清空筛选」。" },
    { label: "加载中", tone: "info", desc: "切换模块或点击「重新加载」时显示骨架屏。" },
    { label: "保存成功 / 失败", tone: "success", desc: "成功清除草稿标记；失败保留全部编辑内容。" },
    { label: "发布成功 / 失败", tone: "success", desc: "成功生成不可变版本；配置错误或模拟失败时保留内容。" },
    { label: "编辑冲突", tone: "warn", desc: "提示他人已更新，本地修改不丢失。" },
    { label: "存在引用", tone: "warn", desc: "停用 / 归档前提示引用数量与下游影响。" },
    { label: "配置错误", tone: "error", desc: "变量未定义、条件缺失等在校验提示中逐条列出。" },
    { label: "权限不足", tone: "error", desc: "保存与发布被拒绝，编辑内容保留。" },
  ];
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>关键状态反馈</strong><small>所有状态在原型中均有可见提示</small></div></div>
        {states.map((s) => <div className={`cw-state-row ${s.tone}`} key={s.label}><span className={`cw-status-dot ${s.tone === "success" ? "ok" : s.tone === "warn" ? "warn" : s.tone === "error" ? "danger" : "draft"}`} /><div><strong>{s.label}</strong><p>{s.desc}</p></div></div>)}
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>模拟状态切换</strong><small>切换后执行保存 / 发布即可看到对应反馈</small></div></div>
        <div className="cw-chip-row wrap">{SCENARIO_ORDER.map((s: Scenario) => <button key={s} className={actions.scenario === s ? "cw-chip active" : "cw-chip"} onClick={() => { actions.setScenario(s); actions.notify(`已切换演示状态：${SCENARIO_LABEL[s]}`, "info"); }}>{SCENARIO_LABEL[s]}</button>)}</div>
      </div>
      <div className="cw-warn-note"><ShieldCheck size={13} />特别要求：保存或发布失败时一律保留用户编辑内容，不允许静默丢失。</div>
    </>
  );
}

/* ------------------------------ 变更影响分析 ------------------------------ */
function ImpactPanel(ctx: PanelContext) {
  const { panel, actions } = ctx;
  const item = findItem(ctx); if (!item) return null;
  const root = panel.nodeId || DEP_NODES[0].id;
  const rootNode = DEP_NODES.find((n) => n.id === root) || DEP_NODES[0];
  const direct = DEP_EDGES.filter((e) => e.from === root).map((e) => DEP_NODES.find((n) => n.id === e.to)).filter(Boolean);
  const indirect = direct.flatMap((d) => DEP_EDGES.filter((e) => e.from === d!.id).map((e) => DEP_NODES.find((n) => n.id === e.to))).filter(Boolean);
  const chain = Array.from(new Set([...direct, ...indirect].map((n) => n!.id)));
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>{rootNode.label} · 影响范围</strong><small>{item.name} · {item.version}</small></div></div>
        <div className="cw-impact-summary"><span><strong>{direct.length}</strong>直接下游</span><span><strong>{chain.length}</strong>关联节点</span><span><strong>{item.refs}</strong>业务引用</span></div>
      </div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>影响链</strong><small>按依赖方向展开（模拟分析）</small></div></div>
        <div className="cw-impact-chain"><div className="cw-impact-root"><GitBranch size={14} />{rootNode.label}</div>
          {direct.map((d) => <div className="cw-impact-node" key={d!.id}><ArrowRight size={13} /><span>{d!.label}</span><small>直接引用 · {d!.status}</small></div>)}
          {indirect.filter((n) => !direct.some((d) => d!.id === n!.id)).map((n) => <div className="cw-impact-node indirect" key={n!.id}><ArrowRight size={13} /><span>{n!.label}</span><small>间接影响 · {n!.status}</small></div>)}
          {chain.length === 0 && <p className="cw-hint">该节点没有下游引用，变更影响范围有限。</p>}
        </div>
      </div>
      <div className="cw-warn-note"><AlertTriangle size={13} />发布新版本不会自动替换已有引用；建议先通知使用方并确认切换版本。</div>
      <button className="cw-btn primary wide" onClick={() => actions.notify("影响分析报告已生成（模拟，不写入任何服务）", "success")}><FileText size={14} /> 导出影响报告（模拟）</button>
    </>
  );
}

function DetailPanel(ctx: PanelContext) {
  const { actions } = ctx;
  return (
    <>
      <div className="cw-drawer-section"><div className="cw-check-ok"><Check size={16} /><strong>维护活动已记录</strong><p>该条目来自能力空间的最近维护活动（模拟数据）。</p></div></div>
      <div className="cw-drawer-section"><div className="cw-block-head"><div><strong>可继续查看</strong></div></div>
        <button className="cw-link-row" onClick={() => actions.openPanel({ kind: "versions", itemId: ctx.panel.itemId })}><GitBranch size={13} />查看版本时间线</button>
        <button className="cw-link-row" onClick={() => actions.openPanel({ kind: "references", itemId: ctx.panel.itemId })}><Link2 size={13} />查看引用关系</button>
      </div>
    </>
  );
}
