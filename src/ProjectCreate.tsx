import { useState } from "react";
import { ArrowLeft, BookOpen, FileText, FolderPlus, Upload } from "lucide-react";
import "./ProjectCreate.css";

export type NewProjectData = {
  name: string;
  description: string;
  genre: string;
  episodes: number | null;
  sourceMode: "later" | "upload";
  sourceFile: string;
  coverFile: string;
};

type Props = {
  onCancel: () => void;
  onCreate: (data: NewProjectData) => void;
};

export default function ProjectCreate({ onCancel, onCreate }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("待定题材");
  const [episodes, setEpisodes] = useState("24");
  const [sourceMode, setSourceMode] = useState<"later" | "upload">("later");
  const [sourceFile, setSourceFile] = useState("");
  const [coverFile, setCoverFile] = useState("");
  const [error, setError] = useState("");

  const submit = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setError("请先填写项目名称");
      return;
    }
    onCreate({
      name: cleanName,
      description: description.trim(),
      genre,
      episodes: episodes === "custom" ? null : Number(episodes),
      sourceMode,
      sourceFile,
      coverFile,
    });
  };

  return (
    <div className="project-create-page">
      <div className="project-create-top">
        <button className="project-create-back" onClick={onCancel}><ArrowLeft size={16} /> 返回项目中心</button>
        <span>PROJECT SETUP · 新项目</span>
      </div>
      <div className="project-create-heading">
        <div className="project-create-icon"><FolderPlus size={22} /></div>
        <div><h1>创建一个新项目</h1><p>先建立项目空间，原著资料和创作内容可以在后续阶段逐步补充。</p></div>
      </div>

      <div className="project-create-layout">
        <section className="project-create-form">
          <div className="project-create-section-title"><span>01</span><div><h2>项目基本信息</h2><p>用于识别和管理你的漫剧创作项目</p></div></div>
          <label className="project-create-field">
            <span>项目名称 <b>*</b></span>
            <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setError(""); }} placeholder="例如：长夜行" maxLength={40} />
            <small>{name.length}/40</small>
            {error && <em>{error}</em>}
          </label>
          <div className="project-create-field-grid">
            <label className="project-create-field"><span>作品题材</span><select value={genre} onChange={(e) => setGenre(e.target.value)}><option>待定题材</option><option>玄幻</option><option>奇幻</option><option>都市</option><option>悬疑</option><option>科幻</option><option>历史</option><option>言情</option><option>其他</option></select></label>
            <label className="project-create-field"><span>预计集数</span><select value={episodes} onChange={(e) => setEpisodes(e.target.value)}><option value="12">12 集</option><option value="24">24 集</option><option value="36">36 集</option><option value="48">48 集</option><option value="72">72 集</option><option value="custom">暂不确定</option></select></label>
          </div>
          <label className="project-create-field"><span>项目简介 <small>选填</small></span><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="简单描述故事方向、创作目标或其他备注..." rows={4} maxLength={300} /><small>{description.length}/300</small></label>

          <div className="project-create-divider" />
          <div className="project-create-section-title"><span>02</span><div><h2>原著资料</h2><p>可以现在导入，也可以创建项目后再补充</p></div></div>
          <div className="project-create-source-options">
            <button type="button" className={sourceMode === "later" ? "selected" : ""} onClick={() => setSourceMode("later")}><span className="source-option-icon"><BookOpen size={18} /></span><span><b>稍后补充</b><small>先创建空项目，进入工作台后再导入原著</small></span><i>{sourceMode === "later" ? "✓" : ""}</i></button>
            <button type="button" className={sourceMode === "upload" ? "selected" : ""} onClick={() => setSourceMode("upload")}><span className="source-option-icon"><Upload size={18} /></span><span><b>上传原著文件</b><small>选择本地文件，作为项目的初始资料</small></span><i>{sourceMode === "upload" ? "✓" : ""}</i></button>
          </div>
          {sourceMode === "upload" && <label className="project-create-upload"><Upload size={18} /><span>{sourceFile || "选择原著文件（TXT、DOCX、PDF）"}</span><input type="file" accept=".txt,.doc,.docx,.pdf" onChange={(e) => setSourceFile(e.target.files?.[0]?.name || "")} /></label>}

          <div className="project-create-divider" />
          <div className="project-create-section-title"><span>03</span><div><h2>项目封面</h2><p>选填，用于项目中心的视觉识别</p></div></div>
          <label className="project-create-cover-upload"><div className="cover-upload-preview">{coverFile ? <span>{coverFile}</span> : <><Upload size={20} /><b>上传封面图片</b><small>PNG / JPG，建议 16:9</small></>}</div><input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setCoverFile(e.target.files?.[0]?.name || "")} /></label>
        </section>

        <aside className="project-create-aside">
          <div className="project-create-preview">
            <div className="project-create-preview-cover"><span>{name.trim() ? name.trim().slice(0, 12) : "新项目"}</span><small>AI COMIC PROJECT</small></div>
            <div className="project-create-preview-body"><span className="preview-status">新建项目</span><h3>{name.trim() || "项目名称"}</h3><p>{genre} · {episodes === "custom" ? "集数待定" : episodes + " 集规划"}</p><div><FileText size={14} /> {description.trim() || "项目简介将在这里显示"}</div></div>
          </div>
          <div className="project-create-owner"><span className="owner-avatar">林</span><div><small>项目归属人员</small><b>林知远（当前用户）</b></div><span className="owner-default">默认</span></div>
          <div className="project-create-note"><b>创建后你可以</b><ul><li>在项目工作台推进七阶段创作流程</li><li>随时补充原著、人物和场景资料</li><li>查看阶段成果、任务状态与操作记录</li></ul></div>
        </aside>
      </div>

      <div className="project-create-actions"><button className="project-create-cancel" onClick={onCancel}>取消</button><button className="project-create-submit" onClick={submit}><FolderPlus size={16} /> 创建项目并进入工作台</button></div>
      <p className="project-create-footnote">原型演示：项目与文件信息仅保存在当前页面状态，不会上传文件或写入真实业务数据。</p>
    </div>
  );
}
