import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, Check, ChevronRight, CircleAlert, History, Play, Plus, Save, Search, ShieldCheck, X } from "lucide-react";
import "./RuleWorkspace.css";

type RuleStatus = "已发布" | "草稿";
type RuleVersion = { version: string; status: string; date: string; summary: string };
type Rule = {
  id: string;
  name: string;
  stage: string;
  description: string;
  checkItem: string;
  requirement: string;
  failureMessage: string;
  status: RuleStatus;
  version: string;
  updated: string;
  versions: RuleVersion[];
};

const stageOptions = ["原著理解", "改编规划", "剧本创作", "视觉资产", "分镜生产", "视觉生成", "审核交付"];
const qualityChecks = [
  { name: "场景编号不能重复", description: "检查当前剧本中的所有场景，确保每个场景使用不同的编号。", stage: "剧本创作", failure: "发现重复的场景编号，请检查并修改后重新测试。", passed: false, issue: "场景 002 出现两次，编号重复。" },
  { name: "场景描述不能为空", description: "检查当前剧本中的所有场景，确保每个场景都填写了场景描述。", stage: "剧本创作", failure: "部分场景缺少描述，请补充场景内容。", passed: true, issue: "所有示例场景均已填写描述。" },
  { name: "人物名称不能为空", description: "检查项目人物资料，确保每个人物都填写了名称。", stage: "改编规划", failure: "发现未填写名称的人物，请补充人物信息。", passed: false, issue: "人物资料中有 1 项未填写名称。" },
  { name: "人物引用必须有效", description: "检查剧本或分镜引用的人物，确保其已存在于项目人物资料中。", stage: "分镜生产", failure: "发现未登记的人物引用，请先确认项目人物资料。", passed: true, issue: "分镜引用的「沈知夜」存在于项目人物资料中。" },
  { name: "镜头编号不能重复", description: "检查当前分镜中的所有镜头，确保每个镜头使用不同的编号。", stage: "分镜生产", failure: "发现重复的镜头编号，请检查并修改。", passed: false, issue: "镜头 014 出现两次，编号重复。" },
  { name: "镜头画面描述不能为空", description: "检查每个镜头是否填写了必要的画面描述。", stage: "分镜生产", failure: "部分镜头缺少画面描述，请补充后重新检查。", passed: false, issue: "镜头 008 缺少画面描述。" },
  { name: "镜头时长必须大于 0", description: "检查分镜中的镜头时长，确保每个镜头时长均为有效正数。", stage: "分镜生产", failure: "发现无效的镜头时长，请调整后重新检查。", passed: false, issue: "镜头 014 的时长不是有效正数。" },
];

const initialRules: Rule[] = [
  {
    id: "rule.scene-number", name: "场景编号唯一性检查", stage: "剧本创作",
    description: "检查当前剧本中的场景编号是否重复。",
    checkItem: "场景编号不能重复", requirement: "检查当前剧本中的所有场景，确保每个场景使用不同的编号。",
    failureMessage: "发现重复的场景编号，请检查并修改后重新测试。",
    status: "已发布", version: "V1.2", updated: "今天 09:20",
    versions: [
      { version: "V1.2", status: "当前发布", date: "今天 09:20", summary: "优化重复编号问题提示" },
      { version: "V1.1", status: "历史版本", date: "11 月 27 日", summary: "调整检查范围为当前剧本全部场景" },
      { version: "V1.0", status: "历史版本", date: "11 月 24 日", summary: "首次发布" },
    ],
  },
  {
    id: "rule.scene-description", name: "场景描述完整性检查", stage: "剧本创作",
    description: "检查每个场景是否填写了必要的场景描述。",
    checkItem: "场景描述不能为空", requirement: "检查当前剧本中的所有场景，确保每个场景都填写了场景描述。",
    failureMessage: "部分场景缺少描述，请补充场景内容。",
    status: "已发布", version: "V1.0", updated: "昨天 16:30",
    versions: [{ version: "V1.0", status: "当前发布", date: "昨天 16:30", summary: "首次发布" }],
  },
  {
    id: "rule.character-reference", name: "人物引用有效性检查", stage: "分镜生产",
    description: "检查分镜引用的人物是否存在于项目人物资料中。",
    checkItem: "人物引用必须有效", requirement: "检查剧本或分镜引用的人物，确保其已存在于项目人物资料中。",
    failureMessage: "发现未登记的人物引用，请先确认项目人物资料。",
    status: "已发布", version: "V1.1", updated: "11 月 27 日",
    versions: [{ version: "V1.1", status: "当前发布", date: "11 月 27 日", summary: "补充人物资料引用范围" }, { version: "V1.0", status: "历史版本", date: "11 月 22 日", summary: "首次发布" }],
  },
  {
    id: "rule.shot-duration", name: "镜头时长范围检查", stage: "分镜生产",
    description: "检查镜头时长是否处于项目设定的合理范围内。",
    checkItem: "镜头时长必须大于 0", requirement: "检查分镜中的镜头时长，确保每个镜头时长均为有效正数。",
    failureMessage: "镜头时长超出当前项目设定范围，请调整后重新检查。",
    status: "草稿", version: "草稿", updated: "今天 08:45",
    versions: [],
  },
];

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="rw-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export default function RuleWorkspace() {
  const [rules, setRules] = useState(initialRules);
  const [selectedId, setSelectedId] = useState(initialRules[0].id);
  const [page, setPage] = useState<"list" | "edit" | "versions">("list");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("全部阶段");
  const [statusFilter, setStatusFilter] = useState("全部状态");
  const [draft, setDraft] = useState<Rule>(initialRules[0]);
  const [notice, setNotice] = useState("规则配置仅在当前原型中模拟，不会连接后端或改变业务任务状态。");
  const [tested, setTested] = useState(false);

  const selected = rules.find((rule) => rule.id === selectedId) || rules[0];
  const filtered = useMemo(() => rules.filter((rule) => {
    const matchesSearch = (rule.name + rule.description).toLowerCase().includes(search.toLowerCase());
    const matchesStage = stageFilter === "全部阶段" || rule.stage === stageFilter;
    const matchesStatus = statusFilter === "全部状态" || rule.status === statusFilter;
    return matchesSearch && matchesStage && matchesStatus;
  }), [rules, search, stageFilter, statusFilter]);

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
      description: "", checkItem: qualityChecks[0].name, requirement: qualityChecks[0].description,
      failureMessage: qualityChecks[0].failure,
      status: "草稿", version: "草稿", updated: "刚刚", versions: [],
    };
    setRules((current) => [next, ...current]);
    setSelectedId(next.id);
    setDraft(next);
    setTested(false);
    setPage("edit");
    setNotice("已创建本地草稿，请填写这条规则的检查要求。");
  };

  const saveDraft = () => {
    if (!draft.name.trim()) {
      setNotice("请先填写规则名称。");
      return;
    }
    const saved = { ...draft, status: "草稿" as RuleStatus, version: draft.version === "草稿" ? "草稿" : draft.version, updated: "刚刚" };
    setRules((current) => current.map((rule) => rule.id === saved.id ? saved : rule));
    setDraft(saved);
    setNotice("草稿已保存在当前原型状态中。");
  };

  const publish = () => {
    if (!draft.name.trim() || !draft.description.trim() || !draft.failureMessage.trim()) {
      setNotice("请完善规则名称、用途说明和不通过提示后再发布。");
      return;
    }
    const old = rules.find((rule) => rule.id === draft.id);
    const currentVersion = old?.version.match(/^V(\d+)\.(\d+)$/);
    const nextVersion = currentVersion ? `V${currentVersion[1]}.${Number(currentVersion[2]) + 1}` : "V1.0";
    const versionRecord: RuleVersion = { version: nextVersion, status: "当前发布", date: "刚刚", summary: "发布新的规则版本" };
    const versions = [
      versionRecord,
      ...(old?.versions || []).map((version) => ({ ...version, status: "历史版本" })),
    ];
    const published: Rule = { ...draft, status: "已发布", version: nextVersion, updated: "刚刚", versions };
    setRules((current) => current.map((rule) => rule.id === published.id ? published : rule));
    setDraft(published);
    setNotice(`已在原型中模拟发布 ${nextVersion}；实际发布行为以正式系统为准。`);
  };

  const runTest = () => {
    setTested(true);
    setNotice("示例检查已完成。以下结果为原型模拟，不代表后端已支持该检查项目。");
  };

  const selectedCheck = qualityChecks.find((item) => item.name === draft.checkItem) || qualityChecks[0];
  const testPassed = selectedCheck.passed;
  const testIssue = selectedCheck.issue;

  if (page === "list") {
    return (
      <div className="rw-root">
        <div className="rw-notice"><span><Check size={14} />{notice}</span><button onClick={() => setNotice("")} aria-label="关闭提示"><X size={14} /></button></div>
        <header className="rw-header">
          <div><div className="rw-eyebrow">CAPABILITY WORKSPACE / RULE</div><h2>质量规则管理与配置</h2><p>为漫剧生产各阶段定义清晰、可重复执行的质量检查要求。</p></div>
          <button className="rw-primary" onClick={createRule}><Plus size={15} />新建规则</button>
        </header>
        <div className="rw-stats">
          <div><small>全部规则</small><strong>{rules.length}</strong><span>平台配置的检查要求</span></div>
          <div><small>已发布</small><strong>{rules.filter((rule) => rule.status === "已发布").length}</strong><span>可供业务流程引用</span></div>
          <div><small>草稿</small><strong>{rules.filter((rule) => rule.status === "草稿").length}</strong><span>尚未发布</span></div>
        </div>
        <section className="rw-list-panel">
          <div className="rw-list-toolbar">
            <div><h3>规则列表</h3><p>一条规则对应一项完整的质量检查要求。</p></div>
            <div className="rw-filters">
              <label className="rw-search"><Search size={14}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="搜索规则名称或说明"/></label>
              <select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}><option>全部阶段</option>{stageOptions.map((stage) => <option key={stage}>{stage}</option>)}</select>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>全部状态</option><option>已发布</option><option>草稿</option></select>
            </div>
          </div>
          <div className="rw-table-wrap">
            <table className="rw-table">
              <thead><tr><th>规则名称</th><th>所属阶段</th><th>检查要求</th><th>状态</th><th>版本</th><th>最近更新</th><th></th></tr></thead>
              <tbody>{filtered.map((rule) => <tr key={rule.id}>
                <td><strong>{rule.name}</strong><small>{rule.description || "尚未填写用途说明"}</small></td>
                <td><span className="rw-stage">{rule.stage}</span></td>
                <td>{rule.checkItem}</td>
                <td><span className={rule.status === "已发布" ? "rw-status published" : "rw-status draft"}>{rule.status}</span></td>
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
        <header className="rw-header compact"><div><div className="rw-eyebrow">RULE VERSIONS</div><h2>{selected.name}</h2><p>{selected.stage} · {selected.description}</p></div><span className="rw-status published">{selected.status} · {selected.version}</span></header>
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
      <header className="rw-header compact"><div><div className="rw-eyebrow">RULE CONFIGURATION</div><h2>{draft.name || "新建质量检查规则"}</h2><p>定义一项清楚、可测试的质量检查要求。</p></div><span className={draft.status === "已发布" ? "rw-status published" : "rw-status draft"}>{draft.status} · {draft.version}</span></header>
      <div className="rw-editor-layout">
        <main className="rw-editor-panel">
          <section className="rw-form-section"><div className="rw-section-heading"><span>01</span><div><h3>基本信息</h3><p>说明这条规则检查什么，以及用于哪个业务阶段。</p></div></div>
            <div className="rw-form-grid">
              <Field label="规则名称"><input value={draft.name} onChange={(event) => updateDraft("name", event.target.value)}/></Field>
              <Field label="所属业务阶段"><select value={draft.stage} onChange={(event) => updateDraft("stage", event.target.value)}>{stageOptions.map((stage) => <option key={stage}>{stage}</option>)}</select></Field>
              <Field label="用途说明"><textarea value={draft.description} onChange={(event) => updateDraft("description", event.target.value)} placeholder="例如：检查当前剧本中的场景编号是否重复。"/></Field>
            </div>
          </section>
          <section className="rw-form-section"><div className="rw-section-heading"><span>02</span><div><h3>检查要求</h3><p>选择一项完整的质量检查要求，平台会按对应要求执行检查。</p></div></div>
            <Field label="质量检查要求" hint="选择一项完整的检查要求，不需要自行组合检查项目和判断条件。">
              <select value={draft.checkItem} onChange={(event) => {
                const item = qualityChecks.find((check) => check.name === event.target.value);
                if (item) {
                  setDraft((current) => ({ ...current, checkItem: item.name, requirement: item.description, stage: item.stage, failureMessage: item.failure }));
                  setTested(false);
                }
              }}>{qualityChecks.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select>
            </Field>
            <div className="rw-rule-sentence rw-check-description"><span>检查说明</span><strong>{selectedCheck.description}</strong></div>
            <Field label="检查不通过时的提示" hint="向用户说明发现了什么问题，以及应该如何修正。"><textarea value={draft.failureMessage} onChange={(event) => updateDraft("failureMessage", event.target.value)}/></Field>
          </section>
          <section className="rw-form-section rw-test-section"><div className="rw-section-heading"><span>03</span><div><h3>规则测试</h3><p>使用示例数据检查规则是否按预期工作，不会修改剧本或触发后续任务动作。</p></div></div>
            <div className="rw-test-card"><div className="rw-test-intro"><div><strong>示例检查</strong><small>测试数据由原型提供</small></div><button className="rw-secondary" onClick={runTest}><Play size={14}/>运行测试</button></div>
              {!tested ? <div className="rw-test-placeholder">运行测试后，这里会展示检查是否通过，以及具体问题所在。</div> : <div className="rw-test-result"><div className="rw-test-result-head"><span className={testPassed ? "rw-test-pass" : "rw-test-fail"}>{testPassed ? "示例检查通过" : "发现待处理问题"}</span><small>模拟测试结果</small></div><div className="rw-test-detail"><span>{draft.checkItem}</span><strong>{testIssue}</strong></div>{!testPassed && <p><CircleAlert size={14}/>{draft.failureMessage}</p>}</div>}
            </div>
          </section>
          <footer className="rw-editor-actions"><span>修改只影响当前草稿；发布后形成新的规则版本。</span><button className="rw-secondary" onClick={saveDraft}><Save size={14}/>保存草稿</button><button className="rw-primary" onClick={publish}><Check size={14}/>发布规则</button></footer>
        </main>
        <aside className="rw-side-panel"><div><ShieldCheck size={18}/><strong>规则职责</strong></div><p>规则只负责判断明确、可验证的要求是否满足。</p><ul><li>检查明确、可验证的要求</li><li>展示检查发现的具体问题</li><li>不自动修改项目内容</li><li>语义判断交由 AI 审核</li></ul><button onClick={() => { setSelectedId(draft.id); setPage("versions"); }}>查看版本记录 <History size={13}/></button></aside>
      </div>
    </div>
  );
}
