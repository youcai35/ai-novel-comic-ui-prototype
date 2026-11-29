import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Check, CircleAlert, History, Play, Plus, Save, Search, ShieldCheck, X } from "lucide-react";
import "./RuleWorkspace.css";

type RuleStatus = "已发布" | "草稿" | "待配置";
type RuleVersion = { version: string; status: string; date: string; summary: string };
type Rule = {
  id: string;
  name: string;
  stage: string;
  description: string;
  requirement: string;
  checkField: string;
  expectedValue: string;
  failureMessage: string;
  status: RuleStatus;
  version: string;
  updated: string;
  versions: RuleVersion[];
};

const stageOptions = ["原著理解", "改编规划", "剧本创作", "视觉资产", "分镜生产", "视觉生成", "审核交付"];

const initialRules: Rule[] = [
  {
    id: "rule.scene-type", name: "场景类型匹配检查", stage: "剧本创作",
    description: "确保场景类型符合创作设定。",
    requirement: "场景类型必须符合当前场景设定。",
    checkField: "场景类型", expectedValue: "室内",
    failureMessage: "场景类型与设定不一致，请检查场景信息。",
    status: "已发布", version: "V1.2", updated: "今天 09:20",
    versions: [
      { version: "V1.2", status: "当前发布", date: "今天 09:20", summary: "优化不通过提示" },
      { version: "V1.1", status: "历史版本", date: "11 月 27 日", summary: "调整检查说明" },
      { version: "V1.0", status: "历史版本", date: "11 月 24 日", summary: "首次发布" },
    ],
  },
  {
    id: "rule.scene-number", name: "场景编号唯一性检查", stage: "剧本创作",
    description: "检查当前剧本中的场景编号是否重复。",
    requirement: "场景编号不能重复。",
    checkField: "", expectedValue: "",
    failureMessage: "发现重复的场景编号，请检查并修改。",
    status: "待配置", version: "草稿", updated: "今天 08:45", versions: [],
  },
  {
    id: "rule.scene-description", name: "场景描述完整性检查", stage: "剧本创作",
    description: "检查每个场景是否填写了必要的场景描述。",
    requirement: "每个场景都必须填写场景描述。",
    checkField: "", expectedValue: "",
    failureMessage: "部分场景缺少描述，请补充场景内容。",
    status: "待配置", version: "草稿", updated: "昨天 16:30", versions: [],
  },
  {
    id: "rule.character-reference", name: "人物引用有效性检查", stage: "分镜生产",
    description: "检查分镜引用的人物是否存在于项目人物资料中。",
    requirement: "分镜引用的人物必须存在于项目人物资料中。",
    checkField: "", expectedValue: "",
    failureMessage: "发现未登记的人物引用，请先确认项目人物资料。",
    status: "待配置", version: "草稿", updated: "11 月 27 日", versions: [],
  },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="rw-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) {
  return <div className="rw-section-heading"><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></div>;
}

export default function RuleWorkspace() {
  const [rules, setRules] = useState(initialRules);
  const [selectedId, setSelectedId] = useState(initialRules[0].id);
  const [page, setPage] = useState<"list" | "edit" | "versions">("list");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("全部阶段");
  const [statusFilter, setStatusFilter] = useState("全部状态");
  const [draft, setDraft] = useState<Rule>(initialRules[0]);
  const [notice, setNotice] = useState("面向业务人员配置质量检查要求；当前原型使用模拟数据，不连接后端。");
  const [tested, setTested] = useState(false);

  const selected = rules.find((rule) => rule.id === selectedId) || rules[0];
  const filtered = useMemo(() => rules.filter((rule) => {
    const matchesSearch = (rule.name + rule.description + rule.requirement).toLowerCase().includes(search.toLowerCase());
    const matchesStage = stageFilter === "全部阶段" || rule.stage === stageFilter;
    const matchesStatus = statusFilter === "全部状态" || rule.status === statusFilter;
    return matchesSearch && matchesStage && matchesStatus;
  }), [rules, search, stageFilter, statusFilter]);

  const isRunnable = Boolean(draft.checkField.trim() && draft.expectedValue.trim());
  const openEdit = (rule: Rule) => {
    setSelectedId(rule.id);
    setDraft({ ...rule });
    setTested(false);
    setPage("edit");
  };

  const updateDraft = (key: keyof Rule, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setTested(false);
  };

  const createRule = () => {
    const next: Rule = {
      id: `rule.${Date.now()}`, name: "新建质量检查规则", stage: "剧本创作",
      description: "", requirement: "", checkField: "", expectedValue: "",
      failureMessage: "", status: "草稿", version: "草稿", updated: "刚刚", versions: [],
    };
    setRules((current) => [next, ...current]);
    setSelectedId(next.id);
    setDraft(next);
    setTested(false);
    setPage("edit");
    setNotice("已创建本地草稿。先描述质量要求，再配置当前引擎支持的检查方式。");
  };

  const saveDraft = () => {
    if (!draft.name.trim()) {
      setNotice("请先填写规则名称。");
      return;
    }
    const saved: Rule = { ...draft, status: isRunnable ? "草稿" : "待配置", version: draft.version === "草稿" ? "草稿" : draft.version, updated: "刚刚" };
    setRules((current) => current.map((rule) => rule.id === saved.id ? saved : rule));
    setDraft(saved);
    setNotice(isRunnable ? "草稿已保存在当前原型状态中。" : "业务要求已保留为待配置草稿；补齐可执行的检查条件后才能发布。");
  };

  const publish = () => {
    if (!draft.name.trim() || !draft.requirement.trim() || !draft.failureMessage.trim()) {
      setNotice("请完善规则名称、质量检查要求和不通过提示。");
      return;
    }
    if (!isRunnable) {
      setNotice("当前要求尚未映射为可执行检查。现有引擎仅支持指定值匹配，暂不能发布这条规则。");
      return;
    }
    const old = rules.find((rule) => rule.id === draft.id);
    const currentVersion = old?.version.match(/^V(\d+)\.(\d+)$/);
    const nextVersion = currentVersion ? `V${currentVersion[1]}.${Number(currentVersion[2]) + 1}` : "V1.0";
    const versionRecord: RuleVersion = { version: nextVersion, status: "当前发布", date: "刚刚", summary: "发布新的规则版本" };
    const versions = [versionRecord, ...(old?.versions || []).map((version) => ({ ...version, status: "历史版本" }))];
    const published: Rule = { ...draft, status: "已发布", version: nextVersion, updated: "刚刚", versions };
    setRules((current) => current.map((rule) => rule.id === published.id ? published : rule));
    setDraft(published);
    setNotice(`已在原型中模拟发布 ${nextVersion}；实际发布行为以正式系统为准。`);
  };

  const runTest = () => {
    if (!isRunnable) {
      setTested(true);
      setNotice("这条业务要求尚未配置为当前引擎可执行的检查，不能运行测试。");
      return;
    }
    setTested(true);
    setNotice("示例检查已完成。结果为原型模拟，不代表已调用后端规则引擎。");
  };

  const testPassed = draft.expectedValue.trim().toLowerCase() === "室内";
  const testIssue = testPassed
    ? `示例数据中的「${draft.checkField}」与预期值「${draft.expectedValue}」一致。`
    : `示例数据中的「${draft.checkField}」与预期值「${draft.expectedValue}」不一致。`;

  if (page === "list") {
    return (
      <div className="rw-root">
        <div className="rw-notice"><span><Check size={14} />{notice}</span><button onClick={() => setNotice("")} aria-label="关闭提示"><X size={14} /></button></div>
        <header className="rw-header">
          <div><div className="rw-eyebrow">CAPABILITY WORKSPACE / RULE</div><h2>质量规则管理与配置</h2><p>面向业务人员定义质量要求，并明确每条规则当前是否可以执行。</p></div>
          <button className="rw-primary" onClick={createRule}><Plus size={15} />新建规则</button>
        </header>
        <div className="rw-stats">
          <div><small>全部规则</small><strong>{rules.length}</strong><span>已定义的质量要求</span></div>
          <div><small>已发布</small><strong>{rules.filter((rule) => rule.status === "已发布").length}</strong><span>可供业务流程引用</span></div>
          <div><small>待配置</small><strong>{rules.filter((rule) => rule.status === "待配置" || rule.status === "草稿").length}</strong><span>等待补充执行条件</span></div>
        </div>
        <section className="rw-list-panel">
          <div className="rw-list-toolbar">
            <div><h3>规则列表</h3><p>先表达业务要求，再配置系统能够执行的检查方式。</p></div>
            <div className="rw-filters">
              <label className="rw-search"><Search size={14}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索规则名称或要求"/></label>
              <select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}><option>全部阶段</option>{stageOptions.map((stage) => <option key={stage}>{stage}</option>)}</select>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部状态</option><option>已发布</option><option>草稿</option><option>待配置</option></select>
            </div>
          </div>
          <div className="rw-table-wrap">
            <table className="rw-table">
              <thead><tr><th>规则名称</th><th>所属阶段</th><th>质量检查要求</th><th>执行状态</th><th>版本</th><th>最近更新</th><th></th></tr></thead>
              <tbody>{filtered.map((rule) => <tr key={rule.id}>
                <td><strong>{rule.name}</strong><small>{rule.description || "尚未填写用途说明"}</small></td>
                <td><span className="rw-stage">{rule.stage}</span></td>
                <td className="rw-requirement-cell">{rule.requirement || "尚未填写"}</td>
                <td><span className={rule.status === "已发布" ? "rw-status published" : rule.status === "待配置" ? "rw-status pending" : "rw-status draft"}>{rule.status === "待配置" ? "待配置执行方式" : rule.status}</span></td>
                <td>{rule.version}</td><td>{rule.updated}</td>
                <td><div className="rw-row-actions"><button onClick={() => openEdit(rule)}>编辑</button><button onClick={() => { setSelectedId(rule.id); setPage("versions"); }}>版本</button></div></td>
              </tr>)}</tbody>
            </table>
            {filtered.length === 0 && <div className="rw-empty">没有找到符合条件的规则。</div>}
          </div>
        </section>
        <div className="rw-boundary"><ShieldCheck size={15}/><span><strong>职责边界</strong> Rule 负责确定性检查；剧情合理性、人物性格和画面审美等语义判断由 AI 审核处理。检查结果不直接决定任务重试或失败。</span></div>
      </div>
    );
  }

  if (page === "versions") {
    return (
      <div className="rw-root">
        <div className="rw-notice"><span><History size={14}/>{notice}</span><button onClick={() => setNotice("")} aria-label="关闭提示"><X size={14}/></button></div>
        <div className="rw-back"><button onClick={() => setPage("list")}><ArrowLeft size={15}/>返回规则列表</button><span>规则版本</span></div>
        <header className="rw-header compact"><div><div className="rw-eyebrow">RULE VERSIONS</div><h2>{selected.name}</h2><p>{selected.stage} · {selected.description}</p></div><span className={selected.status === "已发布" ? "rw-status published" : "rw-status draft"}>{selected.status} · {selected.version}</span></header>
        <section className="rw-version-panel"><div className="rw-panel-title"><div><h3>版本记录</h3><p>发布后的规则版本保留历史记录，便于追溯。</p></div><span>{selected.versions.length} 个版本</span></div>
          {selected.versions.length ? <div className="rw-version-list">{selected.versions.map((version) => <article key={version.version}><div className="rw-version-icon"><History size={15}/></div><div className="rw-version-main"><strong>{version.version}</strong><small>{version.date} · {version.status}</small><p>{version.summary}</p></div>{version.status === "当前发布" && <span className="rw-current">当前版本</span>}</article>)}</div> : <div className="rw-empty">这条规则还没有发布版本。</div>}
        </section>
      </div>
    );
  }

  return (
    <div className="rw-root">
      <div className="rw-notice"><span><Check size={14}/>{notice}</span><button onClick={() => setNotice("")} aria-label="关闭提示"><X size={14}/></button></div>
      <div className="rw-back"><button onClick={() => setPage("list")}><ArrowLeft size={15}/>返回规则列表</button><span>规则编辑</span></div>
      <header className="rw-header compact"><div><div className="rw-eyebrow">RULE CONFIGURATION</div><h2>{draft.name || "新建质量检查规则"}</h2><p>用业务语言定义要求，再将其配置为可执行的检查。</p></div><span className={draft.status === "已发布" ? "rw-status published" : draft.status === "待配置" ? "rw-status pending" : "rw-status draft"}>{draft.status} · {draft.version}</span></header>
      <div className="rw-editor-layout">
        <main className="rw-editor-panel">
          <section className="rw-form-section">
            <SectionHeading number="01" title="基本信息" description="为规则命名，并选择它适用的业务阶段。"/>
            <div className="rw-form-grid">
              <Field label="规则名称"><input value={draft.name} onChange={(event) => updateDraft("name", event.target.value)}/></Field>
              <Field label="所属业务阶段"><select value={draft.stage} onChange={(event) => updateDraft("stage", event.target.value)}>{stageOptions.map((stage) => <option key={stage}>{stage}</option>)}</select></Field>
              <Field label="用途说明" hint="简要说明这条规则用于保障什么。"><textarea value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} placeholder="例如：确保剧本中的场景信息符合项目要求。"/></Field>
            </div>
          </section>

          <section className="rw-form-section">
            <SectionHeading number="02" title="质量检查要求" description="先用日常业务语言描述希望检查的问题，不需要了解规则引擎。"/>
            <Field label="你希望检查什么？" hint="描述业务目标即可。系统不会因为填写了文字就假定它已经可以执行。">
              <textarea className="rw-requirement-input" rows={4} value={draft.requirement} onChange={(event) => updateDraft("requirement", event.target.value)} placeholder={"例如：\n场景编号不能重复。\n每个场景都必须填写场景描述。\n分镜引用的人物必须存在于项目人物资料中。"} />
            </Field>
            <Field label="检查不通过时，如何提示用户？" hint="给出清楚、可操作的修改建议。">
              <textarea value={draft.failureMessage} onChange={(event) => updateDraft("failureMessage", event.target.value)} placeholder="例如：发现重复的场景编号，请检查并修改。"/>
            </Field>
          </section>

          <section className="rw-form-section">
            <SectionHeading number="03" title="执行方式" description="系统只提供当前规则引擎确实支持的检查能力。"/>
            <div className="rw-capability-card">
              <div className="rw-capability-card-head"><div><span className="rw-capability-icon"><Check size={14}/></span><div><strong>指定值匹配</strong><small>检查某项数据是否等于设定值</small></div></div><span className="rw-status published">当前支持</span></div>
              <div className="rw-execution-grid">
                <Field label="检查数据项" hint="填写业务人员能够识别的数据名称。"><input value={draft.checkField} onChange={(event) => updateDraft("checkField", event.target.value)} placeholder="例如：场景类型"/></Field>
                <Field label="符合要求的值"><input value={draft.expectedValue} onChange={(event) => updateDraft("expectedValue", event.target.value)} placeholder="例如：室内"/></Field>
              </div>
              <div className="rw-rule-preview"><span>检查方式预览</span><strong>{draft.checkField.trim() && draft.expectedValue.trim() ? `检查「${draft.checkField}」是否等于「${draft.expectedValue}」。` : "填写检查数据项和符合要求的值后，这里会显示实际检查方式。"}</strong></div>
            </div>
            <div className="rw-capability-boundary">
              <CircleAlert size={15}/>
              <div><strong>其他质量要求暂不支持直接执行</strong><p>例如唯一性、必填和引用有效性检查。可以先保留业务要求，但在对应检查能力实现前，不能作为可执行规则发布。</p></div>
            </div>
            {!isRunnable && <div className="rw-pending-note"><CircleAlert size={14}/><span>当前规则尚未配置成可执行的指定值匹配检查。补齐上方两项后，才可以测试和发布。</span></div>}
          </section>

          <section className="rw-form-section rw-test-section">
            <SectionHeading number="04" title="规则测试" description="验证当前配置是否能够按预期执行；测试不会修改业务内容。"/>
            <div className="rw-test-card">
              <div className="rw-test-intro"><div><strong>指定值匹配测试</strong><small>使用原型内置示例数据 · 不调用真实后端</small></div><button className="rw-secondary" onClick={runTest} disabled={!isRunnable}><Play size={14}/>运行测试</button></div>
              {!tested ? <div className="rw-test-placeholder">{isRunnable ? "运行测试后，这里会展示检查结果和具体原因。" : "请先完成执行方式配置，再运行测试。"}</div> : !isRunnable ? <div className="rw-pending-note"><CircleAlert size={14}/><span>当前业务要求尚未映射为可执行检查。</span></div> : <div className="rw-test-result"><div className="rw-test-result-head"><span className={testPassed ? "rw-test-pass" : "rw-test-fail"}>{testPassed ? "示例检查通过" : "示例检查未通过"}</span><small>原型模拟结果</small></div><div className="rw-test-detail"><span>{draft.checkField} · 等于 · {draft.expectedValue}</span><strong>{testIssue}</strong></div>{!testPassed && <p><CircleAlert size={14}/>{draft.failureMessage || "请检查配置值。"}</p>}</div>}
            </div>
          </section>
          <footer className="rw-editor-actions"><span>规则编辑与测试仅为原型交互；发布状态不会写入真实服务。</span><button className="rw-secondary" onClick={saveDraft}><Save size={14}/>保存草稿</button><button className="rw-primary" onClick={publish} disabled={!isRunnable}><Check size={14}/>发布规则</button></footer>
        </main>

        <aside className="rw-side-panel">
          <div><ShieldCheck size={18}/><strong>规则配置说明</strong></div>
          <p>Rule 是面向业务人员的质量检查规则配置工具。</p>
          <ul><li>先描述业务质量要求</li><li>再配置系统支持的检查方式</li><li>不支持的要求不会被假装执行</li><li>测试通过后再发布规则版本</li></ul>
          <div className="rw-side-divider"/>
          <strong className="rw-side-subtitle">当前引擎能力</strong>
          <div className="rw-side-capability"><span>指定值匹配</span><em>已支持</em></div>
          <div className="rw-side-capability muted"><span>唯一性 / 必填 / 引用有效性</span><em>待扩展</em></div>
          <button onClick={() => { setSelectedId(draft.id); setPage("versions"); }}>查看版本记录 <History size={13}/></button>
        </aside>
      </div>
    </div>
  );
}
