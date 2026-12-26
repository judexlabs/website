import type { DocketPrivacyBundle } from '@/data/privacy-docket';
import { hashLegalSource } from '@/data/privacy-extension';

export interface DocketDataRowZh {
  readonly dataCategory: string;
  readonly dataCategoryZh: string;
  readonly whatIsProcessedZh: string;
  readonly purposeZh: string;
  readonly retentionZh: string;
  readonly sourceSha256: string;
}

export interface DocketPrivacySectionZh {
  readonly id: string;
  readonly headingZh: string;
  readonly paragraphsZh: readonly string[];
  readonly itemsZh?: readonly string[];
  readonly includeDataTable?: boolean;
  readonly sourceSha256: string;
}

export interface DocketPrivacyBundleZh {
  readonly dataRows: readonly DocketDataRowZh[];
  readonly sections: readonly DocketPrivacySectionZh[];
}

export const DOCKET_PRIVACY_ZH: DocketPrivacyBundleZh = {
  dataRows: [
    {
      dataCategory: 'Account & Identity',
      dataCategoryZh: '账号与身份信息',
      whatIsProcessedZh:
        '通过 OAuth 登录（GitHub、Google、Discord、Hugging Face）或可选配置的 OIDC SSO（openid、profile、email 范围）获取的姓名、电子邮箱、邮箱验证状态、头像、handle、角色、封禁标记与声誉分。',
      purposeZh: '创建与维护您的账号、署名公开贡献、计算声誉分并执行版主管理。',
      retentionZh: '保留至您通过邮件申请删除账号为止。',
      sourceSha256: '874317caf2c085bcf0b8c48deb90a07c8a46bf68e829faf4e683ce5c9d197fb5',
    },
    {
      dataCategory: 'OAuth Tokens',
      dataCategoryZh: 'OAuth 令牌',
      whatIsProcessedZh:
        '存储在 account 表中的第三方 access_token、refresh_token、id_token、授权范围及令牌过期时间戳。',
      purposeZh: '维护已绑定的第三方登录连接与账号关联功能。',
      retentionZh: '保留至您解除绑定该登录提供商或申请删除账号为止。',
      sourceSha256: '1d20f54d29398360a267b1b4141c32e3ca615a036d6a8dca4c84b66e10b6c1c6',
    },
    {
      dataCategory: 'Sessions & Request Metadata',
      dataCategoryZh: '会话与请求元数据',
      whatIsProcessedZh:
        '存储在 session 表中的会话令牌、创建/更新/过期时间戳、IP 地址（来自 cf-connecting-ip 请求头）以及 User-Agent 字符串。',
      purposeZh: '验证已登录会话并防范滥用。',
      retentionZh: 'Better Auth 默认会话有效期为 7 天；退出登录或删除账号时清除。',
      sourceSha256: 'b7c2dbf866aefc724f108feebfeaddb3531361ee6217e6dc1ca329adaf270cb9',
    },
    {
      dataCategory: 'API Keys',
      dataCategoryZh: 'API Key',
      whatIsProcessedZh:
        '密钥前缀/起始字符、哈希后的密钥值（默认在入库前哈希）、标签、权限范围（cases:read、cases:write、mcp:read、mcp:write）、可选元数据、请求计数、最后请求时间及可选过期时间。',
      purposeZh:
        '用于 CLI（@judexlabs/docket）与 MCP（@judexlabs/docket-mcp 或远程 /api/mcp）请求鉴权。',
      retentionZh: '保留至您撤销/删除密钥或申请删除账号为止。',
      sourceSha256: '6ece0cacb0f76e61a47bfde0e8e9abf9e13a6305010ec5449e26fef3ac5b8321',
    },
    {
      dataCategory: 'Public Contributions',
      dataCategoryZh: '公开贡献内容',
      whatIsProcessedZh:
        'Case、Exhibit（https:// 链接、精简摘录、SHA-256 指纹、HTTP 状态与校验元数据）、Challenge、评论、Precedent、投票、AI 评审结果、声誉事件，以及 /u/<handle> 公开主页。',
      purposeZh:
        '运行公开证据案卷、Kill Log、Atom 订阅源（/feed.xml）、相似度检索与 CC BY-SA 4.0 导出（export.json / export.md）。',
      retentionZh:
        '默认公开展示；已按 CC BY-SA 4.0 发布的贡献在删除账号后可能以去标识化形式继续保留。',
      sourceSha256: '1f9cb63a85f1a0774531f4952b4361356c115d741d9e676f5214c1ff950d1df9',
    },
    {
      dataCategory: 'Exhibit Fetches & Snapshots',
      dataCategoryZh: '证据抓取与快照',
      whatIsProcessedZh:
        '服务端对用户提交的 https:// 链接执行的 HTTP 抓取（必要时回退至 Cloudflare Browser Rendering）、提取的文本预览、SHA-256 哈希、Cloudflare R2（docket-exhibits）中的可选快照对象以及 URL 缓存记录。',
      purposeZh: '校验 Exhibit 链接可达性，并比对提交摘录与源页面内容。',
      retentionZh:
        'URL 缓存 24 小时后过期并由每日维护任务清理；Exhibit 元数据及 R2 快照随该 Exhibit 存续而保留。',
      sourceSha256: 'bed7696c3e3537d70f6249948b703e0ac4cabc73b8a2409b5eb9720ca58d1bc1',
    },
    {
      dataCategory: 'AI Evaluations & BYOK Keys',
      dataCategoryZh: 'AI 评审与 BYOK 密钥',
      whatIsProcessedZh:
        '运行 AI 评审、草稿审视或圆桌评审时，经清洗的 Case 字段（标题、一句话摘要、目标人群、分类、正文、最多 12 条 Exhibit、最多 12 条 Challenge 及可选提示词）会发送至所配置的 AI 模型提供商。可选 BYOK 密钥仅保存在浏览器内存或 sessionStorage（docket-byok-api-key、docket-byok-provider、docket-byok-model），并按请求通过 x-ai-api-key、x-ai-provider 与 x-ai-model 请求头透传。',
      purposeZh: '生成结构化单席位评审、草稿审视及多席位圆桌评审。',
      retentionZh:
        'BYOK 密钥绝不写入数据库，并会在回退告警日志中脱敏。生成的评审结果会随 Case 一并保存。',
      sourceSha256: '16f372f441775ac4366e6b9d8e9bd81241f8cac3693a23df518a678eaaaf3ad6',
    },
    {
      dataCategory: 'Rate Limits & Budgets',
      dataCategoryZh: '限流与每日预算',
      whatIsProcessedZh:
        '按用户统计的限流桶（rate_limit_buckets）、AI/Workflow/浏览器渲染每日资源预算（daily_budgets）以及认证限流计数器（rate_limit）。',
      purposeZh: '执行公平使用限制、每日成本护栏与滥用防护。',
      retentionZh:
        '每日维护任务会删除超过 7 天的 rate_limit_buckets 和超过 90 天的 daily_budgets；认证限流计数器按 Better Auth 规则轮转。',
      sourceSha256: 'cafd89f6a709d8a01b3b698ee2b7e9c89bef3f6f84d3476857d192a57456ab3f',
    },
    {
      dataCategory: 'Browser Preferences & Runtime Logs',
      dataCategoryZh: '浏览器偏好与运行日志',
      whatIsProcessedZh:
        '保存在 localStorage 中的主题偏好（docket-theme），以及瞬时 Cloudflare 边缘网络元数据与 Workers Observability 日志与追踪信息。',
      purposeZh: '在本地持久化浅色/深色/跟随系统主题，并排查运行可靠性或安全事件。',
      retentionZh:
        'localStorage 保留在您的浏览器中直至手动清除；Workers Observability 日志保留期限受 Cloudflare 账号配置与 Cloudflare 隐私条款约束。',
      sourceSha256: '3f49b63abb3c83b6d971400dd2fb7b6799d5f4ecb9a45e2f923790e7c685fafa',
    },
  ],
  sections: [
    {
      id: 'scope',
      headingZh: '1. 适用范围',
      paragraphsZh: [
        '本隐私政策适用于 docket.judexlabs.com 上的 Docket，包括其 Web 应用、API 路由（/api/auth/*、/api/rpc/*、/api/ai/*、/api/og/*）、Case 导出端点、Atom 订阅源、远程 MCP 端点（POST https://docket.judexlabs.com/api/mcp），以及 @judexlabs/docket CLI 与 @judexlabs/docket-mcp 客户端在与 Docket 通信时的相关处理。',
        '关于 judexlabs.com 及 Judex Labs 常规邮件通信，请参阅 Judex Labs 隐私政策；关于 Inquest Chrome 扩展，请参阅 Inquest 浏览器扩展隐私政策。',
      ],
      sourceSha256: 'f8641a6b7e269a13721a150889ad9000985058c63916b4d330ea00318eed61e5',
    },
    {
      id: 'operator',
      headingZh: '2. 运营方',
      paragraphsZh: [
        'Docket 由独立开发者项目 Judex Labs 运营。Judex Labs 不声明为注册公司实体。',
        '隐私咨询与数据权利请求请发送至 privacy@judexlabs.com；一般产品支持请求请发送至 support@judexlabs.com。',
      ],
      sourceSha256: 'b76090aef7cecf5e073b2b602b890c3909a92d611b03b9df82d694a3502d4312',
    },
    {
      id: 'data-collected',
      headingZh: '3. 我们收集的数据',
      paragraphsZh: [
        'Docket 仅收集运行账号、校验提交证据、生成可选 AI 评审、保护每日用量预算以及维护公开证据档案所需的数据。',
      ],
      includeDataTable: true,
      sourceSha256: 'e8330ba71f910cc21a65c7d436522e88adb3a64e5204f665e91e4e1bcba92a48',
    },
    {
      id: 'how-we-use',
      headingZh: '4. 数据使用方式',
      paragraphsZh: ['我们仅将上述数据用于：'],
      itemsZh: [
        '验证用户身份、绑定第三方登录提供商，以及校验 CLI 或 MCP API Key。',
        '发布并索引 Case、Exhibit、Challenge、Precedent、AI 评审、投票与声誉分。',
        '抓取用户提交的 https:// 链接以校验可达性、计算 SHA-256 指纹并核对摘录出处。',
        '运行可选的单席位 AI 评审、草稿审视与多席位圆桌评审。',
        '执行限流、每日 AI/浏览器渲染/Workflow 预算、版主处理及服务安全防护。',
      ],
      sourceSha256: '73641242c5404d8a7a2c532d570707f101cc32acb3c3ad8ef930a2201176f2c5',
    },
    {
      id: 'public-contributions',
      headingZh: '5. 公开贡献与 CC BY-SA 4.0',
      paragraphsZh: [
        'Docket 是公开的证据档案。Case、Exhibit、Challenge、评论、Precedent、AI 评审、投票、声誉分及 /u/<handle> 个人主页均公开可读，并可能出现在搜索结果、/feed.xml、/sitemap.xml、MCP 返回值以及 /cases/<slug>/export.json 或 export.md 导出中。',
        '请勿在公开 Case 记录中发布私人敏感信息、密钥或机密内容。原创社区 Case 内容及归档导出采用 CC BY-SA 4.0 许可；第三方证据摘录的版权仍归原权利人所有。',
      ],
      sourceSha256: '8c8d1a862af6c37d73f399bf8d69f4fe0a1587942b11d8dc8307c6897925f7a8',
    },
    {
      id: 'processors',
      headingZh: '6. 第三方处理方与外部提供商',
      paragraphsZh: ['在使用相关功能时，Docket 依赖以下外部基础设施与服务商：'],
      itemsZh: [
        'Cloudflare（Workers、D1 数据库、docket-exhibits R2 对象存储、Browser Rendering 及 Workers Observability）：托管应用、存储记录与快照、在需要时渲染重 JS 证据页面，并收集边缘/运行时日志与追踪数据。',
        '登录提供商（GitHub、Google、Discord、Hugging Face 及可选配置的 OIDC SSO）：在您选择登录或绑定账号时提供基础资料与邮箱身份数据。',
        '平台配置的 AI 模型提供商：在运行平台托管的评审或草稿审视时，由 Judex Labs 配置的第三方 AI 模型提供商接收经清洗的 Case 输入。',
        '用户自选的 BYOK AI 提供商（OpenAI、Anthropic、Google 或 OpenRouter）：在您使用自带密钥（BYOK）时，接收经清洗的 Case 输入及从请求头直接透传的当次 API 密钥。',
        'Exhibit 中引用的外部网站：当提交 Exhibit 链接时，Docket 会抓取该公开 https:// 页面以校验可达性与摘录匹配度。',
      ],
      sourceSha256: '838b85e403aec1e4607e188f060d7d70805373e4e381e82e1956b482dcde034f',
    },
    {
      id: 'retention',
      headingZh: '7. 数据保留与每日维护',
      paragraphsZh: ['自动化每日维护任务会清理已过期的运行记录：'],
      itemsZh: [
        'Exhibit URL 缓存（exhibit_url_cache）：24 小时后过期，过期后即被删除。',
        '按用户限流桶（rate_limit_buckets）：保留 7 天后删除。',
        '每日资源预算（daily_budgets）：保留 90 天后删除。',
        '会话记录：按 Better Auth 默认规则在 7 天后过期，或在提前退出/撤销时清除。',
        '支持与隐私邮件：仅在处理请求期间保留，问题解决后最多保留 3 个月（或应请求提前删除）。',
        'Workers Observability 日志与追踪：按 Cloudflare 账号配置与 Cloudflare 隐私条款保留。',
      ],
      sourceSha256: '15a7e880bcf018d471b62629d956db87dc9d1e83981d174ed81c6f4c11c5ce98',
    },
    {
      id: 'no-sale',
      headingZh: '8. 不出售数据、无广告、无第三方追踪',
      paragraphsZh: [
        'Docket 不出售个人数据，不接入广告网络，不嵌入第三方统计分析或追踪像素，也不设置跨站追踪 Cookie。Inter 与 JetBrains Mono 字体随站点自托管部署，页面加载不会向外部字体 CDN 发起请求。',
        '正常浏览期间仅使用必要的功能性会话 Cookie（用于登录鉴权）与本地主题偏好存储（docket-theme）；仅当您勾选在当前标签页记住 BYOK 密钥时，密钥才会写入 sessionStorage。',
      ],
      sourceSha256: '3a3efc33b548579e346caf6722e92880e6178ef989892f8543d31fc8ac52d344',
    },
    {
      id: 'rights-deletion',
      headingZh: '9. 您的权利与账号删除',
      paragraphsZh: [
        '依照适用的全球隐私原则（包括 GDPR、UK GDPR 与 CCPA 下的访问、更正与删除权），您可以将请求发送至 privacy@judexlabs.com，我们将在 30 天内回复。',
        'Docket 目前尚未在 Web 界面提供自助注销功能。当您通过邮件申请删除账号时，我们会删除您的账号及相关个人数据（资料、邮箱、已绑定 OAuth 令牌、会话与 API Key）。为保持档案完整性，已按 CC BY-SA 4.0 发布的公开贡献可能以去标识化形式保留。',
      ],
      sourceSha256: '5bf982d2d64a15c5fb9732586a9f91ada332ae1d86181816fad6ba1e572dd415',
    },
    {
      id: 'security',
      headingZh: '10. 安全防护',
      paragraphsZh: [
        'Docket 采取与开源架构相匹配的技术防护措施：API Key 默认在写入数据库前进行哈希处理；BYOK 密钥仅存于浏览器内存或标签页级 sessionStorage，绝不写入数据库，并在回退告警日志中脱敏；Exhibit 链接抓取执行 HTTPS 与 SSRF 防护并限制重定向次数；MCP 返回值使用标记为 untrusted_external_data 的 Spotlighting 分隔符包裹外部 Case 字段。',
        '任何在线服务都无法保证绝对安全。若怀疑账号或 API Key 被未授权使用，请立即在 /settings/keys 撤销相关密钥并联系 support@judexlabs.com。',
      ],
      sourceSha256: 'b7ca35f887071c85a387320e9d3481b176b01f0a60f8875ccf2997e07ee50e25',
    },
    {
      id: 'changes',
      headingZh: '11. 政策变更',
      paragraphsZh: [
        '当 Docket 的数据处理实践发生变更时，更新后的文本与修订后的生效日期将直接发布于 https://judexlabs.com/privacy/docket。',
      ],
      sourceSha256: 'f48ffcc7cd1273c52fe479136d70452ef271383c3ad708e3f0b4949862f72bbc',
    },
    {
      id: 'contact',
      headingZh: '12. 联系方式',
      paragraphsZh: [
        '隐私与账号删除请求：privacy@judexlabs.com。',
        '一般支持与安全通告：support@judexlabs.com 或前往 https://github.com/judexlabs/docket/issues 提交 Issue。',
      ],
      sourceSha256: 'e4b6641d5f1dce7bcdb5563a5a910de6243ef9331b6e28691694d44b999200d5',
    },
  ],
};

export function verifyDocketChineseParity(en: DocketPrivacyBundle, zh: DocketPrivacyBundleZh) {
  if (en.dataRows.length !== zh.dataRows.length) {
    throw new Error(
      `Docket Chinese privacy parity failure in dataRows: expected ${String(en.dataRows.length)}, got ${String(zh.dataRows.length)}.`,
    );
  }

  for (let index = 0; index < en.dataRows.length; index += 1) {
    const enRow = en.dataRows[index];
    const zhRow = zh.dataRows[index];

    if (enRow === undefined || zhRow === undefined) {
      throw new Error(`Docket Chinese privacy parity failure in dataRows[${String(index)}].`);
    }

    const expectedHash = hashLegalSource(enRow);

    if (enRow.dataCategory !== zhRow.dataCategory) {
      throw new Error(
        `Docket Chinese privacy parity failure in dataRows[${String(index)}]: key mismatch ("${zhRow.dataCategory}" vs "${enRow.dataCategory}").`,
      );
    }

    if (zhRow.sourceSha256 !== expectedHash) {
      throw new Error(
        `Stale Chinese privacy translation for dataRows "${enRow.dataCategory}": expected ${expectedHash}, got ${zhRow.sourceSha256}.`,
      );
    }
  }

  if (en.sections.length !== zh.sections.length) {
    throw new Error(
      `Docket Chinese privacy parity failure in sections: expected ${String(en.sections.length)}, got ${String(zh.sections.length)}.`,
    );
  }

  for (let index = 0; index < en.sections.length; index += 1) {
    const enSection = en.sections[index];
    const zhSection = zh.sections[index];

    if (enSection === undefined || zhSection === undefined) {
      throw new Error(`Docket Chinese privacy parity failure in sections[${String(index)}].`);
    }

    const expectedHash = hashLegalSource(enSection);

    if (enSection.id !== zhSection.id) {
      throw new Error(
        `Docket Chinese privacy parity failure in sections[${String(index)}]: id mismatch ("${zhSection.id}" vs "${enSection.id}").`,
      );
    }

    if (zhSection.sourceSha256 !== expectedHash) {
      throw new Error(
        `Stale Chinese privacy translation for section "${enSection.id}": expected ${expectedHash}, got ${zhSection.sourceSha256}.`,
      );
    }
  }
}
