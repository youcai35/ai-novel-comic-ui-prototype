import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, Boxes, Check, ChevronDown,
  ChevronRight, CircleHelp, Copy, Eye, FileText, GitBranch, Layers3, Link2, ListTree,
  Plus, RefreshCw, Search, Settings2, ShieldCheck, Sparkles, Trash2, Wand2, Zap
} from "lucide-react";
import type {
  CapabilityActions, CapabilityItem, CapabilityKind, Condition, EditorProps, FactRow,
  InOutField, ParamRow, StructField, Variable, VersionRecord
} from "./capabilityData";
import { DEP_EDGES, DEP_NODES, VAR_TYPES } from "./capabilityData";
import { WorkbenchFrame } from "./WorkbenchFrame";

const STATUS_CLASS: Record<string, string> = {
  "正常": "ok", "草稿": "draft", "待检查": "warn", "已停用": "off", "已归档": "off",
};

/* ------------------------------ 共享：左侧列表 ------------------------------ */
function ListPane({ items, item, actions, externalQuery, kind }: {
  items: CapabilityItem[]; item: CapabilityItem; actions: CapabilityActions;
  externalQuery: string; kind: CapabilityKind;
}) {
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("全部");
  const [category, setCategory] = useState("全部");
  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category))), [items]);
  const q = (term || externalQuery).trim().toLowerCase();
  const filtered = items.filter((i) =>
    (!q || `${i.name} ${i.identifier} ${i.description}`.toLowerCase().includes(q)) &&
    (status === "全部" || i.status === status) &&
    (category === "全部" || i.category === category)
  );
  return (
    <section className="cw-pane cw-list-pane">
      <div className="cw-pane-head"><strong>能力列表</strong><span>{filtered.length} / {items.length}</span></div>
      <div className="cw-list-tools">
        <label className="cw-input-icon"><Search size={14} /><input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="搜索名称或标识" /></label>
        <div className="cw-chip-row compact">
          {["全部", "正常", "草稿", "待检查", "已停用"].map((s) => (
            <button key={s} className={status === s ? "cw-chip active" : "cw-chip"} onClick={() => setStatus(s)}>{s}</button>
          ))}
        </div>
        <select className="cw-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="按分类筛选">
          <option value="全部">全部分类</option>{categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="cw-btn primary wide" onClick={() => actions.create(kind)}><Plus size={14} /> 新建能力</button>
      </div>
      <div className="cw-list-scroll">
        {filtered.length === 0 && (
          <div className="cw-empty"><Layers3 size={22} /><strong>没有匹配的能力</strong><p>试试清空搜索或切换筛选条件</p><button className="cw-btn" onClick={() => { setTerm(""); setStatus("全部"); setCategory("全部"); }}>清空筛选</button></div>
        )}
        {filtered.map((i) => (
          <button key={i.id} className={`cw-list-item ${i.id === item.id ? "active" : ""}`} onClick={() => actions.goto(kind, i.id)}>
            <span className={`cw-status-dot ${STATUS_CLASS[i.status]}`} />
            <span className="cw-list-item-main"><strong>{i.name}</strong><small>{i.identifier}</small></span>
            <span className="cw-list-item-meta"><em>{i.version}</em><small>{i.status}</small></span>
          </button>
        ))}
      </div>
      <div className="cw-pane-foot">列表与筛选均为本地模拟数据</div>
    </section>
  );
}

/* ------------------------------ 共享：右侧检查器 ------------------------------ */
function Inspector({ item, kind, versions, issues, actions }: {
  item: CapabilityItem; kind: CapabilityKind; versions: VersionRecord[];
  issues: string[]; actions: CapabilityActions;
}) {
  const [tab, setTab] = useState<"config" | "versions" | "refs" | "check">("config");
  const configLabel: Record<CapabilityKind, string> = {
    prompt: "变量", rule: "事实", model: "Profile", skill: "关联", context: "结构", dependency: "节点",
  };
  return (
    <aside className="cw-pane cw-inspector-pane">
      <div className="cw-inspector-tabs">
        {(["config", "versions", "refs", "check"] as const).map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t === "config" ? configLabel[kind] : t === "versions" ? "版本" : t === "refs" ? "引用" : "校验"}
            {t === "check" && issues.length > 0 && <i>{issues.length}</i>}
          </button>
        ))}
      </div>
      <div className="cw-inspector-body">
        {tab === "config" && (
          <>
            {kind === "prompt" && (
              <>
                <div className="cw-inspector-title"><strong>变量定义</strong><button className="cw-btn tiny" onClick={() => actions.openPanel({ kind: "variable", itemId: item.id })}><Plus size={12} /> 新增</button></div>
                <p className="cw-hint">正文中使用 <code>{"{{变量名}}"}</code> 引用，支持 {VAR_TYPES.length} 种数据类型。</p>
                {(item.variables || []).map((v, idx) => (
                  <div className="cw-var-card" key={`${v.name}-${idx}`}>
                    <div className="cw-var-head"><code>{"{{" + v.name + "}}"}</code><span className="cw-tag">{v.type}</span>{v.required && <span className="cw-tag danger">必填</span>}</div>
                    <strong>{v.label}</strong><p>{v.description}</p>
                    <small>默认 {v.defaultValue || "—"} · 约束 {v.constraint || "—"}</small>
                    <div className="cw-row-actions">
                      <button onClick={() => actions.openPanel({ kind: "variable", itemId: item.id, editVar: idx })}>编辑</button>
                      <button onClick={() => actions.update(item.id, { variables: (item.variables || []).filter((_, n) => n !== idx) })}>移除</button>
                    </div>
                  </div>
                ))}
                {(item.variables || []).length === 0 && <div className="cw-empty small"><strong>尚未定义变量</strong><p>点击「新增」创建第一个变量</p></div>}
              </>
            )}
            {kind === "rule" && (
              <>
                <div className="cw-inspector-title"><strong>Fact 定义</strong><span>{item.facts?.length || 0} 项</span></div>
                {(item.facts || []).map((f, idx) => (
                  <div className="cw-kv-row" key={`${f.name}-${idx}`}><code>{f.name}</code><span>{f.type}</span><em>{f.value}</em></div>
                ))}
                <button className="cw-btn wide" onClick={() => actions.openPanel({ kind: "test", itemId: item.id })}><Wand2 size={14} /> 输入事实并匹配测试</button>
              </>
            )}
            {kind === "model" && (
              <>
                <div className="cw-inspector-title"><strong>Profile 配置</strong><button className="cw-btn tiny" onClick={() => actions.notify("已新建 Profile 草稿：profile.custom（模拟）", "success")}><Plus size={12} /> 新建</button></div>
                {["balanced-v3 · 当前", "creative-v2", "economy-v1"].map((p, idx) => (
                  <button className="cw-profile-row" key={p} onClick={() => actions.notify(`已载入 Profile ${p.split(" ·")[0]}（模拟）`)}>
                    <Settings2 size={14} /><span><strong>{p}</strong><small>{idx === 0 ? item.version : `v${3 - idx}.0`} · 参数快照</small></span><ChevronRight size={13} />
                  </button>
                ))}
                <p className="cw-hint">Profile 与版本绑定，发布后不可修改。</p>
              </>
            )}
            {kind === "skill" && (
              <>
                <div className="cw-inspector-title"><strong>关联能力</strong><span>{item.dependsOn?.length || 0} 项</span></div>
                {(item.dependsOn || []).map((d) => (
                  <button className="cw-link-row" key={d} onClick={() => actions.goto("dependency", d)}><Link2 size={13} />{d}</button>
                ))}
                {(item.dependsOn || []).length === 0 && <p className="cw-hint">当前 Skill 尚未关联其他能力。</p>}
                <button className="cw-btn wide" onClick={() => actions.goto("dependency")}><GitBranch size={14} /> 查看能力关系</button>
              </>
            )}
            {kind === "context" && (
              <>
                <div className="cw-inspector-title"><strong>结构字段</strong><span>{item.fields?.length || 0} 项</span></div>
                {(item.fields || []).map((f) => <div className="cw-kv-row" key={f.name}><code>{f.name}</code><span>{f.type}</span><em>{f.source}</em></div>)}
              </>
            )}
            {kind === "dependency" && (
              <>
                <div className="cw-inspector-title"><strong>关系节点</strong><span>{DEP_NODES.length} 个</span></div>
                <p className="cw-hint">点击关系图中的节点可查看上游依赖、下游引用与影响范围。</p>
                <div className="cw-legend">
                  <span><i className="ok" />正常</span><span><i className="warn" />待检查</span><span><i className="danger" />缺失</span>
                </div>
              </>
            )}
          </>
        )}
        {tab === "versions" && (
          <>
            <div className="cw-inspector-title"><strong>版本时间线</strong><button className="cw-btn tiny" onClick={() => actions.openPanel({ kind: "versions", itemId: item.id })}>全部</button></div>
            {versions.slice(0, 4).map((v) => (
              <button className="cw-version-row" key={v.id} onClick={() => actions.openPanel({ kind: "versions", itemId: item.id, versionId: v.id })}>
                <span className={`cw-version-dot ${v.immutable ? "pub" : "draft"}`} />
                <span><strong>{v.label}</strong><small>{v.time} · {v.author}</small></span>
                <em>{v.immutable ? "不可变" : "可编辑"}</em>
              </button>
            ))}
            <p className="cw-hint">发布生成不可变版本，历史版本不可覆盖；回退需基于历史版本创建新草稿。</p>
          </>
        )}
        {tab === "refs" && (
          <>
            <div className="cw-inspector-title"><strong>引用关系</strong><span>{item.refs} 处</span></div>
            {(item.usedBy || []).map((u) => <button className="cw-link-row" key={u} onClick={() => actions.openPanel({ kind: "references", itemId: item.id })}><ArrowUpRight size={13} />{u}</button>)}
            {item.refs === 0 && <p className="cw-hint">当前没有业务项目引用该能力，可安全停用或归档。</p>}
            <button className="cw-btn wide" onClick={() => actions.openPanel({ kind: "references", itemId: item.id })}><Link2 size={14} /> 查看完整引用与影响</button>
            <div className="cw-warn-note"><AlertTriangle size={13} />发布新版本不会自动替换项目已有引用，使用方需明确选择版本。</div>
          </>
        )}
        {tab === "check" && (
          <>
            <div className="cw-inspector-title"><strong>校验提示</strong><button className="cw-btn tiny" onClick={() => actions.validate(item.id)}><RefreshCw size={12} /> 重新校验</button></div>
            {issues.length === 0 ? (
              <div className="cw-check-ok"><Check size={16} /><strong>本地配置校验通过</strong><p>变量、引用与必填项均符合当前配置（模拟校验）。</p></div>
            ) : issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}
            <p className="cw-hint">此处为本地配置校验，不涉及真实模型或服务执行。</p>
          </>
        )}
      </div>
    </aside>
  );
}

/* ------------------------------ Prompt 三栏编辑器 ------------------------------ */
export function PromptEditor(props: EditorProps) {
  const { item, actions, focusMode, setFocusMode } = props;
  const ref = useRef<HTMLTextAreaElement>(null);
  const [find, setFind] = useState(""); const [replace, setReplace] = useState("");
  const [showFind, setShowFind] = useState(false); const [showVars, setShowVars] = useState(false);
  const [hist, setHist] = useState<string[]>([item.body]); const [hIdx, setHIdx] = useState(0);
  const histRef = useRef(hist); const idxRef = useRef(hIdx); const lastCommitRef = useRef(0);
  const syncHist = (h: string[], idx: number) => { histRef.current = h; idxRef.current = idx; setHist(h); setHIdx(idx); };

  useEffect(() => { lastCommitRef.current = 0; syncHist([item.body], 0); setShowVars(false); }, [item.id]);

  // 连续输入合并为一步，避免逐字符历史；停顿 600ms 后重新起一步
  const commit = (next: string) => {
    const h = histRef.current; const idx = idxRef.current; const now = Date.now();
    const merge = idx === h.length - 1 && now - lastCommitRef.current < 600;
    const nh = merge ? [...h.slice(0, idx), next] : [...h.slice(0, idx + 1), next];
    const ni = merge ? idx : idx + 1;
    lastCommitRef.current = now;
    syncHist(nh, ni);
    actions.update(item.id, { body: next });
  };
  const undo = () => {
    const idx = idxRef.current;
    if (idx === 0) { actions.notify("没有更早的编辑记录", "info"); return; }
    const n = idx - 1; lastCommitRef.current = 0; syncHist(histRef.current, n);
    actions.update(item.id, { body: histRef.current[n] }); actions.notify("已撤销上一步编辑");
  };
  const redo = () => {
    const idx = idxRef.current;
    if (idx >= histRef.current.length - 1) { actions.notify("没有可重做的编辑", "info"); return; }
    const n = idx + 1; lastCommitRef.current = 0; syncHist(histRef.current, n);
    actions.update(item.id, { body: histRef.current[n] }); actions.notify("已重做编辑");
  };
  const insertVar = (name: string) => {
    const el = ref.current; const token = `{{${name}}}`;
    const start = el?.selectionStart ?? item.body.length; const end = el?.selectionEnd ?? start;
    const next = item.body.slice(0, start) + token + item.body.slice(end);
    commit(next); setShowVars(false);
    window.setTimeout(() => { el?.focus(); el?.setSelectionRange(start + token.length, start + token.length); }, 0);
    actions.notify(`已插入变量 ${token}`);
  };
  const locate = () => {
    if (!find.trim()) { actions.notify("请先输入查找内容", "warn"); return; }
    const pos = item.body.indexOf(find);
    if (pos < 0) { actions.notify(`未找到「${find}」`, "warn"); return; }
    const el = ref.current; el?.focus(); el?.setSelectionRange(pos, pos + find.length);
    actions.notify(`已定位到正文第 ${item.body.slice(0, pos).split("\n").length} 行`);
  };
  const replaceAll = () => {
    if (!find.trim()) { actions.notify("请先输入查找内容", "warn"); return; }
    const count = item.body.split(find).length - 1;
    if (count === 0) { actions.notify("没有可替换的内容", "warn"); return; }
    commit(item.body.split(find).join(replace)); actions.notify(`已替换 ${count} 处内容`, "success");
  };
  const usedVars = Array.from(item.body.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]);
  const undefinedVars = usedVars.filter((u) => !(item.variables || []).some((v) => v.name === u));

  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>提示词编辑器</strong><span className="cw-dirty">{props.dirty ? "● 未保存修改" : "已保存"}</span></div>
      <div className="cw-basic-grid">
        <label>名称<input className="cw-input" value={item.name} onChange={(e) => actions.update(item.id, { name: e.target.value })} /></label>
        <label>标识<input className="cw-input mono" value={item.identifier} onChange={(e) => actions.update(item.id, { identifier: e.target.value })} /></label>
        <label>业务场景<input className="cw-input" value={item.scene} onChange={(e) => actions.update(item.id, { scene: e.target.value })} /></label>
        <label>分类<input className="cw-input" value={item.category} onChange={(e) => actions.update(item.id, { category: e.target.value })} /></label>
        <label className="span2">描述<textarea className="cw-input" rows={2} value={item.description} onChange={(e) => actions.update(item.id, { description: e.target.value })} /></label>
      </div>
      <div className="cw-editor-toolbar">
        <div className="cw-tool-group">
          <div className="cw-dropdown-wrap">
            <button className="cw-btn" onClick={() => setShowVars(!showVars)}><Plus size={13} /> 插入变量 <ChevronDown size={12} /></button>
            {showVars && <div className="cw-dropdown">{(item.variables || []).length === 0 ? <span className="cw-dropdown-empty">暂无变量，请在右侧新增</span> : (item.variables || []).map((v) => <button key={v.name} onClick={() => insertVar(v.name)}><code>{"{{" + v.name + "}}"}</code><span>{v.type}</span></button>)}</div>}
          </div>
          <button className="cw-btn" onClick={() => setShowFind(!showFind)}><Search size={13} /> 查找替换</button>
          <button className="cw-btn" title="连续输入会合并为一步撤销" onClick={undo}>↶ 撤销</button>
          <button className="cw-btn" onClick={redo}>↷ 重做</button>
          <button className={focusMode ? "cw-btn active" : "cw-btn"} onClick={() => setFocusMode(!focusMode)}><Eye size={13} /> {focusMode ? "退出专注" : "专注编辑"}</button>
        </div>
        <span className="cw-tool-meta">{item.body.length} 字 · {usedVars.length} 处变量引用</span>
      </div>
      {showFind && (
        <div className="cw-findbar">
          <input className="cw-input" placeholder="查找" value={find} onChange={(e) => setFind(e.target.value)} />
          <input className="cw-input" placeholder="替换为" value={replace} onChange={(e) => setReplace(e.target.value)} />
          <button className="cw-btn" onClick={locate}>定位</button>
          <button className="cw-btn" onClick={replaceAll}>替换全部</button>
          <button className="cw-btn" onClick={() => { setFind(""); setReplace(""); setShowFind(false); }}>收起</button>
        </div>
      )}
      <textarea ref={ref} className="cw-code-editor" value={item.body} spellCheck={false} onChange={(e) => commit(e.target.value)} aria-label="提示词正文" />
      <div className="cw-editor-foot">
        <span>正文支持长文本与 <code>{"{{variable_name}}"}</code> 占位符</span>
        {undefinedVars.length > 0 ? <span className="cw-foot-warn"><AlertTriangle size={12} /> 未定义变量：{undefinedVars.join("、")}</span> : <span className="cw-foot-ok"><Check size={12} /> 变量引用完整</span>}
      </div>
      <div className="cw-inline-issues">
        {props.issues.length > 0 && props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}
      </div>
    </Layout>
  );
}

/* ------------------------------ Rule 编辑器 ------------------------------ */
export function RuleEditor(props: EditorProps) {
  const { item, actions } = props;
  const [logic, setLogic] = useState<"AND" | "OR">("AND");
  const conditions = item.conditions || [];
  const facts = item.facts || [];
  const patchC = (list: Condition[]) => actions.update(item.id, { conditions: list });
  const patchF = (list: FactRow[]) => actions.update(item.id, { facts: list });
  const fieldOptions = Array.from(new Set([...facts.map((f) => f.name), ...conditions.map((c) => c.field)]));

  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>规则设计器</strong><span className="cw-dirty">{props.dirty ? "● 未保存修改" : "已保存"}</span></div>
      <div className="cw-basic-grid">
        <label>规则名称<input className="cw-input" value={item.name} onChange={(e) => actions.update(item.id, { name: e.target.value })} /></label>
        <label>标识<input className="cw-input mono" value={item.identifier} onChange={(e) => actions.update(item.id, { identifier: e.target.value })} /></label>
        <label className="span2">规则说明<textarea className="cw-input" rows={2} value={item.body} onChange={(e) => actions.update(item.id, { body: e.target.value })} /></label>
      </div>

      <div className="cw-block-head"><div><strong>条件与表达式</strong><small>用结构化条件描述规则逻辑，而不是一块 JSON</small></div>
        <div className="cw-logic-switch">{(["AND", "OR"] as const).map((l) => <button key={l} className={logic === l ? "active" : ""} onClick={() => { setLogic(l); actions.notify(`条件组合方式切换为 ${l === "AND" ? "全部满足" : "任一满足"}`); }}>{l}</button>)}</div>
      </div>
      <div className="cw-condition-list">
        {conditions.map((c, idx) => (
          <div className="cw-condition-row" key={idx}>
            <span className="cw-cond-index">{logic === "AND" && idx > 0 ? "且" : logic === "OR" && idx > 0 ? "或" : "当"}</span>
            <select className="cw-select" value={c.field} onChange={(e) => patchC(conditions.map((x, n) => n === idx ? { ...x, field: e.target.value } : x))}>
              {fieldOptions.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <select className="cw-select narrow" value={c.op} onChange={(e) => patchC(conditions.map((x, n) => n === idx ? { ...x, op: e.target.value } : x))}>
              {["等于", "不等于", "大于", "小于", "大于等于", "小于等于", "属于", "包含"].map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <input className="cw-input" value={c.value} onChange={(e) => patchC(conditions.map((x, n) => n === idx ? { ...x, value: e.target.value } : x))} />
            <button className="cw-icon-btn" title="删除条件" onClick={() => { patchC(conditions.filter((_, n) => n !== idx)); actions.notify("已删除条件（草稿）"); }}><Trash2 size={14} /></button>
          </div>
        ))}
        {conditions.length === 0 && <div className="cw-empty small"><strong>暂无条件</strong><p>添加条件后即可进行匹配测试</p></div>}
      </div>
      <button className="cw-btn" onClick={() => { patchC([...conditions, { field: fieldOptions[0] || "new_fact", op: "等于", value: "true" }]); actions.notify("已新增一条条件"); }}><Plus size={13} /> 添加条件</button>

      <div className="cw-expression-preview"><span>表达式预览</span><code>{conditions.length ? conditions.map((c) => `${c.field} ${c.op} ${c.value}`).join(` ${logic} `) : "（尚未配置条件）"}</code></div>

      <div className="cw-block-head"><div><strong>Fact 定义</strong><small>匹配测试时作为输入事实</small></div><button className="cw-btn tiny" onClick={() => { patchF([...facts, { name: `fact_${facts.length + 1}`, type: "String", value: "示例值" }]); actions.notify("已新增 Fact"); }}><Plus size={12} /> 新增</button></div>
      <div className="cw-table compact"><div className="cw-tr cw-th"><span>Fact 名称</span><span>类型</span><span>示例值</span><span /></div>
        {facts.map((f, idx) => (
          <div className="cw-tr" key={idx}>
            <input className="cw-input mono" value={f.name} onChange={(e) => patchF(facts.map((x, n) => n === idx ? { ...x, name: e.target.value } : x))} />
            <select className="cw-select" value={f.type} onChange={(e) => patchF(facts.map((x, n) => n === idx ? { ...x, type: e.target.value } : x))}>{VAR_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            <input className="cw-input" value={f.value} onChange={(e) => patchF(facts.map((x, n) => n === idx ? { ...x, value: e.target.value } : x))} />
            <button className="cw-icon-btn" onClick={() => patchF(facts.filter((_, n) => n !== idx))}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      <button className="cw-btn primary" onClick={() => actions.openPanel({ kind: "test", itemId: item.id })}><Wand2 size={14} /> 输入事实并执行匹配测试</button>
      <div className="cw-inline-issues">{props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}</div>
    </Layout>
  );
}

/* ------------------------------ Model 工作区 ------------------------------ */
export function ModelEditor(props: EditorProps) {
  const { item, actions } = props;
  const providers = props.items.filter((i) => i.kind === "model");
  const [profile, setProfile] = useState("balanced-v3");
  const params = item.params || [];
  const patchP = (list: ParamRow[]) => actions.update(item.id, { params: list });
  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>模型配置工作区</strong><span className="cw-sim-tag">本地配置校验 · 真实调用未接入</span></div>
      <div className="cw-block-head"><div><strong>Provider 列表</strong><small>切换启用状态会影响引用该 Provider 的能力</small></div></div>
      <div className="cw-provider-grid">
        {providers.map((p) => (
          <div className={`cw-provider-card ${p.id === item.id ? "active" : ""}`} key={p.id}>
            <div className="cw-provider-top"><Boxes size={16} /><strong>{p.name}</strong><span className={`cw-status-pill ${p.enabled ? "ok" : "off"}`}>{p.enabled ? "已启用" : "已停用"}</span></div>
            <small>{p.category} · {p.version}</small>
            <div className="cw-row-actions">
              <button onClick={() => actions.goto("model", p.id)}>编辑配置</button>
              <button onClick={() => actions.toggleEnabled(p.id)}>{p.enabled ? "停用" : "启用"}</button>
            </div>
          </div>
        ))}
      </div>
      <div className="cw-credential-row"><ShieldCheck size={15} /><span>凭据引用：<code>{item.credential}</code></span><em>仅展示引用路径，敏感凭据不以明文显示</em><button className="cw-btn tiny" onClick={() => actions.notify("凭据详情属于受控信息，原型不展示明文", "warn")}>查看引用</button></div>

      <div className="cw-block-head"><div><strong>Model 能力与参数</strong><small>{item.name} · {item.version}</small></div><button className="cw-btn tiny" onClick={() => { patchP([...params, { key: `param_${params.length + 1}`, value: "未设置" }]); actions.notify("已新增参数行"); }}><Plus size={12} /> 参数</button></div>
      <div className="cw-chip-row">{item.tags.map((t) => <span className="cw-tag" key={t}>{t}</span>)}<span className="cw-tag">max_tokens</span><span className="cw-tag">结构化输出</span></div>
      <div className="cw-table compact two"><div className="cw-tr cw-th"><span>参数键</span><span>参数值</span><span /></div>
        {params.map((p, idx) => (
          <div className="cw-tr" key={idx}>
            <input className="cw-input mono" value={p.key} onChange={(e) => patchP(params.map((x, n) => n === idx ? { ...x, key: e.target.value } : x))} />
            <input className="cw-input" value={p.value} onChange={(e) => patchP(params.map((x, n) => n === idx ? { ...x, value: e.target.value } : x))} />
            <button className="cw-icon-btn" onClick={() => patchP(params.filter((_, n) => n !== idx))}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
      <div className="cw-block-head"><div><strong>Profile 配置</strong><small>Profile 与版本绑定，发布后不可修改</small></div></div>
      <div className="cw-profile-grid">
        {["balanced-v3", "creative-v2", "economy-v1"].map((p) => (
          <button key={p} className={`cw-profile-card ${profile === p ? "active" : ""}`} onClick={() => { setProfile(p); actions.notify(`已选择 Profile ${p}（本地草稿）`); }}>
            <Settings2 size={15} /><strong>{p}</strong><small>{p === "balanced-v3" ? item.version : "v2.0"} · {p === "economy-v1" ? "低成本" : "通用"}</small>
          </button>
        ))}
      </div>
      <div className="cw-inline-actions">
        <button className="cw-btn primary" onClick={() => actions.openPanel({ kind: "test", itemId: item.id })}><Activity size={14} /> 配置校验 / 连接测试</button>
        <button className="cw-btn" onClick={() => actions.notify(`当前使用 Profile ${profile}，参数 ${params.length} 项（模拟）`)}>查看生效配置</button>
      </div>
      <div className="cw-warn-note"><CircleHelp size={13} />原型明确区分：本地配置校验、本地模板/规则测试、真实服务执行。当前仅实现前两类。</div>
      <div className="cw-inline-issues">{props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}</div>
    </Layout>
  );
}

/* ------------------------------ Skill 工作区 ------------------------------ */
export function SkillEditor(props: EditorProps) {
  const { item, actions } = props;
  const inputs = item.inputs || [];
  const outputs = item.outputs || [];
  const patchI = (l: InOutField[]) => actions.update(item.id, { inputs: l });
  const patchO = (l: InOutField[]) => actions.update(item.id, { outputs: l });
  const related = (item.dependsOn || []).map((id) => props.items.find((candidate) => candidate.identifier === id)).filter((candidate): candidate is CapabilityItem => Boolean(candidate));
  const kindLabel: Record<CapabilityKind, string> = {
    prompt: "指令模板", rule: "质量规则", model: "模型", skill: "其他 Skill", context: "资料结构", dependency: "能力关系",
  };
  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>Skill 能力定义</strong><span className="cw-dirty">{props.dirty ? "● 未保存修改" : "已保存"}</span></div>
      <div className="cw-skill-intro">
        <Sparkles size={17} />
        <div><strong>定义一项可复用的工作能力</strong><p>说明它能完成什么、需要哪些资料、应遵循什么要求，以及最终交付什么结果。具体任务调度由 Workflow 负责。</p></div>
      </div>
      <div className="cw-basic-grid">
        <label>能力名称<input className="cw-input" value={item.name} onChange={(e) => actions.update(item.id, { name: e.target.value })} /></label>
        <label>适用业务阶段<input className="cw-input" value={item.scene} onChange={(e) => actions.update(item.id, { scene: e.target.value })} /></label>
        <label className="span2">能力用途<textarea className="cw-input" rows={2} value={item.description} onChange={(e) => actions.update(item.id, { description: e.target.value })} placeholder="用业务语言说明这项能力解决什么问题、适合在什么情况下使用。" /></label>
        <label className="span2">执行要求<textarea className="cw-input" rows={4} value={item.body} onChange={(e) => actions.update(item.id, { body: e.target.value })} placeholder="描述完成任务时需要遵循的原则、质量要求和注意事项。不需要拆分成工作流步骤。" /></label>
      </div>
      <div className="cw-skill-section">
        <div className="cw-skill-section-head"><div><strong>需要提供的资料</strong><small>使用这项能力时，需要准备哪些输入内容</small></div></div>
        <IoTable title="输入资料" rows={inputs} onChange={patchI} onAdd={() => patchI([...inputs, { name: `input_${inputs.length + 1}`, type: "String", required: true, note: "说明需要提供的资料" }])} actions={actions} />
      </div>
      <div className="cw-skill-section">
        <div className="cw-skill-section-head"><div><strong>预期交付结果</strong><small>这项能力完成后会产生什么内容</small></div></div>
        <IoTable title="输出结果" rows={outputs} onChange={patchO} onAdd={() => patchO([...outputs, { name: `output_${outputs.length + 1}`, type: "Object", required: true, note: "说明交付结果" }])} actions={actions} />
      </div>
      <div className="cw-skill-section">
        <div className="cw-skill-section-head"><div><strong>关联能力</strong><small>这项能力需要引用的其他平台能力，不在此编排执行顺序</small></div><button className="cw-btn tiny" onClick={() => actions.goto("dependency")}><GitBranch size={12} /> 查看关系</button></div>
        {related.length ? <div className="cw-skill-related">{related.map((r) => (
          <button className="cw-skill-related-card" key={r.id} onClick={() => actions.goto(r.kind, r.id)}>
            <span className="cw-skill-related-kind">{kindLabel[r.kind]}</span><strong>{r.name}</strong><small>{r.description}</small><ChevronRight size={14} />
          </button>
        ))}</div> : <div className="cw-empty small"><strong>尚未关联其他能力</strong><p>可在能力关系中查看和维护引用关系。</p></div>}
      </div>
      <div className="cw-inline-issues">{props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}</div>
    </Layout>
  );
}

function IoTable({ title, rows, onChange, onAdd, actions }: {
  title: string; rows: InOutField[]; onChange: (l: InOutField[]) => void; onAdd: () => void; actions: CapabilityActions;
}) {
  return (
    <>
      <div className="cw-block-head"><div><strong>{title}</strong><small>{rows.length} 项</small></div><button className="cw-btn tiny" onClick={() => { onAdd(); actions.notify(`已新增${title}行`); }}><Plus size={12} /> 新增</button></div>
      <div className="cw-table compact four"><div className="cw-tr cw-th"><span>名称</span><span>类型</span><span>必填</span><span>说明</span><span /></div>
        {rows.map((r, idx) => <div className="cw-tr" key={idx}>
          <input className="cw-input mono" value={r.name} onChange={(e) => onChange(rows.map((x, n) => n === idx ? { ...x, name: e.target.value } : x))} />
          <select className="cw-select" value={r.type} onChange={(e) => onChange(rows.map((x, n) => n === idx ? { ...x, type: e.target.value } : x))}>{VAR_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <button className={r.required ? "cw-toggle on" : "cw-toggle"} onClick={() => onChange(rows.map((x, n) => n === idx ? { ...x, required: !x.required } : x))}>{r.required ? "是" : "否"}</button>
          <input className="cw-input" value={r.note} onChange={(e) => onChange(rows.map((x, n) => n === idx ? { ...x, note: e.target.value } : x))} />
          <button className="cw-icon-btn" onClick={() => onChange(rows.filter((_, n) => n !== idx))}><Trash2 size={14} /></button>
        </div>)}
      </div>
    </>
  );
}

/* ------------------------------ Context 工作区 ------------------------------ */
export function ContextEditor(props: EditorProps) {
  const { item, actions } = props;
  const fields = item.fields || [];
  const [open, setOpen] = useState(true);
  const [org, setOrg] = useState((item.params || []).find((p) => p.key === "organization")?.value || "按主题");
  const patchF = (l: StructField[]) => actions.update(item.id, { fields: l });
  const preview = JSON.stringify({ context: item.identifier, organization: org, version: item.version, fields: Object.fromEntries(fields.map((f) => [f.name, { type: f.type, source: f.source, sample: `<${f.note}>` }])) }, null, 2);
  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>上下文结构与字段</strong><span className="cw-dirty">{props.dirty ? "● 未保存修改" : "已保存"}</span></div>
      <div className="cw-basic-grid">
        <label>上下文名称<input className="cw-input" value={item.name} onChange={(e) => actions.update(item.id, { name: e.target.value })} /></label>
        <label>标识<input className="cw-input mono" value={item.identifier} onChange={(e) => actions.update(item.id, { identifier: e.target.value })} /></label>
        <label className="span2">组织说明<textarea className="cw-input" rows={2} value={item.body} onChange={(e) => actions.update(item.id, { body: e.target.value })} /></label>
      </div>
      <div className="cw-block-head"><div><strong>数据组织方式</strong><small>影响结构预览与检索方式（模拟）</small></div></div>
      <div className="cw-chip-row">{["按主题", "按角色", "按分集", "按时间线"].map((o) => <button key={o} className={org === o ? "cw-chip active" : "cw-chip"} onClick={() => { setOrg(o); const next = (item.params || []).filter((p) => p.key !== "organization").concat({ key: "organization", value: o }); actions.update(item.id, { params: next }); actions.notify(`数据组织方式切换为「${o}」`); }}>{o}</button>)}</div>

      <div className="cw-block-head"><div><strong>结构树</strong><small>{fields.length} 个字段节点</small></div><button className="cw-btn tiny" onClick={() => setOpen(!open)}>{open ? "收起" : "展开"}</button></div>
      <div className="cw-tree">
        <div className="cw-tree-root"><button onClick={() => setOpen(!open)}>{open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}<ListTree size={14} /> {item.identifier}</button><span>{item.version}</span></div>
        {open && fields.map((f, idx) => (
          <div className="cw-tree-node" key={idx}><span className="cw-tree-line" /><FileText size={13} /><code>{f.name}</code><span className="cw-tag">{f.type}</span><em>{f.source}</em><button className="cw-icon-btn" onClick={() => { patchF(fields.filter((_, n) => n !== idx)); actions.notify("已删除字段节点"); }}><Trash2 size={13} /></button></div>
        ))}
      </div>
      <div className="cw-block-head"><div><strong>字段定义</strong><small>可编辑类型、来源与说明</small></div><button className="cw-btn tiny" onClick={() => { patchF([...fields, { name: `field_${fields.length + 1}`, type: "String", source: "人工整理", note: "待补充" }]); actions.notify("已新增字段"); }}><Plus size={12} /> 字段</button></div>
      <div className="cw-table compact four"><div className="cw-tr cw-th"><span>字段名</span><span>类型</span><span>来源</span><span>说明</span><span /></div>
        {fields.map((f, idx) => <div className="cw-tr" key={idx}>
          <input className="cw-input mono" value={f.name} onChange={(e) => patchF(fields.map((x, n) => n === idx ? { ...x, name: e.target.value } : x))} />
          <select className="cw-select" value={f.type} onChange={(e) => patchF(fields.map((x, n) => n === idx ? { ...x, type: e.target.value } : x))}>{VAR_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <select className="cw-select" value={f.source} onChange={(e) => patchF(fields.map((x, n) => n === idx ? { ...x, source: e.target.value } : x))}>{["原著解析", "人工整理", "生产流程", "外部引用"].map((t) => <option key={t}>{t}</option>)}</select>
          <input className="cw-input" value={f.note} onChange={(e) => patchF(fields.map((x, n) => n === idx ? { ...x, note: e.target.value } : x))} />
          <button className="cw-icon-btn" onClick={() => patchF(fields.filter((_, n) => n !== idx))}><Trash2 size={14} /></button>
        </div>)}
      </div>
      <div className="cw-block-head"><div><strong>结构预览</strong><small>随字段与组织方式实时生成</small></div><button className="cw-btn tiny" onClick={() => actions.notify("结构预览已复制（模拟）", "success")}><Copy size={12} /> 复制</button></div>
      <pre className="cw-json-preview">{preview}</pre>
      <div className="cw-inline-actions"><button className="cw-btn primary" onClick={() => actions.openPanel({ kind: "test", itemId: item.id })}><Eye size={14} /> 结构校验与预览测试</button></div>
      <div className="cw-inline-issues">{props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}</div>
    </Layout>
  );
}

/* ------------------------------ Dependency 关系工作区 ------------------------------ */
export function DependencyEditor(props: EditorProps) {
  const { item, actions } = props;
  const [selectedNode, setSelectedNode] = useState(DEP_NODES[0].id);
  const [showIssuesOnly, setShowIssuesOnly] = useState(false);
  const [relations, setRelations] = useState<string[]>(item.dependsOn || []);
  const [newRel, setNewRel] = useState(DEP_NODES[0].id);
  useEffect(() => { setRelations(item.dependsOn || []); setSelectedNode(DEP_NODES[0].id); }, [item.id]);
  const node = DEP_NODES.find((n) => n.id === selectedNode) || DEP_NODES[0];
  const nodes = showIssuesOnly ? DEP_NODES.filter((n) => n.status !== "正常") : DEP_NODES;
  const upstream = DEP_EDGES.filter((e) => e.to === selectedNode).map((e) => DEP_NODES.find((n) => n.id === e.from)?.label || e.from);
  const downstream = DEP_EDGES.filter((e) => e.from === selectedNode).map((e) => DEP_NODES.find((n) => n.id === e.to)?.label || e.to);
  const check = () => {
    const missing = DEP_NODES.filter((n) => n.status === "缺失").length;
    const warn = DEP_NODES.filter((n) => n.status === "待检查").length;
    actions.notify(`依赖检查完成：${missing} 个缺失依赖、${warn} 个待检查节点，未发现循环依赖（模拟）`, missing ? "warn" : "success");
  };
  return (
    <Layout {...props}>
      <div className="cw-pane-head"><strong>能力依赖关系图</strong><div className="cw-head-actions">
        <button className={showIssuesOnly ? "cw-btn active tiny" : "cw-btn tiny"} onClick={() => setShowIssuesOnly(!showIssuesOnly)}>{showIssuesOnly ? "仅看异常" : "全部节点"}</button>
        <button className="cw-btn tiny" onClick={check}><ShieldCheck size={12} /> 依赖检查</button>
      </div></div>
      <div className="cw-graph-wrap">
        <svg viewBox="0 0 850 460" className="cw-graph" role="img" aria-label="能力依赖关系图">
          <defs><marker id="cw-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#aab7d4" /></marker></defs>
          {DEP_EDGES.map((e, i) => {
            const a = DEP_NODES.find((n) => n.id === e.from); const b = DEP_NODES.find((n) => n.id === e.to);
            if (!a || !b || !nodes.some((n) => n.id === a.id) || !nodes.some((n) => n.id === b.id)) return null;
            return <g key={i}><line x1={a.x + 130} y1={a.y + 24} x2={b.x} y2={b.y + 24} stroke={e.type === "组合" ? "#8fa8e8" : "#c9d2e4"} strokeWidth="1.6" strokeDasharray={e.type === "引用" ? "5 4" : undefined} markerEnd="url(#cw-arrow)" /><text x={(a.x + 130 + b.x) / 2} y={(a.y + b.y) / 2 + 20} className="cw-edge-label">{e.type}</text></g>;
          })}
          {nodes.map((n) => (
            <g key={n.id} className={`cw-graph-node ${n.status !== "正常" ? n.status === "缺失" ? "missing" : "warn" : ""} ${selectedNode === n.id ? "selected" : ""}`} onClick={() => { setSelectedNode(n.id); actions.notify(`已选中节点：${n.label}`); }}>
              <rect x={n.x} y={n.y} width="130" height="48" rx="9" />
              <text x={n.x + 12} y={n.y + 20} className="cw-node-label">{n.label}</text>
              <text x={n.x + 12} y={n.y + 36} className="cw-node-kind">{n.kind} · {n.status}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="cw-legend bar"><span><i className="ok" />正常</span><span><i className="warn" />待检查</span><span><i className="danger" />缺失依赖</span><span className="cw-legend-note">点击节点查看详情 · 虚线为引用关系</span></div>

      <div className="cw-dep-columns">
        <div className="cw-dep-card"><div className="cw-dep-card-head"><ArrowDownRight size={14} /><strong>上游依赖</strong><span>{upstream.length}</span></div>
          {upstream.length ? upstream.map((u) => <button key={u} className="cw-link-row" onClick={() => actions.notify(`上游节点：${u}（点击查看引用详情）`)}>{u}</button>) : <p className="cw-hint">该节点没有上游依赖。</p>}
        </div>
        <div className="cw-dep-card"><div className="cw-dep-card-head"><ArrowUpRight size={14} /><strong>下游引用</strong><span>{downstream.length}</span></div>
          {downstream.length ? downstream.map((u) => <button key={u} className="cw-link-row" onClick={() => actions.notify(`下游节点：${u}（点击查看引用详情）`)}>{u}</button>) : <p className="cw-hint">该节点没有下游引用。</p>}
        </div>
        <div className="cw-dep-card"><div className="cw-dep-card-head"><CircleHelp size={14} /><strong>选中节点</strong><span className={`cw-status-pill ${node.status === "正常" ? "ok" : "warn"}`}>{node.status}</span></div>
          <p className="cw-dep-node-name">{node.label}</p><small>{KIND_LABEL(node.kind)} · {node.id}</small>
          <button className="cw-btn wide" onClick={() => actions.openPanel({ kind: "impact", itemId: item.id, nodeId: node.id })}><GitBranch size={13} /> 变更影响分析</button>
        </div>
      </div>

      <div className="cw-warn-note"><AlertTriangle size={13} /><span>缺失依赖：<code>分集状态（草稿）</code> 尚未发布，审核依赖链无法完成依赖检查；当前未发现循环依赖。</span><button onClick={() => { actions.goto("context", "context.episode_state"); }}>去处理</button></div>

      <div className="cw-block-head"><div><strong>关系配置</strong><small>调整当前依赖链的上游能力（本地草稿）</small></div></div>
      <div className="cw-relation-list">
        {relations.map((r, idx) => <div className="cw-relation-row" key={`${r}-${idx}`}><Link2 size={13} /><code>{r}</code><span>上游依赖</span><button className="cw-icon-btn" onClick={() => { setRelations(relations.filter((_, n) => n !== idx)); actions.update(item.id, { dependsOn: relations.filter((_, n) => n !== idx) }); actions.notify("已移除依赖关系（草稿）"); }}><Trash2 size={13} /></button></div>)}
        {relations.length === 0 && <p className="cw-hint">尚未配置上游依赖。</p>}
      </div>
      <div className="cw-relation-add"><select className="cw-select" value={newRel} onChange={(e) => setNewRel(e.target.value)}>{DEP_NODES.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select>
        <button className="cw-btn" onClick={() => { const next = [...relations, newRel]; setRelations(next); actions.update(item.id, { dependsOn: next }); actions.notify("已新增依赖关系（草稿）", "success"); }}><Plus size={13} /> 添加依赖</button></div>
      <div className="cw-inline-issues">{props.issues.map((s, i) => <div className="cw-check-issue" key={i}><AlertTriangle size={13} /><span>{s}</span></div>)}</div>
    </Layout>
  );
}

function KIND_LABEL(k: CapabilityKind) {
  return ({ prompt: "Prompt", rule: "Rule", model: "Model", skill: "Skill", context: "Context", dependency: "Dependency" } as Record<CapabilityKind, string>)[k];
}

/* ------------------------------ 通用三栏布局 ------------------------------ */
function Layout(props: EditorProps & { children: ReactNode }) {
  const { item, versions, issues, actions, externalQuery, focusMode, children } = props;
  const kind = item.kind;
  const listItems = props.items.filter((i) => i.kind === kind);
  return (
    <WorkbenchFrame focus={focusMode} className="cw-three-col">
      <ListPane items={listItems} item={item} actions={actions} externalQuery={externalQuery} kind={kind} />
      <section className="cw-pane cw-editor-pane">{children}</section>
      <Inspector item={item} kind={kind} versions={versions} issues={issues} actions={actions} />
    </WorkbenchFrame>
  );
}

/* 保持类型引用，避免 isolatedModules 下未使用导入告警 */
export type { Variable, StructField };
