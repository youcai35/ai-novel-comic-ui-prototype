import { useState } from "react";
import {
  Activity, AlertTriangle, ArrowRight, Boxes, Check, Clock3, Copy,
  FileText, GitBranch, Layers3, Link2, Plus, RefreshCw, Search, ShieldCheck,
  Sparkles, Wand2, Workflow, Zap
} from "lucide-react";
import { LedgerFrame } from "./LedgerFrame";
import type {
  CapabilityActions, CapabilityItem, CapabilityKind, CapabilitySection, ItemStatus,
  NoticeTone, PanelState, Scenario, VersionRecord, ActivityItem
} from "./capabilityData";
import {
  ACTIVITIES, INITIAL_ITEMS, INITIAL_VERSIONS, KIND_META, KIND_ORDER, RUN_RECORDS,
  TODOS, VAR_TYPES, parseConstraint
} from "./capabilityData";
import {
  ContextEditor, DependencyEditor, ModelEditor, PromptEditor, RuleEditor, SkillEditor
} from "./CapabilityEditors";
import { CapabilityDrawer } from "./CapabilityPanels";
import type { NewItemPayload } from "./CapabilityPanels";
import "./CapabilityWorkspace.css";

type WorkspaceTarget = "business" | "capability" | "tasks";
export interface CapabilityWorkspaceProps {
  section: CapabilitySection;
  onSectionChange: (s: CapabilitySection) => void;
  onNavigate: (w: WorkspaceTarget) => void;
  externalQuery?: string;
  scenario?: Scenario;
  onScenarioChange?: (s: Scenario) => void;
}

const INITIAL_SELECTED: Record<CapabilityKind, string> = {
  prompt: "prompt.novel_analysis", rule: "rule.continuity_check", model: "model.text_primary",
  skill: "skill.chapter_split", context: "context.novel_world", dependency: "dep.script_pipeline",
};

const KIND_ICON: Record<CapabilityKind, typeof FileText> = {
  prompt: FileText, rule: ShieldCheck, model: Boxes, skill: Zap, context: Layers3, dependency: Workflow,
};

function isEditorSection(s: CapabilitySection): s is CapabilityKind {
  return s !== "overview" && s !== "diagnostics";
}

export default function CapabilityWorkspace({
  section, onSectionChange, onNavigate, externalQuery = "", scenario = "normal", onScenarioChange,
}: CapabilityWorkspaceProps) {
  const [items, setItems] = useState<CapabilityItem[]>(INITIAL_ITEMS);
  const [versions, setVersions] = useState<Record<string, VersionRecord[]>>(INITIAL_VERSIONS);
  const [selected, setSelected] = useState<Record<CapabilityKind, string>>(INITIAL_SELECTED);
  const [dirty, setDirty] = useState<Record<string, boolean>>({});
  const [issues, setIssues] = useState<Record<string, string[]>>({});
  const setScenario = (next: Scenario) => onScenarioChange?.(next);
  const [panel, setPanel] = useState<PanelState | null>(null);
  const [toast, setToast] = useState<{ msg: string; tone: NoticeTone } | null>(null);
  const [notice, setNotice] = useState<{ msg: string; tone: NoticeTone } | null>(null);
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<ActivityItem[]>(ACTIVITIES);
  const [focusMode, setFocusMode] = useState(false);

  const notify = (msg: string, tone: NoticeTone = "info") => {
    setToast({ msg, tone }); setNotice({ msg, tone });
    window.setTimeout(() => setToast(null), 2800);
  };
  const addActivity = (text: string, targetSection: CapabilitySection, itemId?: string) => {
    setActivities((prev) => [{ id: `AC-${Date.now()}`, text, target: text, time: "刚刚", section: targetSection, itemId }, ...prev].slice(0, 8));
  };
  const openPanel = (p: PanelState) => setPanel(p);
  const closePanel = () => setPanel(null);

  const goto = (next: CapabilitySection, itemId?: string) => {
    if (itemId) {
      const target = items.find((i) => i.id === itemId);
      if (target) setSelected((prev) => ({ ...prev, [target.kind]: target.id }));
    }
    if (next !== section) {
      setLoading(true); window.setTimeout(() => setLoading(false), 320);
      setFocusMode(false);
    }
    onSectionChange(next); closePanel();
  };

  const update = (itemId: string, patch: Partial<CapabilityItem>) => {
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, ...patch } : i));
    setDirty((prev) => ({ ...prev, [itemId]: true }));
  };

  const computeIssues = (it: CapabilityItem): string[] => {
    const p: string[] = [];
    if (!it.name.trim()) p.push("名称不能为空");
    if (!it.identifier.trim()) p.push("能力标识不能为空");
    if (!it.body.trim()) p.push("正文 / 配置说明不能为空");
    if (it.kind === "prompt") {
      const refs = Array.from(it.body.matchAll(/\{\{([a-zA-Z0-9_]+)\}\}/g)).map((m) => m[1]);
      refs.forEach((r) => { if (!(it.variables || []).some((v) => v.name === r)) p.push(`正文引用了未定义变量 {{${r}}}`); });
      const names = new Set<string>();
      (it.variables || []).forEach((v) => {
        if (!/^[a-zA-Z0-9_]+$/.test(v.name)) p.push(`变量名 ${v.name} 只能包含字母、数字与下划线`);
        if (names.has(v.name)) p.push(`变量名 ${v.name} 重复定义`);
        names.add(v.name);
        if (!VAR_TYPES.includes(v.type)) p.push(`变量 ${v.name} 的类型 ${v.type} 不受支持`);
        if (v.type === "Enum" && parseConstraint(v.constraint).enumOptions.length === 0) p.push(`变量 ${v.name} 为 Enum，需在约束中用 / 列出可选项`);
        if (v.required && !v.defaultValue && !v.sample) p.push(`必填变量 ${v.name} 缺少默认值或示例值`);
      });
    }
    if (it.kind === "rule" && (it.conditions || []).length === 0) p.push("规则至少需要一条条件");
    if (it.kind === "model" && (it.params || []).length === 0) p.push("模型配置至少需要一项参数");
    if (it.kind === "skill" && ((it.inputs || []).length === 0 || (it.outputs || []).length === 0)) p.push("技能需要定义输入参数与输出结构");
    if (it.kind === "context" && (it.fields || []).length === 0) p.push("上下文至少需要定义一个字段");
    if (it.kind === "dependency" && (it.dependsOn || []).some((d) => d.includes("episode_state"))) p.push("存在未发布的上游依赖：context.episode_state（草稿）");
    return p;
  };

  const validate = (itemId: string): string[] => {
    const it = items.find((i) => i.id === itemId); if (!it) return [];
    const p = computeIssues(it); setIssues((prev) => ({ ...prev, [itemId]: p }));
    notify(p.length ? `本地校验发现 ${p.length} 项问题，编辑内容已保留` : `本地配置校验通过：${it.name}`, p.length ? "warn" : "success");
    return p;
  };

  const save = (itemId: string) => {
    const it = items.find((i) => i.id === itemId); if (!it) return;
    if (scenario === "forbidden") { notify("权限不足：当前角色无法保存草稿，编辑内容已完整保留", "error"); return; }
    if (scenario === "saveFail") { notify("保存失败：模拟服务不可用，编辑内容已完整保留（未丢失）", "error"); return; }
    if (scenario === "conflict") { notify("编辑冲突：该能力已被其他维护者更新，你的修改保留在本地草稿", "warn"); return; }
    const p = computeIssues(it); setIssues((prev) => ({ ...prev, [itemId]: p }));
    setDirty((prev) => ({ ...prev, [itemId]: false }));
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, updated: "刚刚" } : i));
    addActivity(`保存 ${it.name} 草稿`, it.kind, itemId);
    notify(`草稿已保存${p.length ? `，仍有 ${p.length} 项校验提示` : ""} · 保存不等于发布`, "success");
  };

  const publish = (itemId: string) => {
    const it = items.find((i) => i.id === itemId); if (!it) return;
    const p = computeIssues(it); setIssues((prev) => ({ ...prev, [itemId]: p }));
    if (p.length) { notify(`发布失败：存在 ${p.length} 项配置错误，请先修正；编辑内容已保留`, "error"); return; }
    if (scenario === "forbidden") { notify("权限不足：当前角色无法发布版本，编辑内容已保留", "error"); return; }
    if (scenario === "publishFail") { notify("发布失败：模拟发布服务不可用，编辑内容已完整保留", "error"); return; }
    if (scenario === "conflict") { notify("发布失败：检测到编辑冲突，请先刷新后重试，编辑内容已保留", "warn"); return; }
    const list = versions[itemId] || [];
    const label = `v${list.filter((v) => v.immutable).length + 1}.0`;
    const rec: VersionRecord = { id: `${itemId}@${label}`, label, note: "原型中发布的不可变版本", author: "工作空间用户", time: "刚刚", immutable: true, body: it.body, refs: 0 };
    setVersions((prev) => ({ ...prev, [itemId]: [list[0], rec, ...list.slice(1)].filter(Boolean) }));
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, version: label, status: "正常" as ItemStatus, updated: "刚刚" } : i));
    setDirty((prev) => ({ ...prev, [itemId]: false }));
    addActivity(`发布 ${it.name} ${label}`, it.kind, itemId);
    notify(`已发布 ${label}（不可变版本）· 不会自动替换业务项目已有引用`, "success");
  };

  const duplicate = (itemId: string) => {
    const it = items.find((i) => i.id === itemId); if (!it) return;
    const id = `${it.id}_copy_${Date.now()}`;
    const copy: CapabilityItem = { ...it, id, name: `${it.name}（副本）`, identifier: `${it.identifier}_copy`, status: "草稿", version: "v0.1", refs: 0, updated: "刚刚", owner: "工作空间用户", tags: [...it.tags, "副本"] };
    setItems((prev) => [...prev, copy]);
    setSelected((prev) => ({ ...prev, [it.kind]: id }));
    setVersions((prev) => ({ ...prev, [id]: [{ id: `${id}@draft`, label: "当前草稿", note: "从已有能力复制", author: "工作空间用户", time: "刚刚", immutable: false, body: copy.body, refs: 0 }] }));
    addActivity(`复制生成 ${copy.name} 草稿`, it.kind, id);
    notify(`已复制为草稿「${copy.name}」，未发布`, "success");
  };

  const create = (kind: CapabilityKind) => openPanel({ kind: "new", targetKind: kind });
  const onCreate = (kind: CapabilityKind, payload: NewItemPayload) => {
    const id = `${kind}.${payload.identifier.replace(/[^a-zA-Z0-9_.]/g, "_")}`;
    const item: CapabilityItem = {
      id, kind, name: payload.name, identifier: payload.identifier, description: payload.description,
      scene: payload.scene, status: "草稿", version: "v0.1", updated: "刚刚", owner: "工作空间用户",
      category: payload.category, refs: 0, tags: ["新建"],
      body: `【${payload.name}】\n请在此填写 ${KIND_META[kind].label} 的配置内容（模拟草稿）。`,
      variables: kind === "prompt" ? [] : undefined,
      conditions: kind === "rule" ? [] : undefined, facts: kind === "rule" ? [] : undefined,
      params: kind === "model" || kind === "skill" ? [] : undefined,
      enabled: kind === "model" ? true : undefined, credential: kind === "model" ? "cred://not-configured" : undefined,
      inputs: kind === "skill" ? [] : undefined, outputs: kind === "skill" ? [] : undefined,
      fields: kind === "context" ? [] : undefined,
      dependsOn: kind === "dependency" ? [] : undefined, usedBy: [],
    };
    setItems((prev) => [...prev, item]);
    setSelected((prev) => ({ ...prev, [kind]: id }));
    setVersions((prev) => ({ ...prev, [id]: [{ id: `${id}@draft`, label: "当前草稿", note: "新建草稿", author: "工作空间用户", time: "刚刚", immutable: false, body: item.body, refs: 0 }] }));
    addActivity(`新建 ${payload.name} 草稿`, kind, id);
    onSectionChange(kind);
    notify(`已创建「${payload.name}」草稿 · 未发布、未被引用`, "success");
  };

  const toggleEnabled = (itemId: string) => {
    const it = items.find((i) => i.id === itemId); if (!it) return;
    const next = !it.enabled;
    update(itemId, { enabled: next, status: next ? "正常" as ItemStatus : "已停用" as ItemStatus });
    notify(`${it.name} 已${next ? "启用" : "停用"}${it.refs > 0 ? ` · 存在 ${it.refs} 处引用，下游可能受影响` : ""}`, it.refs > 0 && !next ? "warn" : "success");
  };

  const toggleArchive = (itemId: string) => {
    const it = items.find((i) => i.id === itemId); if (!it) return;
    if (it.status === "已归档") { update(itemId, { status: "草稿" }); notify(`${it.name} 已恢复为草稿`, "success"); return; }
    if (it.refs > 0) { notify(`归档前检查：${it.name} 存在 ${it.refs} 处引用，已打开引用关系供确认`, "warn"); openPanel({ kind: "references", itemId }); return; }
    update(itemId, { status: "已归档" as ItemStatus }); notify(`${it.name} 已归档（无引用影响）`, "success");
  };

  const actions: CapabilityActions = {
    notify, update, save, validate, publish, duplicate, create, toggleEnabled, toggleArchive,
    openPanel, goto, scenario, setScenario,
  };

  const editorSection = isEditorSection(section);
  const currentItem = editorSection ? items.find((i) => i.id === selected[section]) || items.find((i) => i.kind === section) : undefined;
  const editorProps = currentItem ? {
    items, item: currentItem, versions: versions[currentItem.id] || [], issues: issues[currentItem.id] || [],
    actions, dirty: !!dirty[currentItem.id], externalQuery, focusMode, setFocusMode,
  } : null;

  const renderEditor = () => {
    if (!editorProps || !editorSection) return null;
    switch (section) {
      case "prompt": return <PromptEditor {...editorProps} />;
      case "rule": return <RuleEditor {...editorProps} />;
      case "model": return <ModelEditor {...editorProps} />;
      case "skill": return <SkillEditor {...editorProps} />;
      case "context": return <ContextEditor {...editorProps} />;
      case "dependency": return <DependencyEditor {...editorProps} />;
      default: return null;
    }
  };

  return (
    <div className="cw-root">
      {notice && <div className={`cw-notice ${notice.tone}`}><span>{notice.tone === "error" ? <AlertTriangle size={14} /> : notice.tone === "success" ? <Check size={14} /> : notice.tone === "warn" ? <ShieldCheck size={14} /> : <Sparkles size={14} />}{notice.msg}</span><button onClick={() => setNotice(null)} aria-label="关闭提示">×</button></div>}

      {editorSection && currentItem && (
        <div className="cw-actionbar">
          <div className="cw-actionbar-left">
            <strong>{currentItem.name}</strong>
            <span className={`cw-status-pill ${currentItem.status === "正常" ? "ok" : currentItem.status === "待检查" ? "warn" : "draft"}`}>{currentItem.status}</span>
            <span className="cw-meta">{currentItem.version} · {currentItem.refs} 处引用 · {currentItem.updated}</span>
            {dirty[currentItem.id] && <span className="cw-dirty">● 未保存</span>}
          </div>
          <div className="cw-actionbar-right">
            <button className="cw-btn" onClick={() => save(currentItem.id)}>保存草稿</button>
            <button className="cw-btn" onClick={() => validate(currentItem.id)}>校验</button>
            <button className="cw-btn" onClick={() => openPanel({ kind: "test", itemId: currentItem.id })}>测试</button>
            <button className="cw-btn" onClick={() => openPanel({ kind: "versions", itemId: currentItem.id })}>历史版本</button>
            <button className="cw-btn" onClick={() => openPanel({ kind: "references", itemId: currentItem.id })}>引用关系</button>
            <button className="cw-btn" onClick={() => duplicate(currentItem.id)}>复制</button>
            <button className="cw-btn" onClick={() => toggleEnabled(currentItem.id)}>{currentItem.enabled ? "停用" : "启用"}</button>
            <button className="cw-btn" onClick={() => toggleArchive(currentItem.id)}>{currentItem.status === "已归档" ? "恢复" : "归档"}</button>
            <button className="cw-btn primary" onClick={() => publish(currentItem.id)}>发布版本</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="cw-skeleton"><div className="cw-skeleton-bar wide" /><div className="cw-skeleton-grid">{[1, 2, 3].map((n) => <div key={n} className="cw-skeleton-card" />)}</div><p>正在加载模拟数据…</p></div>
      ) : (
        <div className="cw-body">
          {section === "overview" && <Overview items={items} versions={versions} activities={activities} actions={actions} externalQuery={externalQuery} />}
          {section === "diagnostics" && <Diagnostics actions={actions} onNavigate={onNavigate} />}
          {editorSection && renderEditor()}
        </div>
      )}

      <div className="cw-footnote">
        <div><strong>模拟数据说明</strong><p>本页所有能力、版本、引用、运行记录与测试结果均为本地内存数据，刷新后重置。</p></div>
        <div><strong>未接入的真实能力</strong><p>真实模型与 Provider 调用、API / 数据库 / Worker / MinIO、权限与审计、历史任务服务、发布流水线。</p></div>
        <div><strong>版本原则</strong><p>草稿可改 → 校验与测试 → 发布不可变版本 → 业务方明确选择版本；发布不自动替换已有引用。</p></div>
      </div>

      {toast && <div className={`cw-toast ${toast.tone}`} role="status">{toast.msg}<button onClick={() => setToast(null)}>×</button></div>}
      {panel && <CapabilityDrawer panel={panel} items={items} versions={versions} actions={actions} close={closePanel} onNavigate={onNavigate} onCreate={onCreate} />}
    </div>
  );
}

/* ------------------------------ 能力总览 ------------------------------ */
function Overview({ items, versions, activities, actions, externalQuery }: {
  items: CapabilityItem[]; versions: Record<string, VersionRecord[]>; activities: ActivityItem[];
  actions: CapabilityActions; externalQuery: string;
}) {
  const [filter, setFilter] = useState("全部");
  const q = externalQuery.trim().toLowerCase();
  const published = Object.values(versions).flat().filter((v) => v.immutable).length;
  const drafts = items.filter((i) => i.status === "草稿").length;
  const running = RUN_RECORDS.filter((r) => r.status === "运行中" || r.status === "等待处理").length;
  const cards = KIND_ORDER.map((k) => {
    const group = items.filter((i) => i.kind === k);
    return { kind: k, meta: KIND_META[k], total: group.length,
      ok: group.filter((i) => i.status === "正常").length,
      draft: group.filter((i) => i.status === "草稿").length,
      warn: group.filter((i) => i.status === "待检查" || i.status === "已停用" || i.status === "已归档").length,
      refs: group.reduce((s, i) => s + i.refs, 0) };
  }).filter((c) => !q || `${c.meta.label} ${c.meta.desc}`.toLowerCase().includes(q));

  return (
    <>
      <div className="cw-overview-hero">
        <div><h2>能力目录</h2><p>使用顶栏搜索定位能力类型，点击进入管理页。</p></div>
        <div className="cw-hero-tools">
          <button className="cw-btn primary" onClick={() => actions.openPanel({ kind: "new", targetKind: "prompt" })}><Plus size={14} /> 新建能力</button>
        </div>
      </div>

      <div className="cw-stat-grid">
        {[
          ["能力总数", items.length, "六类能力配置"], ["已发布版本", published, "不可变版本"],
          ["草稿待处理", drafts, "尚未发布的变更"], ["运行 / 等待", running, "能力验证与诊断"],
        ].map(([label, value, sub]) => <div className="cw-stat-card" key={String(label)}><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>)}
      </div>

      <div className="cw-section-head"><div><h2>能力目录</h2><p>桌面三列两行 · 中屏两列 · 手机单列</p></div>
        <div className="cw-chip-row compact">{["全部", ...KIND_ORDER.map((k) => KIND_META[k].label)].map((f) => <button key={f} className={filter === f ? "cw-chip active" : "cw-chip"} onClick={() => setFilter(f)}>{f}</button>)}</div>
      </div>
      <div className="cw-card-grid">
        {cards.filter((c) => filter === "全部" || c.meta.label === filter).map((c) => {
          const Icon = KIND_ICON[c.kind];
          return (
            <article className="cw-cap-card" key={c.kind}>
              <div className="cw-cap-card-top"><span className="cw-cap-icon"><Icon size={19} /></span><div><strong>{c.meta.label}</strong><small>{c.meta.desc}</small></div></div>
              <div className="cw-cap-count"><strong>{c.total}</strong><span>{c.meta.unit}</span><em>{c.refs} 处引用</em></div>
              <div className="cw-status-bar"><span><i className="ok" />正常 {c.ok}</span><span><i className="warn" />待检查 {c.warn}</span><span><i className="draft" />草稿 {c.draft}</span></div>
              <button className="cw-card-entry" onClick={() => actions.goto(c.kind)}>进入管理 <ArrowRight size={14} /></button>
            </article>
          );
        })}
        {cards.filter((c) => filter === "全部" || c.meta.label === filter).length === 0 && <div className="cw-empty"><Search size={22} /><strong>没有匹配的能力类型</strong><p>试试清空搜索或切换筛选</p><button className="cw-btn" onClick={() => setFilter("全部")}>清空筛选</button></div>}
      </div>

      <div className="cw-overview-columns">
        <section className="cw-panel"><div className="cw-panel-head"><div><h3>待处理事项</h3><p>需要关注的配置与异常</p></div><span className="cw-count">{TODOS.length}</span></div>
          {TODOS.map((t) => <button className={`cw-todo-row ${t.tone}`} key={t.id} onClick={() => actions.goto(t.section, t.itemId)}><span className="cw-todo-dot" /><span>{t.text}</span><ArrowRight size={14} /></button>)}
        </section>
        <section className="cw-panel"><div className="cw-panel-head"><div><h3>最近维护活动</h3><p>草稿、发布与配置变更</p></div><button className="cw-btn tiny" onClick={() => actions.notify("已展示全部维护活动（模拟）")}>查看全部</button></div>
          {activities.slice(0, 5).map((a) => <button className="cw-activity-row" key={a.id} onClick={() => actions.openPanel({ kind: "detail", itemId: a.itemId })}><Clock3 size={14} /><span><strong>{a.text}</strong><small>{a.target}</small></span><em>{a.time}</em></button>)}
        </section>
      </div>

      <button className="cw-diagnostics-entry" onClick={() => actions.goto("diagnostics")}><Activity size={19} /><span><strong>运行与诊断</strong><small>独立导航入口，不属于六张能力卡片 · 查看运行记录、失败原因与关联版本</small></span><ArrowRight size={17} /></button>

      <div className="cw-rule-panel"><div className="cw-rule-panel-head"><GitBranch size={16} /><strong>统一版本与发布机制</strong><button className="cw-btn tiny" onClick={() => actions.openPanel({ kind: "status" })}>查看状态反馈</button></div>
        <div className="cw-rule-grid">
          {["编辑草稿（可修改）", "校验与测试（发布前检查）", "发布正式版本（不可变）", "业务使用与引用（明确选择版本）"].map((s, i) => <div className="cw-rule-step" key={s}><span>{String(i + 1).padStart(2, "0")}</span><strong>{s}</strong>{i < 3 && <ArrowRight size={14} />}</div>)}
        </div>
        <p>发布新版本不自动替换业务项目已有引用；历史任务保留实际使用的能力版本；回退需基于历史版本创建新草稿再发布。</p>
      </div>
    </>
  );
}

/* ------------------------------ 运行与诊断 ------------------------------ */
function Diagnostics({ actions, onNavigate }: { actions: CapabilityActions; onNavigate: (w: WorkspaceTarget) => void }) {
  const [type, setType] = useState("全部");
  const [status, setStatus] = useState("全部");
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState("时间");
  const [busy, setBusy] = useState(false);
  const filtered = RUN_RECORDS.filter((r) =>
    (type === "全部" || r.type === type) && (status === "全部" || r.status === status) &&
    (!term.trim() || `${r.name} ${r.ability} ${r.task}`.toLowerCase().includes(term.trim().toLowerCase()))
  ).sort((a, b) => sort === "状态" ? a.status.localeCompare(b.status) : b.id.localeCompare(a.id));
  const failed = RUN_RECORDS.filter((r) => r.status === "失败").length;
  const validation = RUN_RECORDS.filter((r) => r.type === "能力验证").length;
  return (
    <LedgerFrame
      statsClassName="cw-stat-grid"
      stats={[["运行记录", RUN_RECORDS.length, "近期能力侧记录"], ["能力验证任务", validation, "本地校验与测试"], ["业务生产任务", RUN_RECORDS.length - validation, "由任务中心统一追踪"], ["失败记录", failed, "需要查看错误原因"]].map(([a, b, c]) => <div className="cw-stat-card" key={String(a)}><span>{a}</span><strong>{b}</strong><small>{c}</small></div>)}
      toolbar={
        <div className="cw-diag-toolbar">
          <div className="cw-chip-row compact">{["全部", "能力验证", "业务生产"].map((t) => <button key={t} className={type === t ? "cw-chip active" : "cw-chip"} onClick={() => setType(t)}>{t}</button>)}</div>
          <label className="cw-input-icon"><Search size={14} /><input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="搜索任务或能力" /></label>
          <select className="cw-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="按状态筛选">{["全部", "成功", "失败", "运行中", "等待处理"].map((s) => <option key={s}>{s}</option>)}</select>
          <select className="cw-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="排序方式">{["时间", "状态"].map((s) => <option key={s}>{s}</option>)}</select>
          <button className="cw-btn" onClick={() => { setBusy(true); window.setTimeout(() => { setBusy(false); actions.notify("运行记录已刷新（模拟）", "success"); }, 600); }}><RefreshCw size={13} /> 刷新</button>
          <button className="cw-btn primary" onClick={() => onNavigate("tasks")}>前往平台任务中心 <ArrowRight size={13} /></button>
        </div>
      }
      footer={
        <>
          <div className="cw-warn-note"><AlertTriangle size={13} />页面区分能力验证任务与业务生产任务；统一任务追踪入口仍是平台级任务中心。所有运行记录为模拟数据。</div>
          <div className="cw-inline-actions"><button className="cw-btn" onClick={() => actions.openPanel({ kind: "status" })}><ShieldCheck size={14} /> 查看状态反馈说明</button><button className="cw-btn" onClick={() => actions.openPanel({ kind: "run", runId: RUN_RECORDS[0].id })}><Wand2 size={14} /> 查看最近失败详情</button></div>
        </>
      }
    >
      {busy ? <div className="cw-skeleton"><div className="cw-skeleton-bar wide" /><div className="cw-skeleton-bar" /><div className="cw-skeleton-bar short" /><p>正在加载运行记录…</p></div> : (
        <>
          <table className="cw-run-table"><thead><tr><th>运行记录</th><th>任务类型</th><th>状态</th><th>关联能力</th><th>关联版本</th><th>关联任务</th><th>时间</th><th /></tr></thead>
            <tbody>{filtered.map((r) => <tr key={r.id}>
              <td><strong>{r.name}</strong><small>{r.id}</small></td>
              <td><span className="cw-tag">{r.type}</span></td>
              <td><span className={`cw-state ${r.status === "成功" ? "ok" : r.status === "失败" ? "danger" : "warn"}`}><i />{r.status}</span></td>
              <td className="mono">{r.ability}</td><td>{r.version}</td><td className="mono">{r.task}</td><td>{r.time}</td>
              <td><button className="cw-text-btn" onClick={() => actions.openPanel({ kind: "run", runId: r.id })}>查看详情</button></td>
            </tr>)}</tbody></table>
          {filtered.length === 0 && <div className="cw-empty"><Search size={22} /><strong>没有匹配的运行记录</strong><p>清空搜索或切换筛选条件</p><button className="cw-btn" onClick={() => { setTerm(""); setType("全部"); setStatus("全部"); }}>清空筛选</button></div>}
        </>
      )}
    </LedgerFrame>
  );
}
