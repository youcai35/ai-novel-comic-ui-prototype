
import React, { useMemo, useState } from "react";
import "./ProjectWorkspace.css";

type StageStatus = "完成" | "进行中" | "待开始" | "待确认" | "有异常";
type DemoMode = "production" | "empty" | "review" | "issue";

type Stage = {
  name: string;
  status: StageStatus;
  detail: string;
  progress: number;
  icon: string;
};

type Todo = {
  title: string;
  detail: string;
  tone: "amber" | "blue" | "red";
  target: string;
};

const initialStages: Stage[] = [
  { name: "原著理解", status: "完成", detail: "原著资料与理解成果已整理", progress: 100, icon: "◈" },
  { name: "改编规划", status: "完成", detail: "改编方向与分集规划已确认", progress: 100, icon: "⌘" },
  { name: "剧本创作", status: "进行中", detail: "正在完善第 03 集剧本", progress: 60, icon: "▤" },
  { name: "视觉资产", status: "待开始", detail: "角色、场景与道具资产", progress: 0, icon: "◇" },
  { name: "分镜生产", status: "待开始", detail: "镜头拆分与分镜设计", progress: 0, icon: "▦" },
  { name: "视觉生成", status: "待开始", detail: "画面生成与修订", progress: 0, icon: "✳" },
  { name: "审核交付", status: "待开始", detail: "质量审核与成品交付", progress: 0, icon: "✓" },
];

const initialTodos: Todo[] = [
  {
    title: "确认第 03 集剧本版本",
    detail: "剧本创作 · 第 03 集 / V2",
    tone: "amber",
    target: "剧本创作",
  },
  {
    title: "补充主要角色参考材料",
    detail: "视觉资产 · 角色资料",
    tone: "blue",
    target: "视觉资产",
  },
  {
    title: "检查一项失败的生成任务",
    detail: "任务中心 · 昨日 16:42",
    tone: "red",
    target: "任务中心",
  },
];

const activities = [
  { title: "第 03 集剧本 V2 已保存", meta: "今天 09:12 · 剧本创作", mark: "文" },
  { title: "改编规划版本已更新", meta: "昨天 17:30 · 改编规划", mark: "规" },
  { title: "原著理解成果已完成", meta: "昨天 14:20 · 原著理解", mark: "著" },
];

const statusClass: Record<StageStatus, string> = {
  "完成": "done",
  "进行中": "active",
  "待开始": "waiting",
  "待确认": "review",
  "有异常": "error",
};

type NavTarget = "business" | "capability" | "tasks";

type ProjectWorkspaceProps = {
  projectName?: string;
  mode?: DemoMode;
  onModeChange?: (mode: DemoMode) => void;
  onNavigate?: (target: NavTarget) => void;
  onOpenStage?: (stageName: string) => void;
};

export default function ProjectWorkspace({
  projectName = "长夜行",
  mode = "production",
  onModeChange,
  onNavigate,
  onOpenStage,
}: ProjectWorkspaceProps) {
  const [activeStage, setActiveStage] = useState("剧本创作");
  const setMode = (next: DemoMode) => onModeChange?.(next);
  const [showAllTodos, setShowAllTodos] = useState(false);
  const [notice, setNotice] = useState("");

  const stages = useMemo(() => {
    if (mode === "empty") {
      return initialStages.map((stage) => ({
        ...stage,
        status: "待开始" as StageStatus,
        progress: 0,
        detail: "尚未开始",
      }));
    }

    if (mode === "review") {
      return initialStages.map((stage) => stage.name === "剧本创作" ? { ...stage, status: "待确认" as StageStatus, detail: "第 03 集剧本 V2 等待负责人确认" } : stage);
    }

    if (mode === "issue") {
      return initialStages.map((stage) =>
        stage.name === "剧本创作"
          ? {
              ...stage,
              status: "有异常" as StageStatus,
              detail: "最近一次处理未成功，请检查任务详情",
            }
          : stage,
      );
    }

    return initialStages;
  }, [mode]);

  const todos =
    mode === "empty"
      ? []
      : mode === "review"
        ? [{ title: "确认第 03 集剧本版本", detail: "剧本创作 · 第 03 集 / V2 · 等待确认", tone: "amber" as const, target: "剧本创作" }]
        : mode === "issue"
        ? [
            {
              title: "处理剧本生成异常",
              detail: "剧本创作 · 第 03 集",
              tone: "red" as const,
              target: "任务中心",
            },
            ...initialTodos.slice(1),
          ]
        : initialTodos;

  const completed = stages.filter((stage) => stage.status === "完成").length;
  const projectProgress =
    mode === "empty" ? 0 : mode === "issue" ? 55 : mode === "review" ? 64 : 68;

  const active =
    stages.find((stage) => stage.name === activeStage) ?? stages[2];

  const go = (target: string) => {
    if (onOpenStage && stages.some((stage) => stage.name === target)) {
      onOpenStage(target);
      return;
    }

    if (target === "任务中心" && onNavigate) {
      onNavigate("tasks");
      return;
    }

    setNotice(
      target === "任务中心"
        ? "已打开任务中心预览入口（模拟交互）"
        : `已选择「${target}」，此处为原型导航预览`,
    );

    if (stages.some((stage) => stage.name === target)) {
      setActiveStage(target);
    }
  };

  return (
    <div className="pw-shell">
      <main className="pw-main">
          <section className="pw-project-head">
            <div className="pw-project-title">
              <div className="pw-cover large">{projectName.charAt(0)}</div>
              <div>
                <h1>项目工作台</h1>
                <div className="pw-subtitle">
                  《{projectName}》 · 玄幻连载改编
                  <span className="pw-bullet">•</span>
                  最近更新 今天 09:12
                </div>
              </div>
            </div>

            <div className="pw-head-actions">
              <button
                className="pw-ghost-btn"
                onClick={() => setNotice("项目设置为原型预览")}
              >
                ⚙ 项目设置
              </button>

              <button className="pw-primary-btn" onClick={() => go(activeStage)}>
                继续生产 <span>→</span>
              </button>
            </div>
          </section>

          {notice && (
            <div className="pw-toast" role="status">
              {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}

          <div className="pw-owner-strip">
            <div><span className="pw-owner-avatar">林</span><span><small>项目归属人员</small><b>林知远</b></span></div>
            <div><span className="pw-owner-avatar muted">周</span><span><small>最近操作人员</small><b>周予安 · 今天 09:12</b></span></div>
            <button onClick={() => setNotice("项目操作记录：林知远创建项目；周予安更新剧本版本；林知远确认改编规划。")}>查看操作记录 →</button>
          </div>

          {mode === "empty" ? (
            <section className="pw-empty-hero">
              <div className="pw-empty-art">✦</div>
              <div className="pw-eyebrow">LET'S GET STARTED</div>
              <h2>从一份好故事，开始你的漫剧创作</h2>
              <p>
                导入原著材料，建立项目基础信息，然后逐步完成七个生产阶段。
              </p>
              <button
                className="pw-primary-btn"
                onClick={() => setNotice("导入材料流程为模拟预览")}
              >
                导入原著材料 <span>→</span>
              </button>
            </section>
          ) : (
            <>
              <section className="pw-metrics">
                <article className="pw-metric pw-progress-metric">
                  <div className="pw-metric-label">
                    整体生产进度 <span className="pw-info">i</span>
                  </div>
                  <div className="pw-progress-line">
                    <strong>{projectProgress}%</strong>
                    <span className="pw-trend">项目持续推进</span>
                  </div>
                  <div className="pw-progress-track">
                    <i style={{ width: `${projectProgress}%` }} />
                  </div>
                </article>

                <article className="pw-metric">
                  <div className="pw-metric-label">已完成阶段</div>
                  <div className="pw-metric-value">
                    {completed}<small> / 7</small>
                  </div>
                  <div className="pw-metric-foot">生产流程阶段</div>
                </article>

                <article className="pw-metric">
                  <div className="pw-metric-label">待处理事项</div>
                  <div className="pw-metric-value">
                    {todos.length + (mode === "production" ? 9 : 0)}
                    <small> 项</small>
                  </div>
                  <div className="pw-metric-foot">需要关注的工作</div>
                </article>

                <article className="pw-metric">
                  <div className="pw-metric-label">最近活动</div>
                  <div className="pw-metric-value">
                    08<small> 条</small>
                  </div>
                  <div className="pw-metric-foot">近期待查看记录</div>
                </article>
              </section>

              <div className="pw-content-grid">
                <div className="pw-primary-column">
                  <section className="pw-card pw-current-card">
                    <div className="pw-card-heading">
                      <div>
                        <div className="pw-eyebrow">YOUR NEXT STEP</div>
                        <h2>当前工作</h2>
                      </div>
                      <span className={`pw-status ${statusClass[active.status]}`}>
                        {active.status}
                      </span>
                    </div>

                    <div className="pw-current-content">
                      <div className="pw-current-copy">
                        <div className="pw-stage-kicker">
                          {active.name} <span>·</span> 当前阶段
                        </div>

                        <h3>
                          {mode === "review" ? "第 03 集剧本等待确认" : mode === "issue"
                            ? "第 03 集剧本处理遇到异常"
                            : activeStage === "剧本创作"
                              ? "继续完善第 03 集剧本"
                              : `进入${active.name}，查看阶段成果`}
                        </h3>

                        <p>
                          {mode === "review" ? "剧本 V2 已完成本轮编辑，等待项目归属人员确认。确认后即可继续进入视觉资产阶段。" : mode === "issue"
                            ? "最近一次处理未成功，建议先查看任务详情，确认失败原因后再继续。"
                            : activeStage === "剧本创作"
                              ? "最近工作对象：第 03 集 · 剧本 V2。检查场景衔接、完善角色对白，并确认当前版本。"
                              : active.detail}
                        </p>

                        <div className="pw-current-meta">
                          <span>◷ 最近编辑：今天 09:12</span>
                          <span>▤ 工作对象：第 03 集 / V2</span>
                        </div>

                        <button
                          className="pw-primary-btn"
                          onClick={() =>
                            go(mode === "issue" ? "任务中心" : activeStage)
                          }
                        >
                          {mode === "issue" ? "查看任务详情" : mode === "review" ? "查看待确认剧本" : "进入工作区"}
                          <span>→</span>
                        </button>
                      </div>

                      <div className="pw-current-visual">
                        <div className="pw-doc">
                          <div className="pw-doc-top">
                            <span />
                            <span />
                            <span />
                          </div>
                          <div className="pw-doc-title" />
                          <div className="pw-doc-line wide" />
                          <div className="pw-doc-line" />
                          <div className="pw-doc-gap" />
                          <div className="pw-doc-line wide" />
                          <div className="pw-doc-line mid" />
                          <div className="pw-doc-line" />
                          <div className="pw-doc-stamp">V2</div>
                        </div>
                        <div className="pw-visual-caption">最近编辑的工作成果</div>
                      </div>
                    </div>
                  </section>

                  <section className="pw-card pw-stages-card">
                    <div className="pw-card-heading">
                      <div>
                        <div className="pw-eyebrow">PRODUCTION PIPELINE</div>
                        <h2>生产流程</h2>
                      </div>
                      <button
                        className="pw-text-btn"
                        onClick={() => setNotice("七阶段总览为原型预览")}
                      >
                        查看完整流程 <span>→</span>
                      </button>
                    </div>

                    <div className="pw-stage-list">
                      {stages.map((stage, index) => (
                        <button
                          key={stage.name}
                          className={`pw-stage-row ${
                            activeStage === stage.name ? "chosen" : ""
                          }`}
                          onClick={() => go(stage.name)}
                        >
                          <span
                            className={`pw-stage-number ${
                              statusClass[stage.status]
                            }`}
                          >
                            {stage.status === "完成"
                              ? "✓"
                              : String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="pw-stage-info">
                            <b>{stage.name}</b>
                            <small>{stage.detail}</small>
                          </span>

                          <span className="pw-stage-progress">
                            <span className="pw-mini-track">
                              <i style={{ width: `${stage.progress}%` }} />
                            </span>
                            <small>{stage.progress}%</small>
                          </span>

                          <span
                            className={`pw-status ${statusClass[stage.status]}`}
                          >
                            {stage.status}
                          </span>

                          <span className="pw-row-arrow">›</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>

                <aside className="pw-utility-column">
                  <section className="pw-card pw-todo-card">
                    <div className="pw-card-heading">
                      <div>
                        <div className="pw-eyebrow">NEEDS ATTENTION</div>
                        <h2>
                          待处理事项 <span className="pw-count">{todos.length}</span>
                        </h2>
                      </div>
                      <button
                        className="pw-icon-btn"
                        onClick={() => setShowAllTodos(!showAllTodos)}
                      >
                        ···
                      </button>
                    </div>

                    {todos.length ? (
                      <div className="pw-todo-list">
                        {(showAllTodos ? todos : todos.slice(0, 3)).map(
                          (todo, index) => (
                            <button
                              className="pw-todo-row"
                              key={index}
                              onClick={() => go(todo.target)}
                            >
                              <span className={`pw-todo-icon ${todo.tone}`}>
                                {todo.tone === "red"
                                  ? "!"
                                  : todo.tone === "amber"
                                    ? "◷"
                                    : "＋"}
                              </span>
                              <span className="pw-todo-copy">
                                <b>{todo.title}</b>
                                <small>{todo.detail}</small>
                              </span>
                              <span className="pw-row-arrow">›</span>
                            </button>
                          ),
                        )}
                      </div>
                    ) : (
                      <div className="pw-inline-empty">
                        <span>✓</span>
                        <b>暂时没有待处理事项</b>
                        <small>新的工作提醒会显示在这里</small>
                      </div>
                    )}

                    {todos.length > 0 && (
                      <button
                        className="pw-card-footer"
                        onClick={() => setShowAllTodos(!showAllTodos)}
                      >
                        {showAllTodos ? "收起事项" : "查看全部事项"}
                        <span>→</span>
                      </button>
                    )}
                  </section>

                  <section className="pw-card pw-activity-card">
                    <div className="pw-card-heading">
                      <div>
                        <div className="pw-eyebrow">RECENT UPDATES</div>
                        <h2>最近活动</h2>
                      </div>
                      <button
                        className="pw-icon-btn"
                        onClick={() => setNotice("活动记录列表为原型预览")}
                      >
                        ···
                      </button>
                    </div>

                    <div className="pw-activity-list">
                      {activities.map((activity, index) => (
                        <div className="pw-activity-row" key={activity.title}>
                          <span className={`pw-activity-mark mark-${index}`}>
                            {activity.mark}
                          </span>
                          <div>
                            <b>{activity.title}</b>
                            <small>{activity.meta}</small>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      className="pw-card-footer"
                      onClick={() => setNotice("完整项目活动记录为原型预览")}
                    >
                      查看全部活动 <span>→</span>
                    </button>
                  </section>

                  <section className="pw-tip-card">
                    <div className="pw-tip-icon">✦</div>
                    <div>
                      <b>创作小提示</b>
                      <p>
                        阶段成果确认后再进入下一阶段，有助于保持上下游内容的一致性。
                      </p>
                    </div>
                  </section>
                </aside>
              </div>
            </>
          )}

          <footer className="pw-footer">
            AI 漫剧创作平台 <span>·</span> 独立交互原型，所有数据均为模拟内容
          </footer>
      </main>
    </div>
  );
}
