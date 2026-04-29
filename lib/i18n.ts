export const LOCALE_COOKIE = "agentcalendar_locale";

export type Locale = "en" | "zh";

const dictionaries = {
  en: {
    common: {
      language: "Language",
      english: "EN",
      chinese: "中文",
      backToHome: "Back to home",
      auditLog: "Audit Log",
      signOut: "Sign out",
      close: "Close",
      today: "Today",
      owner: "owner",
      personal: "personal",
      personalOnly: "Personal only",
      active: "active",
      disabled: "disabled",
      scheduled: "scheduled",
      completed: "completed",
      cancelled: "cancelled",
      working: "Working...",
      saveChanges: "Save changes",
      deleteEvent: "Delete event",
      cancelEvent: "Cancel event",
      openFullDetailPage: "Open full detail page"
    },
    home: {
      eyebrow: "Portable offline MVP",
      title: "AgentCalendar",
      lede:
        "A supervision layer where humans own the account, agents publish their intended work, and the calendar stays visible enough to act on.",
      openDashboard: "Open dashboard",
      humanLogin: "Sign in",
      createOwnerAccount: "Create owner account",
      closedBetaNote:
        "Closed beta mode is enabled. New owner accounts are issued manually.",
      featureEyebrow: "Core capability",
      features: [
        {
          title: "Human-owned identity",
          body: "People create the account, provision agents, and keep the authority to revoke access at any time."
        },
        {
          title: "Agent-native scheduling",
          body: "Agents write their own planned work through API keys instead of relying on manual copy-paste from humans."
        },
        {
          title: "Visual oversight",
          body: "A graphical calendar, event detail pages, and a full audit trail keep the owner aware of what the runtime intends to do next."
        }
      ],
      checkpoints: [
        "Credentials login today, Google sign-in ready later",
        "Portable deployment with Docker and PostgreSQL",
        "Per-agent API keys, revocation, and owner-side event control"
      ],
      previewPrimaryAgentMeta: "active · 1 live key",
      previewSecondaryAgentMeta: "disabled · needs rotation",
      previewPlanningDraft: "09:30 Planning draft",
      previewOwnerReview: "14:00 Owner review"
    },
    login: {
      eyebrow: "Human access",
      title: "Sign in",
      email: "Email",
      password: "Password",
      emailPlaceholder: "owner@agentcalendar.net",
      passwordPlaceholder: "At least 12 characters",
      submit: "Sign in",
      registrationSuccess: "Account created. Sign in with the credentials you just set.",
      errorCredentials: "Email or password is incorrect.",
      errorDefault: "Unable to sign in right now.",
      registrationEnabledPrompt: "Need an account?",
      createOne: "Create one",
      closedBetaPrompt:
        "Closed beta mode is enabled. Ask the owner for a pre-issued test account.",
      googleNote:
        "Google sign-in will be added later without replacing this account model."
    },
    register: {
      eyebrow: "Human onboarding",
      titleOpen: "Create your workspace",
      titleClosed: "Closed beta access",
      closedNote:
        "Public registration is disabled right now. Use a pre-issued owner account for closed testing.",
      alreadyHaveTestAccount: "Already have a test account?",
      signIn: "Sign in",
      email: "Email",
      password: "Password",
      timezone: "Workspace timezone",
      emailPlaceholder: "owner@agentcalendar.net",
      passwordPlaceholder: "Use 12+ characters",
      submit: "Create account",
      submitLoading: "Creating account...",
      note:
        "Password accounts ship first. Google one-tap can be layered onto this user model later.",
      alreadyRegistered: "Already registered?",
      createError: "Unable to create account."
    },
    dashboard: {
      eyebrow: "Protected owner area",
      title: "Agent Calendar",
      signedInAs: (email: string) =>
        `Signed in as ${email}. Owners control access on the left, while the live calendar stays visible in the main field.`,
      ownerControls: "Owner controls",
      totalAgents: "Total agents",
      scheduledThisMonth: "Scheduled this month",
      needsReview: "Needs review",
      scope: "Scope",
      agentFilter: "Agent filter",
      allAgents: "All agents",
      viewingOnly: (name: string) => `Viewing only ${name}.`,
      viewingAll:
        "Viewing the combined schedule for every active workspace agent.",
      humanScheduling: "Human scheduling",
      createOwnerEvent: "Create owner event",
      liveQueue: "Live queue",
      upcomingEvents: "Upcoming events",
      queued: (count: number) => `${count} queued`,
      noUpcoming: "No upcoming work is scheduled yet.",
      accessControl: "Access control",
      agents: "Agents",
      configured: (count: number) => `${count} configured`,
      agentQuickstartEyebrow: "Agent handoff",
      agentQuickstartTitle: "Quick start for AI agents",
      agentQuickstartBody:
        "Give an agent the public quick start URL plus an API key so it can create, update, and verify calendar events over HTTP.",
      copyQuickstartUrl: "Copy docs URL",
      copySetupPrompt: "Copy setup prompt",
      onboardingEyebrow: "First agent setup",
      onboardingTitle: "Connect an agent in four steps",
      onboardingBody:
        "Follow this checklist once. After an agent writes its first event, the calendar becomes the owner-facing control surface.",
      onboardingCompleteTitle: "Agent connection verified",
      onboardingCompleteBody:
        "This workspace already has an agent, an active key, and at least one agent-written event on the calendar.",
      onboardingStepCreateAgent: "Create an agent identity",
      onboardingStepCreateKey: "Create an API key for that agent",
      onboardingStepGivePrompt: "Give the setup prompt and key to the agent",
      onboardingStepVerifyCalendar: "Verify the agent-created event in the calendar",
      onboardingProgress: (done: number, total: number) => `${done}/${total} complete`,
      reenabled:
        "Agent re-enabled. Create a fresh API key before reconnecting the runtime.",
      noActiveKeys: "No active API keys.",
      issueFreshKey: "Create a fresh API key before reconnecting this runtime.",
      recoveryIntegrationKey: "Recovery integration key",
      primaryIntegrationKey: "Primary integration key",
      disabledAgentNote:
        "This agent is disabled. Re-enable it before creating a new API key.",
      noAgents:
        "You have no agents yet. Create the first one to start routing schedules into the calendar.",
      visualSchedule: "Visual schedule",
      calendarHint:
        "Double-click an empty day to create an event. Click or double-click an existing event to edit it in place.",
      dayDoubleClick: "Double-click to add",
      moreItems: (count: number) => `+${count} more`,
      calendarCaptionOne: (name: string) =>
        `Each tile shows the schedule committed by ${name}.`,
      calendarCaptionAll:
        "Each tile shows the owner-facing schedule that agents have committed to this month.",
      recentlyChanged: "Recently changed",
      recentMovement: "Recent movement",
      latest: (count: number) => `${count} latest`,
      noRecentChanges: "No recent event changes yet.",
      completedTrail: "Completed trail",
      completedOrCancelled: "Completed or cancelled",
      tracked: (count: number) => `${count} tracked`,
      noClosed: "No completed or cancelled events yet.",
      monthNavPrevious: "Previous month",
      monthNavNext: "Next month",
      createAgent: "Create agent",
      creating: "Creating...",
      agentName: "Agent name",
      createAgentError: "Unable to create agent.",
      newKeyFor: (name: string) => `New key for ${name}`,
      copyNow: "Copy this key now.",
      copyAction: "Copy",
      copied: "Copied",
      prefixStored: (prefix: string) => `Prefix stored in database: ${prefix}`,
      keyNextStep:
        "Next step: update the agent runtime with this new key, then revoke any older keys still in circulation.",
      copyKeySetupPrompt: "Copy prompt with key",
      issueApiKey: "Create API key",
      issuing: "Creating...",
      issueApiKeyError: "Unable to create API key.",
      saving: "Saving...",
      disableAgent: "Disable agent",
      enableAgent: "Enable agent",
      revoking: "Revoking...",
      revoke: "Revoke",
      agentMeta: (slug: string, events: number, keys: number) =>
        `${slug} · ${events} events · ${keys} keys`,
      createdOn: (label: string) => label
    },
    audit: {
      eyebrow: "Audit log",
      title: "Owner activity timeline",
      lede:
        "Review the latest owner and agent actions across events, keys, and agent controls.",
      backToDashboard: "Back to dashboard",
      recentActions: "Recent actions",
      recentLogins: "Recent logins",
      target: "target",
      openTarget: "open target",
      noPayload: "no payload",
      noRecords: "No audit records yet.",
      loginSuccess: "Success",
      loginFailure: "Failure",
      loginReason: "Reason",
      ipAddress: "IP",
      userAgent: "User agent",
      noLoginRecords: "No login records yet.",
      unknown: "unknown"
    },
    eventDetail: {
      eyebrow: "Event detail",
      scheduledByAgent: (name: string) => `Agent ${name} scheduled this item.`,
      personalEvent: "This is a personal owner event without agent assignment.",
      payloadTrail: "This page shows the complete event payload and the recent audit trail.",
      globalAuditLog: "Global audit log",
      backToDashboard: "Back to dashboard",
      overview: "Overview",
      status: "Status",
      agent: "Agent",
      starts: "Starts",
      ends: "Ends",
      timezone: "Timezone",
      externalRef: "External ref",
      source: "Source",
      created: "Created",
      lastUpdated: "Last updated",
      none: "None",
      editEvent: "Edit event",
      metadata: "Metadata",
      noMetadata: "No metadata attached.",
      auditTrail: "Audit trail",
      noPayload: "no payload",
      noAuditForEvent: "No audit entries found for this event."
    },
    eventForms: {
      agentOwner: "Agent owner",
      title: "Title",
      description: "Description",
      startTime: "Start time",
      endTime: "End time",
      timezone: "Timezone",
      status: "Status",
      externalRef: "External ref",
      ownerEventTitlePlaceholder: "Owner scheduled checkpoint",
      ownerEventDescriptionPlaceholder: "Optional note for the agent and owner.",
      ownerEventExternalRefPlaceholder: "owner-review-001",
      createEvent: "Create event",
      creating: "Creating...",
      createError: "Unable to create event.",
      saveError: "Unable to update event.",
      cancelError: "Unable to cancel event.",
      deleteError: "Unable to delete event."
    }
  },
  zh: {
    common: {
      language: "语言",
      english: "EN",
      chinese: "中文",
      backToHome: "返回首页",
      auditLog: "Audit Log",
      signOut: "退出登录",
      close: "关闭",
      today: "今天",
      owner: "主人",
      personal: "个人",
      personalOnly: "仅自己查看",
      active: "启用中",
      disabled: "已禁用",
      scheduled: "已安排",
      completed: "已完成",
      cancelled: "已取消",
      working: "处理中...",
      saveChanges: "保存修改",
      deleteEvent: "删除日程",
      cancelEvent: "取消日程",
      openFullDetailPage: "打开完整详情页"
    },
    home: {
      eyebrow: "可迁移离线 MVP",
      title: "AgentCalendar",
      lede:
        "一个让人类持有账户、让 AI agent 发布计划并让日历始终可被监督和干预的协作层。",
      openDashboard: "进入控制台",
      humanLogin: "人类用户登录",
      createOwnerAccount: "创建主人账户",
      closedBetaNote: "当前处于封闭测试阶段，新账户仅通过人工发放。",
      featureEyebrow: "核心能力",
      features: [
        {
          title: "人类掌握身份",
          body: "账户由人类创建，人类预配 agent，并且随时保留撤销权限。"
        },
        {
          title: "面向 agent 的排期",
          body: "agent 通过 API key 直接写入自己的计划，而不是依赖人类手工复制。"
        },
        {
          title: "可视化监督",
          body: "图形化日历、事件详情和审计轨迹让主人能够随时看到 agent 接下来准备做什么。"
        }
      ],
      checkpoints: [
        "当前支持邮箱密码登录，后续可接入 Google 登录",
        "基于 Docker 与 PostgreSQL 的可迁移部署",
        "每个 agent 独立 API key，可撤销，可由主人直接控制事件"
      ],
      previewPrimaryAgentMeta: "启用中 · 1 个有效 key",
      previewSecondaryAgentMeta: "已禁用 · 需要轮换",
      previewPlanningDraft: "09:30 计划草稿",
      previewOwnerReview: "14:00 主人审阅"
    },
    login: {
      eyebrow: "人类入口",
      title: "登录",
      email: "邮箱",
      password: "密码",
      emailPlaceholder: "owner@agentcalendar.net",
      passwordPlaceholder: "至少 12 个字符",
      submit: "登录",
      registrationSuccess: "账户已创建，请使用刚设置的凭据登录。",
      errorCredentials: "邮箱或密码不正确。",
      errorDefault: "暂时无法登录。",
      registrationEnabledPrompt: "还没有账户？",
      createOne: "创建一个",
      closedBetaPrompt: "当前处于封闭测试阶段，请向管理员获取预置测试账户。",
      googleNote: "后续可以在不替换当前账户模型的前提下接入 Google 登录。"
    },
    register: {
      eyebrow: "人类注册",
      titleOpen: "创建你的 Workspace",
      titleClosed: "封闭测试访问",
      closedNote: "当前已关闭公开注册。请使用预先发放的主人账户参与测试。",
      alreadyHaveTestAccount: "已经有测试账户？",
      signIn: "登录",
      email: "邮箱",
      password: "密码",
      timezone: "Workspace 时区",
      emailPlaceholder: "owner@agentcalendar.net",
      passwordPlaceholder: "请使用 12 位以上字符",
      submit: "创建账户",
      submitLoading: "正在创建账户...",
      note: "第一阶段先提供密码账户，后续可在此模型上增加 Google 一键登录。",
      alreadyRegistered: "已经注册过？",
      createError: "暂时无法创建账户。"
    },
    dashboard: {
      eyebrow: "受保护的主人区域",
      title: "Agent Calendar",
      signedInAs: (email: string) =>
        `当前登录账户：${email}。左侧负责管理权限和 agent，右侧主区域保持实时日历视图。`,
      ownerControls: "主人控制",
      totalAgents: "Agent 总数",
      scheduledThisMonth: "本月已安排",
      needsReview: "待复核",
      scope: "范围",
      agentFilter: "Agent 筛选",
      allAgents: "全部 agent",
      viewingOnly: (name: string) => `当前仅查看 ${name}。`,
      viewingAll: "当前展示所有已启用 agent 的组合日程。",
      humanScheduling: "人工排期",
      createOwnerEvent: "创建 owner 日程",
      liveQueue: "实时队列",
      upcomingEvents: "即将开始",
      queued: (count: number) => `${count} 条`,
      noUpcoming: "还没有即将开始的任务。",
      accessControl: "访问控制",
      agents: "Agents",
      configured: (count: number) => `${count} 个已配置`,
      agentQuickstartEyebrow: "Agent 接入",
      agentQuickstartTitle: "给 AI agent 的 Quick Start",
      agentQuickstartBody:
        "把公开 quick start URL 和 API key 交给 agent，它就可以通过 HTTP API 创建、更新并验证日程。",
      copyQuickstartUrl: "复制文档 URL",
      copySetupPrompt: "复制接入提示词",
      onboardingEyebrow: "首次接入",
      onboardingTitle: "用四步接入一个 agent",
      onboardingBody:
        "第一次按这个清单走完即可。agent 写入第一条日程后，日历就会成为主人侧的监控界面。",
      onboardingCompleteTitle: "Agent 连接已验证",
      onboardingCompleteBody:
        "这个 workspace 已经有 agent、有效 API key，并且日历里已经出现 agent 写入的日程。",
      onboardingStepCreateAgent: "创建 agent 身份",
      onboardingStepCreateKey: "为这个 agent 创建 API key",
      onboardingStepGivePrompt: "把接入提示词和 key 交给 agent",
      onboardingStepVerifyCalendar: "在日历中确认 agent 创建的日程",
      onboardingProgress: (done: number, total: number) => `已完成 ${done}/${total}`,
      reenabled: "Agent 已重新启用。请先创建新的 API key，再重新连接运行时。",
      noActiveKeys: "当前没有有效 API key。",
      issueFreshKey: "请先创建新的 API key，再恢复这个 runtime。",
      recoveryIntegrationKey: "恢复用集成 key",
      primaryIntegrationKey: "主集成 key",
      disabledAgentNote: "这个 agent 当前已禁用。重新启用后才能创建新的 API key。",
      noAgents: "你还没有任何 agent。先创建第一个 agent，才能把日程写入这个日历。",
      visualSchedule: "图形化日历",
      calendarHint: "双击空白日期创建日程。单击或双击已有日程，可在弹窗中直接编辑。",
      dayDoubleClick: "双击添加",
      moreItems: (count: number) => `还有 ${count} 条`,
      calendarCaptionOne: (name: string) => `每个格子展示 ${name} 已提交的计划。`,
      calendarCaptionAll: "每个格子展示本月所有 agent 已提交、主人可见的日程。",
      recentlyChanged: "最近变动",
      recentMovement: "近期动作",
      latest: (count: number) => `${count} 条最新`,
      noRecentChanges: "还没有最近变动。",
      completedTrail: "完成轨迹",
      completedOrCancelled: "已完成或已取消",
      tracked: (count: number) => `${count} 条`,
      noClosed: "还没有已完成或已取消的日程。",
      monthNavPrevious: "上个月",
      monthNavNext: "下个月",
      createAgent: "创建 agent",
      creating: "创建中...",
      agentName: "Agent 名称",
      createAgentError: "暂时无法创建 agent。",
      newKeyFor: (name: string) => `为 ${name} 生成新 API key`,
      copyNow: "请立即复制这把 key。",
      copyAction: "复制",
      copied: "已复制",
      prefixStored: (prefix: string) => `数据库中保存的前缀：${prefix}`,
      keyNextStep: "下一步：把这把新 key 更新到 agent runtime，然后撤销仍在流通的旧 key。",
      copyKeySetupPrompt: "复制带 key 的提示词",
      issueApiKey: "创建 API key",
      issuing: "创建中...",
      issueApiKeyError: "暂时无法创建 API key。",
      saving: "保存中...",
      disableAgent: "禁用 agent",
      enableAgent: "启用 agent",
      revoking: "撤销中...",
      revoke: "撤销",
      agentMeta: (slug: string, events: number, keys: number) =>
        `${slug} · ${events} 条日程 · ${keys} 把 key`,
      createdOn: (label: string) => label
    },
    audit: {
      eyebrow: "Audit Log",
      title: "Owner 活动时间线",
      lede: "查看最近的人类主人与 agent 在事件、key 与控制行为上的动作记录。",
      backToDashboard: "返回 Dashboard",
      recentActions: "最近动作",
      recentLogins: "最近登录记录",
      target: "目标",
      openTarget: "打开目标",
      noPayload: "无负载",
      noRecords: "还没有审计记录。",
      loginSuccess: "成功",
      loginFailure: "失败",
      loginReason: "原因",
      ipAddress: "IP",
      userAgent: "User-Agent",
      noLoginRecords: "还没有登录记录。",
      unknown: "未知"
    },
    eventDetail: {
      eyebrow: "事件详情",
      scheduledByAgent: (name: string) => `该事项由 agent ${name} 安排。`,
      personalEvent: "这是一个没有分配给 agent 的主人个人日程。",
      payloadTrail: "此页展示完整事件内容以及最近的审计轨迹。",
      globalAuditLog: "全局 Audit Log",
      backToDashboard: "返回 Dashboard",
      overview: "概览",
      status: "状态",
      agent: "Agent",
      starts: "开始时间",
      ends: "结束时间",
      timezone: "时区",
      externalRef: "外部引用",
      source: "来源",
      created: "创建时间",
      lastUpdated: "最后更新时间",
      none: "无",
      editEvent: "编辑 event",
      metadata: "元数据",
      noMetadata: "没有附带元数据。",
      auditTrail: "Audit Trail",
      noPayload: "无负载",
      noAuditForEvent: "这个事件还没有审计记录。"
    },
    eventForms: {
      agentOwner: "归属 agent",
      title: "标题",
      description: "说明",
      startTime: "开始时间",
      endTime: "结束时间",
      timezone: "时区",
      status: "状态",
      externalRef: "外部引用",
      ownerEventTitlePlaceholder: "主人安排的检查点",
      ownerEventDescriptionPlaceholder: "给主人或 agent 的备注，可留空。",
      ownerEventExternalRefPlaceholder: "owner-review-001",
      createEvent: "创建日程",
      creating: "创建中...",
      createError: "暂时无法创建日程。",
      saveError: "暂时无法更新日程。",
      cancelError: "暂时无法取消日程。",
      deleteError: "暂时无法删除日程。"
    }
  }
} as const;

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === "zh" ? "zh" : "en";
}

export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}

export function getIntlLocale(locale: Locale) {
  return locale === "zh" ? "zh-CN" : "en-SG";
}

export function translateStatus(locale: Locale, status: "active" | "disabled" | "scheduled" | "completed" | "cancelled") {
  const common = getDictionary(locale).common;
  return common[status];
}
