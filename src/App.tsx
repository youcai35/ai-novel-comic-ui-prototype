import { useEffect, useRef, useState } from "react";
import {
  Activity, Archive, Bell, BookOpen, Boxes, ChevronDown, CircleHelp,
  Clapperboard, Clock3, FileText, FolderKanban, Gauge, Layers3,
  LogOut, PanelLeftClose, Plus, Search, Settings2, ShieldCheck,
  Sparkles, Users, Workflow, X, Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ProjectWorkspace from "./ProjectWorkspace";
import ProductionStages from "./ProductionStages";
import CapabilityWorkspace from "./CapabilityWorkspaceRedesigned";
import { LedgerFrame, LedgerStatus } from "./LedgerFrame";
import {
  KIND_META, SCENARIO_LABEL, SCENARIO_ORDER, SECTION_TITLE,
  type CapabilitySection, type Scenario
} from "./capabilityData";
import "./AppShell.css";

type Workspace = "business" | "capability" | "tasks";
type Page = "projects" | "overview" | "tasks" | "workspace" | "stage";
type StageKey = "source" | "adaptation" | "script" | "assets" | "storyboard" | "generation" | "delivery";
type Route = {
  workspace: Workspace;
  page: Page;
  stage: StageKey;
  section: CapabilitySection;
  project: string;
};
type NavItem = { label: string; icon: LucideIcon; stageKey?: StageKey; capSection?: CapabilitySection; gap?: boolean };

const stageDefs: { key: StageKey; name: string; icon: LucideIcon }[] = [
  { key: "source", name: "原著理解", icon: BookOpen },
  { key: "adaptation", name: "改编规划", icon: Workflow },
  { key: "script", name: "剧本创作", icon: FileText },
  { key: "assets", name: "视觉资产", icon: Layers3 },
  { key: "storyboard", name: "分镜生产", icon: Clapperboard },
  { key: "generation", name: "视觉生成", icon: Sparkles },
  { key: "delivery", name: "审核交付", icon: ShieldCheck },
];
const STAGE_KEYS = stageDefs.map((s) => s.key);
const stageNameToKey: Record<string, StageKey> = Object.fromEntries(stageDefs.map((s) => [s.name, s.key]));
const stageKeyToName: Record<StageKey, string> = Object.fromEntries(stageDefs.map((s) => [s.key, s.name])) as Record<StageKey, string>;

const businessNav: NavItem[] = [
  { label: "项目中心", icon: FolderKanban },
  { label: "项目工作台", icon: Gauge, gap: true },
  ...stageDefs.map((s) => ({ label: s.name, icon: s.icon, stageKey: s.key })),
];

const capabilityNav: NavItem[] = [
  { label: "能力总览", icon: Gauge, capSection: "overview" },
  { label: "Prompt", icon: FileText, capSection: "prompt" },
  { label: "Rule", icon: ShieldCheck, capSection: "rule" },
  { label: "Model", icon: Boxes, capSection: "model" },
  { label: "Skill", icon: Zap, capSection: "skill" },
  { label: "Context", icon: BookOpen, capSection: "context" },
  { label: "Dependency", icon: Workflow, capSection: "dependency" },
  { label: "运行与诊断", icon: Activity, capSection: "diagnostics" },
];

const projects = [
  { name: "长夜行", type: "玄幻 · 72 集规划", status: "制作中", progress: 68, updated: "今天 09:12" },
  { name: "山海纪事", type: "奇幻 · 36 集规划", status: "规划中", progress: 32, updated: "昨天 16:40" },
  { name: "雾都来信", type: "悬疑 · 24 集规划", status: "草稿", progress: 12, updated: "11 月 26 日" },
];

const taskRows = [
  ["分镜脚本生成", "长夜行", "业务生产", "运行中", "今天 09:12"],
  ["角色设定一致性检查", "Prompt · Character", "能力验证", "已完成", "今天 08:46"],
  ["第 03 集视觉生成", "长夜行", "业务生产", "失败", "昨天 17:20"],
  ["Rule 规则测试", "Rule · Continuity", "能力验证", "已完成", "昨天 15:32"],
];

const DEFAULT_ROUTE: Route = { workspace: "business", page: "projects", stage: "source", section: "overview", project: "长夜行" };
const CAP_SECTIONS: CapabilitySection[] = ["overview", "prompt", "rule", "model", "skill", "context", "dependency", "diagnostics"];

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [path, qs = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean);
  const params = new URLSearchParams(qs);
  const project = params.get("project") || "长夜行";
  if (parts[0] === "capability") {
    const candidate = parts[1] as CapabilitySection;
    return { ...DEFAULT_ROUTE, workspace: "capability", page: "overview", section: CAP_SECTIONS.includes(candidate) ? candidate : "overview" };
  }
  if (parts[0] === "tasks") return { ...DEFAULT_ROUTE, workspace: "tasks", page: "tasks" };
  if (parts[0] === "business" && parts[1] === "stage") {
    const candidate = (parts[2] || "source") as StageKey;
    return { ...DEFAULT_ROUTE, workspace: "business", page: "stage", stage: STAGE_KEYS.includes(candidate) ? candidate : "source", project };
  }
  if (parts[0] === "business" && parts[1] === "workspace") {
    return { ...DEFAULT_ROUTE, workspace: "business", page: "workspace", project };
  }
  return { ...DEFAULT_ROUTE };
}

function routeHash(r: Route): string {
  if (r.workspace === "capability") return `#/capability/${r.section}`;
  if (r.workspace === "tasks") return "#/tasks";
  if (r.page === "stage") return `#/business/stage/${r.stage}?project=${encodeURIComponent(r.project)}`;
  if (r.page === "workspace") return `#/business/workspace?project=${encodeURIComponent(r.project)}`;
  return "#/business/projects";
}

export default function App() {
  const [route, setRoute] = useState<Route>(parseHash);
  const { workspace, page, stage, section, project } = route;
  const [projectMenu, setProjectMenu] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState("全部任务");
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [projectMode, setProjectMode] = useState<"production" | "empty" | "issue">("production");
  const [capScenario, setCapScenario] = useState<Scenario>("normal");
  const [taskDetail, setTaskDetail] = useState<(typeof taskRows)[number] | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHash);
    if (!window.location.hash) window.history.replaceState(null, "", routeHash(DEFAULT_ROUTE));
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const next = routeHash(route);
    if (window.location.hash !== next) window.location.hash = next;
  }, [route]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setSettingsOpen(false);
        setTaskDetail(null);
        setProjectMenu(false);
        setProfileMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navigate = (patch: Partial<Route>) => {
    setProjectMenu(false);
    setProfileMenu(false);
    setSettingsOpen(false);
    setRoute((prev) => ({ ...prev, ...patch }));
  };

  const switchWorkspace = (next: Workspace) => {
    if (next === "capability") navigate({ workspace: next, page: "overview", section: "overview" });
    else if (next === "tasks") navigate({ workspace: next, page: "tasks" });
    else navigate({ workspace: next, page: "projects" });
  };

  const openStage = (target: string | StageKey) => {
    const key = stageNameToKey[target as string] ?? (target as StageKey);
    if (!STAGE_KEYS.includes(key)) return;
    navigate({ workspace: "business", page: "stage", stage: key });
  };

  const openWorkspace = (name?: string) => navigate({ workspace: "business", page: "workspace", project: name || project });

  const announce = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const isBusiness = workspace === "business";
  const isCapability = workspace === "capability";
  const sectionTitle = isCapability ? SECTION_TITLE[section] : page === "projects" ? "项目中心" : page === "workspace" ? "项目工作台" : page === "stage" ? stageKeyToName[stage] : "任务中心";
  const crumbs = isBusiness
    ? ["业务工作空间", ...(page === "projects" ? [] : [`《${project}》`]), sectionTitle]
    : isCapability ? ["能力工作空间", sectionTitle] : ["平台", "任务中心"];
  const canvasStatus = page === "workspace"
    ? projectMode === "empty" ? "空项目" : projectMode === "issue" ? "有异常" : "制作中"
    : undefined;
  const canvasIntro = page === "stage"
    ? `《${project}》 · 七阶段生产工作区`
    : section === "overview" ? "管理平台能力：创建、维护、测试、发布与诊断。"
      : section === "diagnostics" ? "查看能力验证与业务生产任务的运行记录。"
        : KIND_META[section].intro;
  const nav = isBusiness ? businessNav : capabilityNav;

  return (
    <div className="app-shell">
      {toast && <div className="demo-toast" role="status">{toast}<button onClick={() => setToast("")}>×</button></div>}

      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Clapperboard size={19} /></div>
          <span>漫剧创作平台</span>
          <span className="brand-beta">STUDIO</span>
        </div>

        <nav className="workspace-switch">
          <button className={isBusiness ? "top-nav active" : "top-nav"} onClick={() => switchWorkspace("business")}>
            <FolderKanban size={16} /> 业务工作空间
          </button>
          <button className={isCapability ? "top-nav active" : "top-nav"} onClick={() => switchWorkspace("capability")}>
            <Boxes size={16} /> 能力工作空间
          </button>
          <button className={workspace === "tasks" ? "top-nav active" : "top-nav"} onClick={() => switchWorkspace("tasks")}>
            <Activity size={16} /> 任务中心
          </button>
        </nav>

        <div className="ash-top-search">
          <Search size={15} />
          <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索项目、能力或任务" aria-label="全局搜索" />
          <kbd>⌘K</kbd>
        </div>

        <div className="top-actions">
          <button className="icon-button" title="帮助" onClick={() => announce("帮助中心为原型预览")}><CircleHelp size={18} /></button>
          <button className="icon-button notification" title="通知" onClick={() => announce("暂无新通知（模拟）")}><Bell size={18} /><i /></button>
          <div className="profile-wrap">
            <button className="profile-button" onClick={() => setProfileMenu(!profileMenu)}>
              <span className="avatar">U</span>
              <span className="profile-name">工作空间用户</span>
              <ChevronDown size={14} />
            </button>
            {profileMenu && (
              <div className="dropdown profile-dropdown">
                <div className="dropdown-user"><strong>工作空间用户</strong><small>user@example.com</small></div>
                <button onClick={() => announce("账户与设置为原型预览")}><Settings2 size={15} /> 账户与设置</button>
                <button onClick={() => announce("退出登录为原型预览")}><LogOut size={15} /> 退出登录（原型）</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="workspace-body">
        <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
          <div className="sidebar-top">
            {!collapsed && (
              <div className="workspace-label">
                <span className="workspace-dot" />
                <div>
                  <strong>{isBusiness ? "业务工作空间" : isCapability ? "能力工作空间" : "平台任务中心"}</strong>
                  <small>{isBusiness ? "项目与漫剧生产" : isCapability ? "平台能力配置与维护" : "统一任务追踪"}</small>
                </div>
              </div>
            )}
            <button className="icon-button collapse-button" onClick={() => setCollapsed(!collapsed)} title="收起侧栏">
              <PanelLeftClose size={17} />
            </button>
          </div>

          {isBusiness && (
            <div className="project-switcher-wrap">
              <button className="project-switcher" onClick={() => setProjectMenu(!projectMenu)}>
                <span className="project-avatar">剧</span>
                {!collapsed && <><span className="project-switcher-text"><small>当前项目</small><strong>{project}</strong></span><ChevronDown size={15} /></>}
              </button>
              {projectMenu && !collapsed && (
                <div className="dropdown project-dropdown">
                  <small className="dropdown-heading">切换项目</small>
                  {projects.map((item) => (
                    <button key={item.name} onClick={() => navigate({ project: item.name })}>
                      <span className="project-avatar small">剧</span>
                      <span>{item.name}</span>
                      {project === item.name && <span className="selected-mark">✓</span>}
                    </button>
                  ))}
                  <button className="dropdown-create" onClick={() => announce("新建项目流程为原型预览")}><Plus size={14} /> 新建项目</button>
                </div>
              )}
            </div>
          )}

          <div className="sidebar-section">
            {!collapsed && <div className="section-caption">{isBusiness ? "项目导航" : isCapability ? "能力管理" : "任务管理"}</div>}
            {nav.map((item) => {
              const Icon = item.icon;
              const active = isCapability
                ? section === item.capSection
                : item.stageKey
                  ? page === "stage" && stage === item.stageKey
                  : item.label === "项目中心" ? page === "projects" : page === "workspace";
              return (
                <button
                  key={item.label}
                  className={`side-link ${active ? "selected" : ""} ${item.gap ? "with-gap" : ""}`}
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    if (isCapability && item.capSection) navigate({ section: item.capSection, page: "overview" });
                    else if (item.stageKey) openStage(item.stageKey);
                    else if (item.label === "项目中心") navigate({ page: "projects" });
                    else openWorkspace();
                  }}
                >
                  <Icon size={17} />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              );
            })}
            {workspace === "tasks" && (
              <button className="side-link selected" onClick={() => setTaskFilter("全部任务")}><Clock3 size={17} />{!collapsed && <span>全部任务</span>}</button>
            )}
          </div>

          <div className="sidebar-bottom">
            <button className="side-link" onClick={() => openStage("assets")}><Archive size={17} />{!collapsed && <span>资产库</span>}</button>
            <button className="side-link" onClick={() => announce("团队与成员为原型预览")}><Users size={17} />{!collapsed && <span>团队与成员</span>}</button>
            <button className="side-link" onClick={() => { setSettingsOpen(true); }}><Settings2 size={17} />{!collapsed && <span>原型设置</span>}</button>
          </div>
        </aside>

        <main className="main-area">
          <div className="page-topline">
            <div className="breadcrumbs">
              {crumbs.map((crumb, index) => (
                <span key={`${crumb}-${index}`}>
                  {index > 0 && <span className="crumb-separator">/</span>}
                  {index === crumbs.length - 1 ? <strong>{crumb}</strong> : crumb}
                </span>
              ))}
              {canvasStatus && <span className={`ash-canvas-status ${canvasStatus === "有异常" ? "danger" : ""}`}>{canvasStatus}</span>}
            </div>
            <div className="ash-canvas-tools">
              <span className="ash-sim-chip">原型 · 模拟数据</span>
              <button className="ash-settings-btn" onClick={() => setSettingsOpen(true)}>原型设置</button>
            </div>
          </div>

          <div className="ash-canvas">
            {(page === "stage" || (isCapability && section !== "prompt" && section !== "rule")) && (
              <div className="ash-canvas-head">
                <h1>{sectionTitle}</h1>
                <p>{canvasIntro}</p>
              </div>
            )}

            {page === "projects" && (
              <div className="page-content">
                <div className="welcome-row">
                  <div><h1>项目中心</h1><p>管理你的漫剧项目，持续推进从原著到成片的创作流程。</p></div>
                  <button className="primary-button" onClick={() => announce("新建项目流程为原型预览")}><Plus size={17} /> 新建项目</button>
                </div>

                <div className="stat-grid">
                  <div className="stat-card"><span>全部项目</span><strong>08</strong><small>累计创建项目</small></div>
                  <div className="stat-card"><span>进行中</span><strong>03</strong><small>正在推进制作</small></div>
                  <div className="stat-card"><span>待处理任务</span><strong>12</strong><small>需要关注的工作</small></div>
                  <div className="stat-card"><span>本周完成</span><strong>26</strong><small>已完成生产节点</small></div>
                </div>

                <section className="content-section">
                  <div className="section-heading"><div><h2>最近项目</h2><p>继续上次的创作进度</p></div><button className="text-button" onClick={() => announce("项目列表为原型预览")}>查看全部项目 →</button></div>
                  <div className="project-grid">
                    {projects.filter((item) => item.name.includes(query.trim()) || !query.trim()).map((item, index) => (
                      <article className="project-card" key={item.name}>
                        <div className={`project-cover cover-${index + 1}`}><span>{["长夜行", "山海纪事", "雾都来信"][index]}</span><small>AI COMIC PROJECT</small></div>
                        <div className="project-card-body">
                          <div className="project-card-title"><h3>{item.name}</h3><button className="icon-button tiny" onClick={() => announce("项目操作菜单为原型预览")}><MoreHorizontalIcon /></button></div>
                          <p>{item.type}</p>
                          <div className="project-status"><span className={`status-dot status-${index}`} />{item.status}<span className="updated">{item.updated}</span></div>
                          <div className="progress-label"><span>制作进度</span><strong>{item.progress}%</strong></div>
                          <div className="progress-track"><div style={{ width: `${item.progress}%` }} /></div>
                          <button className="open-project" onClick={() => openWorkspace(item.name)}>进入项目 <span>→</span></button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="content-section">
                  <div className="section-heading"><div><h2>创作流程</h2><p>从原著理解到最终审核交付</p></div></div>
                  <div className="stage-strip">
                    {stageDefs.map((item, i) => (
                      <button className="stage-item" key={item.key} onClick={() => openStage(item.key)}><span className="stage-number">{String(i + 1).padStart(2, "0")}</span><strong>{item.name}</strong><span className="stage-arrow">↗</span></button>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {page === "workspace" && (
              <ProjectWorkspace
                projectName={project}
                mode={projectMode}
                onModeChange={setProjectMode}
                onNavigate={switchWorkspace}
                onOpenStage={openStage}
              />
            )}

            {page === "stage" && (
              <ProductionStages
                key={project}
                stage={stage}
                projectName={project}
                onStageChange={(next) => navigate({ stage: next })}
                onNavigate={switchWorkspace}
              />
            )}

            {isCapability && (
              <CapabilityWorkspace
                section={section}
                onSectionChange={(next) => navigate({ section: next })}
                onNavigate={switchWorkspace}
                externalQuery={query}
                scenario={capScenario}
                onScenarioChange={setCapScenario}
              />
            )}

            {page === "tasks" && (
              <div className="page-content">
                <div className="welcome-row">
                  <div><h1>任务中心</h1><p>统一查看业务生产任务与能力验证任务。</p></div>
                  <button className="secondary-button" onClick={() => announce("时间范围筛选为原型预览")}><Clock3 size={16} /> 最近 7 天 <ChevronDown size={14} /></button>
                </div>
                <LedgerFrame
                  stats={
                    <>
                      <div className="stat-card"><span>全部任务</span><strong>128</strong><small>近期任务总数</small></div>
                      <div className="stat-card"><span>运行中</span><strong>06</strong><small>正在执行</small></div>
                      <div className="stat-card"><span>等待处理</span><strong>09</strong><small>排队或待确认</small></div>
                      <div className="stat-card"><span>执行失败</span><strong>02</strong><small>需要查看原因</small></div>
                    </>
                  }
                  toolbar={
                    <div className="filter-row">
                      {["全部任务", "运行中", "已完成", "失败"].map((f) => (
                        <button key={f} className={taskFilter === f ? "filter-chip active" : "filter-chip"} onClick={() => setTaskFilter(f)}>{f}</button>
                      ))}
                    </div>
                  }
                  footer="演示数据 · 任务详情为本地模拟，未连接真实任务服务"
                >
                  <table>
                    <thead><tr><th>任务名称</th><th>所属项目 / 能力</th><th>任务类型</th><th>状态</th><th>创建时间</th><th /></tr></thead>
                    <tbody>
                      {taskRows
                        .filter((row) => (taskFilter === "全部任务" || row[3] === taskFilter) && (!query.trim() || row.join("").includes(query.trim())))
                        .map((row) => (
                          <tr key={row[0]}>
                            <td><strong>{row[0]}</strong><small className="table-sub">TASK-{row[0].length}0826</small></td>
                            <td>{row[1]}</td>
                            <td><span className="type-pill">{row[2]}</span></td>
                            <td><LedgerStatus status={row[3]} /></td>
                            <td>{row[4]}</td>
                            <td><button className="text-button" onClick={() => setTaskDetail(row)}>查看详情</button></td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </LedgerFrame>
              </div>
            )}
          </div>

          <footer className="page-footer"><span>AI 漫剧创作平台 · 高保真原型 V1</span><span>演示数据 · 未连接真实业务服务</span></footer>
        </main>
      </div>

      {taskDetail && (
        <div className="ash-modal-backdrop" onClick={() => setTaskDetail(null)}>
          <div className="ash-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ash-modal-head"><strong>任务详情</strong><button onClick={() => setTaskDetail(null)} aria-label="关闭"><X size={16} /></button></div>
            <div className="ash-modal-body">
              <h3>{taskDetail[0]}</h3>
              <div className="ash-detail-row"><span>任务编号</span><b>TASK-{taskDetail[0].length}0826</b></div>
              <div className="ash-detail-row"><span>所属项目 / 能力</span><b>{taskDetail[1]}</b></div>
              <div className="ash-detail-row"><span>任务类型</span><b>{taskDetail[2]}</b></div>
              <div className="ash-detail-row"><span>当前状态</span><LedgerStatus status={taskDetail[3]} /></div>
              <div className="ash-detail-row"><span>创建时间</span><b>{taskDetail[4]}</b></div>
              <p>这是原型中的本地模拟详情，未连接真实任务执行服务。</p>
            </div>
            <div className="ash-modal-foot"><button onClick={() => setTaskDetail(null)}>关闭</button><button className="primary" onClick={() => { setTaskDetail(null); announce("任务重试为模拟操作，未提交真实任务"); }}>重试任务（模拟）</button></div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="ash-modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <aside className="ash-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ash-drawer-head">
              <div><div className="ash-eyebrow">PROTOTYPE CONTROLS</div><h2>原型设置</h2><p>这里只切换模拟状态，不改变任何真实数据。</p></div>
              <button onClick={() => setSettingsOpen(false)} aria-label="关闭"><X size={18} /></button>
            </div>
            <div className="ash-drawer-body">
              <section>
                <h3>项目演示状态</h3>
                <div className="ash-option-row">
                  {(["production", "empty", "issue"] as const).map((mode) => (
                    <button key={mode} className={projectMode === mode ? "active" : ""} onClick={() => { setProjectMode(mode); announce(`项目演示状态已切换：${mode === "production" ? "制作中" : mode === "empty" ? "空项目" : "有异常"}`); }}>
                      {mode === "production" ? "制作中" : mode === "empty" ? "空项目" : "有异常"}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h3>能力演示状态</h3>
                <div className="ash-option-row wrap">
                  {SCENARIO_ORDER.map((s) => (
                    <button key={s} className={capScenario === s ? "active" : ""} onClick={() => { setCapScenario(s); announce(`能力演示状态已切换：${SCENARIO_LABEL[s]}`); }}>{SCENARIO_LABEL[s]}</button>
                  ))}
                </div>
                <p className="ash-hint">保存失败、发布失败、编辑冲突、权限不足时，编辑内容都会保留在本地。</p>
              </section>
              <section>
                <h3>数据与服务</h3>
                <p className="ash-hint">全部项目、能力、版本、任务与运行记录均为内存模拟数据。未连接 API、数据库、Worker 或 MinIO；刷新后重置。</p>
              </section>
            </div>
            <div className="ash-drawer-foot">
              <button onClick={() => { setSettingsOpen(false); announce("模拟数据已重新加载"); }}>重新加载模拟数据</button>
              <button className="primary" onClick={() => setSettingsOpen(false)}>完成</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function MoreHorizontalIcon() {
  return <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1, color: "#9aa3b1" }}>···</span>;
}
