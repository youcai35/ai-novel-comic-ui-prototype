import type { ReactNode } from "react";
import "./LedgerFrame.css";

/** 统一记录型页面骨架：指标 + 工具栏 + 数据表 + 底部说明。 */
export function LedgerFrame({
  stats,
  statsClassName = "stat-grid",
  toolbar,
  children,
  footer,
}: {
  stats?: ReactNode;
  statsClassName?: string;
  toolbar?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="ledger-frame">
      {stats ? <div className={statsClassName}>{stats}</div> : null}
      <section className="content-section ledger-section">
        {toolbar ? <div className="ledger-toolbar">{toolbar}</div> : null}
        <div className="table-wrap">{children}</div>
        {footer ? <div className="ledger-footer">{footer}</div> : null}
      </section>
    </div>
  );
}

export function LedgerStatus({ status }: { status: string }) {
  const tone = status === "失败" || status === "danger" ? "failed" : status === "已完成" || status === "成功" ? "done" : "running";
  return <span className={`task-state ${tone}`}><i />{status}</span>;
}
