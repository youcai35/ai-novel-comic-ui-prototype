// 能力工作空间 · 模拟数据层（独立原型专用，不连接任何真实服务）
export type CapabilityKind = "prompt" | "rule" | "model" | "skill" | "context" | "dependency";
export type CapabilitySection = "overview" | CapabilityKind | "diagnostics";
export type ItemStatus = "正常" | "草稿" | "待检查" | "已停用" | "已归档";
export type VarType = "String" | "Number" | "Boolean" | "Object" | "Array" | "Enum";

export interface Variable {
  name: string;
  label: string;
  type: VarType;
  required: boolean;
  defaultValue: string;
  constraint: string;
  sample: string;
  description: string;
}
export interface Condition { field: string; op: string; value: string; }
export interface FactRow { name: string; type: string; value: string; }
export interface InOutField { name: string; type: string; required: boolean; note: string; }
export interface StructField { name: string; type: string; source: string; note: string; }
export interface ParamRow { key: string; value: string; }

export interface CapabilityItem {
  id: string;
  kind: CapabilityKind;
  name: string;
  identifier: string;
  description: string;
  scene: string;
  status: ItemStatus;
  version: string;
  updated: string;
  owner: string;
  category: string;
  body: string;
  refs: number;
  tags: string[];
  variables?: Variable[];
  conditions?: Condition[];
  facts?: FactRow[];
  inputs?: InOutField[];
  outputs?: InOutField[];
  fields?: StructField[];
  params?: ParamRow[];
  enabled?: boolean;
  credential?: string;
  dependsOn?: string[];
  usedBy?: string[];
  note?: string;
}

export interface VersionRecord {
  id: string;
  label: string;
  note: string;
  author: string;
  time: string;
  immutable: boolean;
  body: string;
  refs: number;
}

export interface RunRecord {
  id: string;
  name: string;
  type: "能力验证" | "业务生产";
  status: "成功" | "失败" | "运行中" | "等待处理";
  ability: string;
  version: string;
  task: string;
  time: string;
  duration: string;
  reason: string;
  detail: string;
}

export interface TodoItem { id: string; text: string; section: CapabilitySection; itemId?: string; tone: "warn" | "info" | "danger"; }
export interface ActivityItem { id: string; text: string; target: string; time: string; section: CapabilitySection; itemId?: string; }
export interface DepNode { id: string; label: string; kind: CapabilityKind; x: number; y: number; status: "正常" | "待检查" | "缺失"; }
export interface DepEdge { from: string; to: string; type: "引用" | "依赖" | "组合"; }

export const KIND_META: Record<CapabilityKind, { label: string; desc: string; eyebrow: string; intro: string; unit: string }> = {
  prompt: { label: "Prompt", desc: "提示词模板与版本管理", eyebrow: "PROMPT STUDIO", intro: "设计提示词正文与变量，校验引用，测试渲染并发布不可变版本。", unit: "个提示词" },
  rule: { label: "Rule", desc: "规则与条件判断", eyebrow: "RULE STUDIO", intro: "用结构化条件、表达式和事实定义描述规则逻辑，并做匹配测试。", unit: "条规则" },
  model: { label: "Model", desc: "模型与服务配置", eyebrow: "MODEL STUDIO", intro: "维护 Provider、模型参数与 Profile，凭据仅以引用方式展示。", unit: "个配置" },
  skill: { label: "Skill", desc: "专业能力包", eyebrow: "SKILL WORKSPACE", intro: "以 Markdown 等专业文件维护 Skill 包，支持在线编辑、ZIP 导入导出、检查、发布和版本管理。", unit: "个 Skill" },
  context: { label: "Context", desc: "上下文管理", eyebrow: "CONTEXT STUDIO", intro: "设计上下文结构与字段，预览数据组织并进行校验。", unit: "个上下文" },
  dependency: { label: "Dependency", desc: "能力依赖关系", eyebrow: "DEPENDENCY MAP", intro: "查看上下游依赖、检查循环与缺失依赖，并分析变更影响范围。", unit: "条关系" },
};

export const SECTION_TITLE: Record<CapabilitySection, string> = {
  overview: "Skill 能力库",
  prompt: "Prompt 编辑器",
  rule: "平台内部校验",
  model: "Model 配置工作区",
  skill: "Skill 能力库",
  context: "Context 管理工作区",
  dependency: "内部能力关系",
  diagnostics: "运行与诊断",
};

const v = (
  name: string, label: string, type: VarType, required: boolean,
  defaultValue: string, constraint: string, sample: string, description: string
): Variable => ({ name, label, type, required, defaultValue, constraint, sample, description });

export const INITIAL_ITEMS: CapabilityItem[] = [
  {
    id: "prompt.novel_analysis", kind: "prompt", name: "原著分析助手", identifier: "prompt.novel_analysis",
    description: "分析原著章节结构、人物关系与叙事线索，输出结构化摘要。", scene: "原著理解", status: "正常",
    version: "v1.2", updated: "今天 09:32", owner: "能力维护组", refs: 6, tags: ["原著", "结构化输出"],
    body: "你是资深漫剧编剧。请阅读以下章节原文，输出结构化分析。\n\n【章节原文】\n{{chapter_text}}\n\n【分析重点】\n{{focus}}\n\n要求：\n1. 用不超过 {{max_length}} 字概括主线事件；\n2. 列出出场人物及关系变化；\n3. 标注可改编为分镜的关键场景；\n4. 仅依据原文，不补充不存在的事实。",
    category: "内容理解",
    variables: [
      v("chapter_text", "章节原文", "String", true, "", "长度 200–20000 字", "雨夜，旧城的钟楼敲了三下……", "待分析的原著章节正文"),
      v("focus", "分析重点", "String", false, "人物关系", "单选或多选，逗号分隔", "人物关系,伏笔", "本次分析需要重点关注的维度"),
      v("max_length", "摘要上限", "Number", false, "300", "100–1000", "300", "主线事件摘要的最大字数"),
    ],
    dependsOn: ["context.novel_world"], usedBy: ["skill.chapter_split", "dep.script_pipeline"],
  },
  {
    id: "prompt.script_dialogue", kind: "prompt", name: "剧本对白生成", identifier: "prompt.script_dialogue",
    description: "根据场景卡与角色设定生成符合人设的剧本对白。", scene: "剧本创作", status: "正常",
    version: "v2.0", updated: "今天 08:46", owner: "能力维护组", refs: 4, tags: ["剧本", "对白"],
    body: "请为场景 {{scene_name}} 生成对白。\n角色：{{characters}}\n情绪基调：{{tone}}\n\n约束：每人单次发言不超过 3 句；保持角色语言习惯；不要旁白。",
    category: "内容生成",
    variables: [
      v("scene_name", "场景名称", "String", true, "", "非空", "旧书店 · 夜", "当前场景名称"),
      v("characters", "出场角色", "Array", true, "", "至少 1 个角色", "林照, 沈砚", "参与对白的角色列表"),
      v("tone", "情绪基调", "Enum", false, "克制", "克制/紧张/温情/压抑", "克制", "对白整体情绪"),
    ],
    dependsOn: ["context.character_bible"], usedBy: ["dep.script_pipeline"],
  },
  {
    id: "prompt.character_consistency", kind: "prompt", name: "角色设定一致性检查", identifier: "prompt.character_consistency",
    description: "比对生成内容与角色设定集，标记外貌、性格与称呼冲突。", scene: "视觉资产", status: "待检查",
    version: "v0.9", updated: "昨天 17:20", owner: "能力维护组", refs: 2, tags: ["校验", "角色"],
    body: "请检查以下生成内容是否与角色设定一致。\n\n【角色设定】\n{{character_bible}}\n【待检内容】\n{{content}}\n\n按冲突类型逐条列出，未发现冲突时输出「无冲突」。",
    category: "质量校验",
    variables: [
      v("character_bible", "角色设定", "Object", true, "", "需引用 Context", "角色设定集 v1.1", "角色设定上下文对象"),
      v("content", "待检内容", "String", true, "", "非空", "她把铜钥匙递给来人……", "需要检查的生成内容"),
    ],
    dependsOn: ["context.character_bible"], usedBy: ["dep.review_pipeline"],
  },
  {
    id: "prompt.storyboard_caption", kind: "prompt", name: "分镜描述生成", identifier: "prompt.storyboard_caption",
    description: "把剧本文本转换为可用于视觉生成的分镜画面描述。", scene: "分镜生产", status: "草稿",
    version: "v0.3", updated: "11 月 27 日", owner: "能力维护组", refs: 0, tags: ["分镜", "草稿"],
    body: "把以下剧本片段拆成 {{shot_count}} 个镜头。\n\n{{script_excerpt}}\n\n每镜头输出：景别、运镜、画面主体、光线、时长。",
    category: "内容生成",
    variables: [
      v("script_excerpt", "剧本片段", "String", true, "", "非空", "雨停在屋檐下，她抬头看向钟楼。", "待拆分的剧本内容"),
      v("shot_count", "镜头数量", "Number", false, "4", "1–12", "4", "期望生成的镜头数"),
    ],
    dependsOn: [], usedBy: [],
  },
  {
    id: "rule.continuity_check", kind: "rule", name: "剧情连续性校验", identifier: "rule.continuity_check",
    description: "检查分集之间人物状态、道具与时间线是否连续。", scene: "审核交付", status: "正常",
    version: "v1.4", updated: "今天 09:12", owner: "规则组", refs: 5, tags: ["连续性", "审核"],
    body: "当「分集序号」变化时，校验人物状态与道具持有关系是否延续上一集结论。",
    category: "质量校验",
    conditions: [
      { field: "episode_index", op: "大于", value: "1" },
      { field: "character_state.source", op: "等于", value: "上一集结论" },
      { field: "prop_holding.changed", op: "等于", value: "true" },
    ],
    facts: [
      { name: "episode_index", type: "Number", value: "3" },
      { name: "character_state.source", type: "String", value: "上一集结论" },
      { name: "prop_holding.changed", type: "Boolean", value: "false" },
    ],
    dependsOn: ["context.episode_state"], usedBy: ["dep.review_pipeline"],
  },
  {
    id: "rule.character_name_norm", kind: "rule", name: "角色命名规范", identifier: "rule.character_name_norm",
    description: "统一角色称呼，拦截别名、错别字与未登记人物。", scene: "剧本创作", status: "正常",
    version: "v1.1", updated: "昨天 15:32", owner: "规则组", refs: 3, tags: ["命名", "规范"],
    body: "剧本中出现的角色名必须存在于角色设定集，别名需通过映射表转换。",
    category: "内容规范",
    conditions: [
      { field: "character_name", op: "属于", value: "角色设定集" },
      { field: "alias_map.hit", op: "等于", value: "true" },
    ],
    facts: [
      { name: "character_name", type: "String", value: "林照" },
      { name: "alias_map.hit", type: "Boolean", value: "true" },
    ],
    dependsOn: ["context.character_bible"], usedBy: ["dep.script_pipeline"],
  },
  {
    id: "rule.scene_length_limit", kind: "rule", name: "场景时长上限", identifier: "rule.scene_length_limit",
    description: "限制单场景时长，避免生成超出交付规格的分镜。", scene: "分镜生产", status: "草稿",
    version: "v0.2", updated: "11 月 26 日", owner: "规则组", refs: 0, tags: ["分镜", "草稿"],
    body: "单场景总时长不得超过设定上限，超出时标记为待裁剪。",
    category: "交付规格",
    conditions: [{ field: "scene.duration_sec", op: "小于等于", value: "180" }],
    facts: [{ name: "scene.duration_sec", type: "Number", value: "210" }],
    dependsOn: [], usedBy: [],
  },
  {
    id: "model.text_primary", kind: "model", name: "主文本模型", identifier: "model.text_primary",
    description: "用于剧本、分镜与提示词渲染的主文本生成模型。", scene: "通用生成", status: "正常",
    version: "v3.1", updated: "今天 10:02", owner: "平台组", refs: 9, tags: ["文本", "主力"],
    body: "Provider：Studio Cloud / Model：compose-text-pro / Profile：balanced-v3",
    category: "文本生成", enabled: true, credential: "cred://studio-cloud/prod-text",
    params: [
      { key: "temperature", value: "0.7" }, { key: "top_p", value: "0.9" },
      { key: "max_tokens", value: "4096" }, { key: "timeout_ms", value: "30000" },
    ],
    dependsOn: [], usedBy: ["dep.script_pipeline", "dep.visual_pipeline"],
  },
  {
    id: "model.image_primary", kind: "model", name: "视觉生成模型", identifier: "model.image_primary",
    description: "用于分镜画面与视觉资产生成的图像模型。", scene: "视觉生成", status: "正常",
    version: "v2.2", updated: "昨天 16:40", owner: "平台组", refs: 7, tags: ["图像", "主力"],
    body: "Provider：Studio Cloud / Model：compose-image-xl / Profile：cinematic-v2",
    category: "图像生成", enabled: true, credential: "cred://studio-cloud/prod-image",
    params: [
      { key: "resolution", value: "1536x1024" }, { key: "steps", value: "32" },
      { key: "guidance", value: "7.5" }, { key: "seed_policy", value: "per-shot" },
    ],
    dependsOn: ["context.novel_world"], usedBy: ["dep.visual_pipeline"],
  },
  {
    id: "model.text_backup", kind: "model", name: "备用文本模型", identifier: "model.text_backup",
    description: "主模型不可用时的降级模型，当前停用。", scene: "通用生成", status: "已停用",
    version: "v1.0", updated: "11 月 20 日", owner: "平台组", refs: 0, tags: ["文本", "备用"],
    body: "Provider：Alt Cloud / Model：compose-text-lite / Profile：economy-v1",
    category: "文本生成", enabled: false, credential: "cred://alt-cloud/backup",
    params: [{ key: "temperature", value: "0.5" }, { key: "max_tokens", value: "2048" }],
    dependsOn: [], usedBy: [],
  },
  {
    id: "skill.chapter_split", kind: "skill", name: "章节切分", identifier: "skill.chapter_split",
    description: "把长篇原著按叙事单元切分为可生产的章节。", scene: "原著理解", status: "正常",
    version: "v1.3", updated: "今天 09:40", owner: "能力维护组", refs: 4, tags: ["切分", "原著"],
    body: "按场景转换、时间跳跃与视角切换识别章节边界，输出章节列表与摘要。",
    category: "内容处理",
    inputs: [
      { name: "novel_text", type: "String", required: true, note: "原著全文" },
      { name: "target_count", type: "Number", required: false, note: "期望章节数" },
    ],
    outputs: [
      { name: "chapters", type: "Array", required: true, note: "章节列表，含标题与边界" },
      { name: "summary", type: "String", required: true, note: "全书摘要" },
    ],
    params: [{ key: "min_chapter_chars", value: "1200" }, { key: "boundary_sensitivity", value: "medium" }],
    dependsOn: ["prompt.novel_analysis", "context.novel_world"], usedBy: ["dep.script_pipeline"],
  },
  {
    id: "skill.shot_expand", kind: "skill", name: "镜头扩展", identifier: "skill.shot_expand",
    description: "把场景描述扩展为可执行的镜头序列。", scene: "分镜生产", status: "正常",
    version: "v2.0", updated: "昨天 14:18", owner: "能力维护组", refs: 5, tags: ["分镜", "扩展"],
    body: "依据场景卡、角色设定与风格约束，生成镜头序列及参数。",
    category: "内容处理",
    inputs: [
      { name: "scene_card", type: "Object", required: true, note: "场景卡" },
      { name: "shot_count", type: "Number", required: false, note: "镜头数量" },
    ],
    outputs: [
      { name: "shots", type: "Array", required: true, note: "镜头列表" },
      { name: "warnings", type: "Array", required: false, note: "参数告警" },
    ],
    params: [{ key: "default_shot_size", value: "中景" }, { key: "max_duration_sec", value: "12" }],
    dependsOn: ["prompt.storyboard_caption", "model.text_primary"], usedBy: ["dep.visual_pipeline"],
  },
  {
    id: "skill.asset_match", kind: "skill", name: "视觉资产匹配", identifier: "skill.asset_match",
    description: "为镜头匹配已有的角色与场景资产。", scene: "视觉资产", status: "草稿",
    version: "v0.4", updated: "11 月 27 日", owner: "能力维护组", refs: 0, tags: ["资产", "草稿"],
    body: "根据镜头描述检索资产库，返回候选资产及相似度。",
    category: "内容处理",
    inputs: [{ name: "shot_description", type: "String", required: true, note: "镜头画面描述" }],
    outputs: [{ name: "assets", type: "Array", required: true, note: "候选资产" }],
    params: [{ key: "top_k", value: "5" }],
    dependsOn: [], usedBy: [],
  },
  {
    id: "context.novel_world", kind: "context", name: "世界观上下文", identifier: "context.novel_world",
    description: "沉淀原著世界观、地理、势力与时间线设定。", scene: "通用上下文", status: "正常",
    version: "v1.1", updated: "今天 08:12", owner: "内容组", refs: 8, tags: ["世界观", "基础"],
    body: "按「世界设定 / 地理 / 势力 / 时间线」四层组织，供提示词与技能引用。",
    category: "知识结构",
    fields: [
      { name: "world_rules", type: "Object", source: "原著解析", note: "世界运行规则" },
      { name: "locations", type: "Array", source: "人工整理", note: "地点清单" },
      { name: "factions", type: "Array", source: "原著解析", note: "势力关系" },
      { name: "timeline", type: "Array", source: "人工整理", note: "关键时间线" },
    ],
    params: [{ key: "organization", value: "按主题" }, { key: "retrieval", value: "语义检索（模拟）" }],
    dependsOn: [], usedBy: ["prompt.novel_analysis", "skill.chapter_split"],
  },
  {
    id: "context.character_bible", kind: "context", name: "角色设定集", identifier: "context.character_bible",
    description: "统一管理角色外貌、性格、称呼与关系。", scene: "通用上下文", status: "正常",
    version: "v1.1", updated: "昨天 11:05", owner: "内容组", refs: 6, tags: ["角色", "基础"],
    body: "以角色为主键组织设定，支持别名映射与版本追溯。",
    category: "知识结构",
    fields: [
      { name: "appearance", type: "Object", source: "人工整理", note: "外貌特征" },
      { name: "personality", type: "String", source: "原著解析", note: "性格描述" },
      { name: "aliases", type: "Array", source: "人工整理", note: "别名映射" },
      { name: "relations", type: "Object", source: "原著解析", note: "人物关系" },
    ],
    params: [{ key: "organization", value: "按角色" }, { key: "retrieval", value: "精确匹配（模拟）" }],
    dependsOn: [], usedBy: ["prompt.script_dialogue", "rule.character_name_norm"],
  },
  {
    id: "context.episode_state", kind: "context", name: "分集状态", identifier: "context.episode_state",
    description: "记录每集结束时的人物与道具状态，支撑连续性校验。", scene: "审核交付", status: "草稿",
    version: "v0.2", updated: "11 月 26 日", owner: "内容组", refs: 0, tags: ["状态", "草稿"],
    body: "按分集编号记录状态快照，供规则与审核读取。",
    category: "知识结构",
    fields: [
      { name: "episode_index", type: "Number", source: "生产流程", note: "分集序号" },
      { name: "character_state", type: "Object", source: "生产流程", note: "人物状态" },
      { name: "prop_holding", type: "Object", source: "生产流程", note: "道具持有" },
    ],
    params: [{ key: "organization", value: "按分集" }],
    dependsOn: [], usedBy: ["rule.continuity_check"],
  },
  {
    id: "dep.script_pipeline", kind: "dependency", name: "剧本生产依赖链", identifier: "dep.script_pipeline",
    description: "从原著理解到剧本创作的上下游能力引用关系。", scene: "剧本创作", status: "正常",
    version: "v1.2", updated: "今天 09:50", owner: "平台组", refs: 7, tags: ["生产链", "主干"],
    body: "原著分析 → 章节切分 → 角色设定 → 剧本对白 → 命名规范",
    category: "生产链",
    dependsOn: ["prompt.novel_analysis", "skill.chapter_split", "context.character_bible"],
    usedBy: ["dep.review_pipeline"],
  },
  {
    id: "dep.visual_pipeline", kind: "dependency", name: "视觉生成依赖链", identifier: "dep.visual_pipeline",
    description: "分镜、资产与视觉模型之间的组合关系。", scene: "视觉生成", status: "正常",
    version: "v1.0", updated: "昨天 16:20", owner: "平台组", refs: 5, tags: ["生产链", "视觉"],
    body: "分镜描述 → 镜头扩展 → 文本/图像模型 → 视觉资产",
    category: "生产链",
    dependsOn: ["prompt.storyboard_caption", "skill.shot_expand", "model.image_primary"],
    usedBy: ["dep.review_pipeline"],
  },
  {
    id: "dep.review_pipeline", kind: "dependency", name: "审核依赖链", identifier: "dep.review_pipeline",
    description: "连续性校验与一致性检查所依赖的能力与上下文。", scene: "审核交付", status: "待检查",
    version: "v0.8", updated: "昨天 17:20", owner: "平台组", refs: 2, tags: ["审核", "待检查"],
    body: "连续性规则 → 分集状态 → 一致性检查（存在缺失依赖）",
    category: "生产链",
    dependsOn: ["rule.continuity_check", "context.episode_state", "prompt.character_consistency"],
    usedBy: [],
  },
];

export const INITIAL_VERSIONS: Record<string, VersionRecord[]> = Object.fromEntries(
  INITIAL_ITEMS.map((item, i) => {
    const publishedCount = item.status === "草稿" ? 0 : 2;
    const list: VersionRecord[] = [];
    for (let n = publishedCount; n >= 1; n--) {
      list.push({
        id: `${item.id}@v${n}.${i % 3}`, label: `v${n}.${i % 3}`,
        note: n === publishedCount ? "补充变量约束与校验说明" : "初始发布",
        author: item.owner, time: n === publishedCount ? item.updated : "11 月 18 日",
        immutable: true, body: item.body, refs: Math.max(0, item.refs - n),
      });
    }
    list.unshift({
      id: `${item.id}@draft`, label: "当前草稿", note: "工作副本，可编辑，尚未发布",
      author: item.owner, time: item.updated, immutable: false, body: item.body, refs: 0,
    });
    return [item.id, list];
  })
);

export const RUN_RECORDS: RunRecord[] = [
  { id: "RUN-1042", name: "角色设定一致性检查", type: "能力验证", status: "失败", ability: "prompt.character_consistency", version: "v0.9", task: "TASK-90826", time: "今天 09:12", duration: "1.8s", reason: "变量 character_bible 未绑定 Context（本地校验失败）", detail: "本地配置校验在渲染前中断；未发起任何真实模型调用。已在校验提示中标记缺失引用。" },
  { id: "RUN-1041", name: "Prompt 变量渲染测试", type: "能力验证", status: "成功", ability: "prompt.novel_analysis", version: "v1.2", task: "TASK-90824", time: "今天 09:08", duration: "0.3s", reason: "—", detail: "本地模板渲染：3 个变量全部注入成功，未连接真实模型服务。" },
  { id: "RUN-1040", name: "连续性规则匹配测试", type: "能力验证", status: "成功", ability: "rule.continuity_check", version: "v1.4", task: "TASK-90821", time: "今天 08:46", duration: "0.2s", reason: "—", detail: "输入事实 3 项，命中 2 项条件，1 项未命中已在结果中定位。" },
  { id: "RUN-1039", name: "分镜脚本生成", type: "业务生产", status: "运行中", ability: "skill.shot_expand", version: "v2.0", task: "TASK-90818", time: "今天 08:31", duration: "—", reason: "—", detail: "业务生产任务由任务中心统一追踪；此处仅展示能力侧运行记录（模拟）。" },
  { id: "RUN-1038", name: "第 03 集视觉生成", type: "业务生产", status: "失败", ability: "model.image_primary", version: "v2.2", task: "TASK-90802", time: "昨天 17:20", duration: "12.4s", reason: "生产任务失败：上游分镜参数不完整（模拟）", detail: "该记录来自业务生产链路，关联能力版本保持发布时的不可变版本。" },
  { id: "RUN-1037", name: "Rule 规则测试", type: "能力验证", status: "成功", ability: "rule.character_name_norm", version: "v1.1", task: "TASK-90794", time: "昨天 15:32", duration: "0.2s", reason: "—", detail: "本地规则匹配：角色名与别名映射均命中。" },
  { id: "RUN-1036", name: "Model 连接测试", type: "能力验证", status: "等待处理", ability: "model.text_primary", version: "v3.1", task: "TASK-90788", time: "昨天 14:10", duration: "—", reason: "真实连接尚未接入（原型）", detail: "原型仅执行本地配置校验；真实 Provider 调用能力未接入。" },
  { id: "RUN-1035", name: "Context 结构预览", type: "能力验证", status: "成功", ability: "context.novel_world", version: "v1.1", task: "TASK-90780", time: "昨天 11:05", duration: "0.1s", reason: "—", detail: "结构预览生成 4 个字段节点，校验通过。" },
];

export const TODOS: TodoItem[] = [
  { id: "TD-1", text: "角色设定一致性检查：变量 character_bible 未绑定 Context", section: "prompt", itemId: "prompt.character_consistency", tone: "danger" },
  { id: "TD-2", text: "审核依赖链存在缺失依赖 context.episode_state（草稿）", section: "dependency", itemId: "dep.review_pipeline", tone: "warn" },
  { id: "TD-3", text: "分镜描述生成仍是草稿，等待校验后发布", section: "prompt", itemId: "prompt.storyboard_caption", tone: "info" },
  { id: "TD-4", text: "2 条能力验证记录失败，建议查看运行详情", section: "diagnostics", tone: "warn" },
];

export const ACTIVITIES: ActivityItem[] = [
  { id: "AC-1", text: "发布 主文本模型 v3.1", target: "model.text_primary", time: "今天 10:02", section: "model", itemId: "model.text_primary" },
  { id: "AC-2", text: "更新 章节切分 输入参数", target: "skill.chapter_split", time: "今天 09:40", section: "skill", itemId: "skill.chapter_split" },
  { id: "AC-3", text: "保存 原著分析助手 草稿", target: "prompt.novel_analysis", time: "今天 09:32", section: "prompt", itemId: "prompt.novel_analysis" },
  { id: "AC-4", text: "调整 剧本生产依赖链 上下游引用", target: "dep.script_pipeline", time: "今天 09:50", section: "dependency", itemId: "dep.script_pipeline" },
];

export const DEP_NODES: DepNode[] = [
  { id: "cw", label: "世界观上下文", kind: "context", x: 90, y: 60, status: "正常" },
  { id: "pa", label: "原著分析助手", kind: "prompt", x: 300, y: 30, status: "正常" },
  { id: "cs", label: "章节切分", kind: "skill", x: 510, y: 30, status: "正常" },
  { id: "cb", label: "角色设定集", kind: "context", x: 300, y: 155, status: "正常" },
  { id: "sd", label: "剧本对白生成", kind: "prompt", x: 510, y: 155, status: "正常" },
  { id: "rn", label: "角色命名规范", kind: "rule", x: 720, y: 155, status: "正常" },
  { id: "sp", label: "分镜描述生成", kind: "prompt", x: 90, y: 280, status: "待检查" },
  { id: "se", label: "镜头扩展", kind: "skill", x: 300, y: 280, status: "正常" },
  { id: "im", label: "视觉生成模型", kind: "model", x: 510, y: 280, status: "正常" },
  { id: "es", label: "分集状态（草稿）", kind: "context", x: 720, y: 280, status: "缺失" },
  { id: "rc", label: "连续性校验", kind: "rule", x: 510, y: 390, status: "待检查" },
];

export const DEP_EDGES: DepEdge[] = [
  { from: "cw", to: "pa", type: "引用" }, { from: "cw", to: "im", type: "引用" },
  { from: "pa", to: "cs", type: "依赖" }, { from: "cb", to: "sd", type: "引用" },
  { from: "cs", to: "sd", type: "组合" }, { from: "sd", to: "rn", type: "依赖" },
  { from: "sp", to: "se", type: "依赖" }, { from: "se", to: "im", type: "依赖" },
  { from: "es", to: "rc", type: "依赖" }, { from: "rc", to: "im", type: "组合" },
];

export const VAR_TYPES: VarType[] = ["String", "Number", "Boolean", "Object", "Array", "Enum"];
export const KIND_ORDER: CapabilityKind[] = ["prompt", "rule", "model", "skill", "context", "dependency"];

// —— Prompt 变量校验：定义检查与测试输入共用 ——
export function parseConstraint(constraint: string) {
  const range = (constraint || "").match(/(\d+)\s*[–~—-]\s*(\d+)/);
  const options = (constraint || "").split(/[\/、]/).map((s) => s.trim()).filter(Boolean);
  return {
    min: range ? Number(range[1]) : undefined,
    max: range ? Number(range[2]) : undefined,
    enumOptions: options.length > 1 ? options : [],
    nonEmpty: /非空|至少\s*1|不能为空/.test(constraint || ""),
  };
}

export function validateVarValue(v: Variable, raw: string): string[] {
  const value = (raw || "").trim();
  const c = parseConstraint(v.constraint || "");
  const label = v.label || v.name;
  if (!value) return v.required ? [`${label}（${v.name}）为必填变量`] : [];
  const problems: string[] = [];
  if (v.type === "Number" && !Number.isFinite(Number(value))) problems.push(`${label} 需要数字，当前为「${value}」`);
  if (v.type === "Boolean" && !/^(true|false|是|否|1|0)$/i.test(value)) problems.push(`${label} 需要 true / false`);
  if (c.enumOptions.length > 0 && !c.enumOptions.includes(value)) problems.push(`${label} 需为 ${c.enumOptions.join(" / ")} 之一`);
  if (v.type === "Array" && value.split(/[,，]/).map((s) => s.trim()).filter(Boolean).length === 0) problems.push(`${label} 至少需要 1 项`);
  const measured = v.type === "Number" ? Number(value) : value.length;
  if (c.min !== undefined && measured < c.min) problems.push(`${label} 小于约束下限 ${c.min}`);
  if (c.max !== undefined && measured > c.max) problems.push(`${label} 超过约束上限 ${c.max}`);
  return problems;
}

// —— 交互契约（组件间共享，避免重复定义） ——
export type NoticeTone = "info" | "success" | "error" | "warn";
export type Scenario = "normal" | "saveFail" | "publishFail" | "conflict" | "forbidden";
export type PanelKind = "versions" | "references" | "test" | "run" | "new" | "variable" | "status" | "impact" | "detail";
export interface PanelState {
  kind: PanelKind;
  itemId?: string;
  runId?: string;
  versionId?: string;
  nodeId?: string;
  editVar?: number;
  targetKind?: CapabilityKind;
}

export interface CapabilityActions {
  notify: (msg: string, tone?: NoticeTone) => void;
  update: (itemId: string, patch: Partial<CapabilityItem>) => void;
  save: (itemId: string) => void;
  validate: (itemId: string) => string[];
  publish: (itemId: string) => void;
  duplicate: (itemId: string) => void;
  create: (kind: CapabilityKind) => void;
  toggleEnabled: (itemId: string) => void;
  toggleArchive: (itemId: string) => void;
  openPanel: (panel: PanelState) => void;
  goto: (section: CapabilitySection, itemId?: string) => void;
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
}

export interface EditorProps {
  items: CapabilityItem[];
  item: CapabilityItem;
  versions: VersionRecord[];
  issues: string[];
  actions: CapabilityActions;
  dirty: boolean;
  externalQuery: string;
  focusMode: boolean;
  setFocusMode: (v: boolean) => void;
}

export const SCENARIO_LABEL: Record<Scenario, string> = {
  normal: "正常（默认）",
  saveFail: "模拟：保存失败",
  publishFail: "模拟：发布失败",
  conflict: "模拟：编辑冲突",
  forbidden: "模拟：权限不足",
};

export const SCENARIO_ORDER: Scenario[] = ["normal", "saveFail", "publishFail", "conflict", "forbidden"];
