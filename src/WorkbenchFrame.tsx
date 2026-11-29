import type { ReactNode } from "react";
import "./WorkbenchFrame.css";

/**
 * 统一工作台骨架：左导航 / 中央编辑 / 右检查器。
 * 只负责布局与专注模式，业务内容由各能力编辑器提供。
 */
export function WorkbenchFrame({
  children,
  focus = false,
  className = "",
}: {
  children: ReactNode;
  focus?: boolean;
  className?: string;
}) {
  return (
    <div className={`wb-frame ${focus ? "focused" : ""} ${className}`.trim()}>
      {children}
    </div>
  );
}
