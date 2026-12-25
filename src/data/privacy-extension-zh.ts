import {
  hashLegalSource,
  type DataDisclosureRow,
  type PermissionRow,
} from '@/data/privacy-extension';

export interface DataDisclosureRowZh {
  readonly featureMode: string;
  readonly featureModeZh: string;
  readonly dataProcessedZh: string;
  readonly transmittedOffDeviceZh: string;
  readonly destinationZh: string;
  readonly sourceSha256: string;
}

export interface PermissionRowZh {
  readonly permission: string;
  readonly type: 'permissions' | 'host_permissions';
  readonly justificationZh: string;
  readonly sourceSha256: string;
}

interface CertificationItemZh {
  readonly index: number;
  readonly textZh: string;
  readonly sourceSha256: string;
}

interface EnglishLegalBundle {
  readonly dataDisclosures: readonly DataDisclosureRow[];
  readonly permissions: readonly PermissionRow[];
  readonly chromeDataUseCertifications: readonly string[];
}

interface ChineseLegalBundle {
  readonly dataDisclosures: readonly DataDisclosureRowZh[];
  readonly permissions: readonly PermissionRowZh[];
  readonly chromeDataUseCertifications: readonly CertificationItemZh[];
}

export const EXTENSION_DATA_DISCLOSURES_ZH: readonly DataDisclosureRowZh[] = [
  {
    featureMode: 'Core Audit, Element Probe, Theme Sandbox',
    featureModeZh: '核心审查、Element Probe 与主题沙盒',
    dataProcessedZh: 'DOM 布局、计算样式、颜色、对比度及文本片段',
    transmittedOffDeviceZh: '否（仅在浏览器本地处理）',
    destinationZh: '无',
    sourceSha256: 'b62e5f0e003469fb7076be3ed1dea4120ae794d83035055f8eee7a113b2cae57',
  },
  {
    featureMode: 'Preferences & Settings',
    featureModeZh: '偏好与设置',
    dataProcessedZh: '语言、主题、工具栏规则、固定来源及 API 密钥/端点配置',
    transmittedOffDeviceZh: '否（仅保存在浏览器本地存储）',
    destinationZh: '无',
    sourceSha256: '11ae45cb32d2b00c77e4e48ae4bee6b81acafe1c513c8953e4c0f01f0e188660',
  },
  {
    featureMode: 'Optional Local Agent Bridge',
    featureModeZh: '可选本地 Agent 桥接',
    dataProcessedZh: '审查裁决、固定探针快照及按需截取的视口截图',
    transmittedOffDeviceZh: '否（仅限本机回环通信）',
    destinationZh: '用户本机上的 ws://127.0.0.1:<port>',
    sourceSha256: 'ae29c44e93e45b2f21661cef9eb04ab98103de708cc12382168d1c9be100b9c7',
  },
  {
    featureMode: 'Optional BYOK AI Critique',
    featureModeZh: '可选 BYOK AI 评审',
    dataProcessedZh: '结构化页面摘要（websiteContent）及可选的可见标签页 JPEG 截图',
    transmittedOffDeviceZh: '是 — 仅在用户显式配置并主动触发时发送',
    destinationZh: '用户配置的 OpenAI 兼容 API 端点',
    sourceSha256: '2410bd596787717ec5d18d54a15753d5c9f1fc4eab16e2b64cc12ec4f4d072b8',
  },
  {
    featureMode: 'On-Demand SEO/GEO Network Probe',
    featureModeZh: '按需 SEO/GEO 网络探测',
    dataProcessedZh:
      "匿名获取同源原始 HTML、/robots.txt、sitemap、/llms.txt 与 /llms-full.txt（credentials: 'omit'、cache: 'no-store'）",
    transmittedOffDeviceZh: '是 — 仅在用户浏览器与当前站点之间通信（零 Judex Labs 上报）',
    destinationZh: '当前页面的同源站点',
    sourceSha256: '441610268b2ede0f8d6ec8fa60439cf2c2309ccefb984431c0e485be5508e540',
  },
  {
    featureMode: 'Optional BYOK AI SEO/GEO Suggestions',
    featureModeZh: '可选 BYOK AI SEO/GEO 建议',
    dataProcessedZh: '纯文本结构化 SEO/GEO 发现与片段上下文（websiteContent；不含截图）',
    transmittedOffDeviceZh: '是 — 仅在用户显式配置并主动触发时发送',
    destinationZh: '用户配置的 OpenAI 兼容 API 端点',
    sourceSha256: '66a92a5124751b12c56fe04585f472a2820414b625741214c19c9b6d3d897100',
  },
  {
    featureMode: 'Optional Judex Labs Account & Pro License',
    featureModeZh: '可选 Judex Labs 账户与 Pro 许可',
    dataProcessedZh:
      'OAuth 账户标识符、邮箱、订阅/许可/试用状态及签名授权凭据（绝不上传网页 DOM、截图、SEO 探测或 BYOK 密钥）',
    transmittedOffDeviceZh: '是 — 仅在用户登录以开启试用或激活 Pro 时发送',
    destinationZh: 'https://id.judexlabs.com（Judex Labs）',
    sourceSha256: 'cac7d23e1854aae0ba39fd88938038b7b1af5890854bbccc2ff7ad49ae47d86b',
  },
] as const;

export const EXTENSION_PERMISSIONS_ZH: readonly PermissionRowZh[] = [
  {
    permission: 'sidePanel',
    type: 'permissions',
    justificationZh:
      '在当前网页旁托管常驻 Inquest Side Panel 工作区，使用户无需关闭面板即可查看审查发现、元素详情与主题预览。',
    sourceSha256: '05053df28353672de99973ed4e538129ea43c682386bbbe3cfe047d4ab6bf5ef',
  },
  {
    permission: 'tabs',
    type: 'permissions',
    justificationZh:
      '读取当前标签页 URL 与标题以判断页面是否可审查（跳过受限的浏览器或商店页面），在切换标签页时更新面板上下文，仅在用户显式请求可选 AI 评审或配对的本地 Agent 时截取可见标签页截图，并处理 id.judexlabs.com 上的可选账户登录交接与结账完成检测。',
    sourceSha256: 'c23a11e916966055a613bdf63b20df3c55156d3dca702dd63aa468485f5b375e',
  },
  {
    permission: 'activeTab',
    type: 'permissions',
    justificationZh:
      '当用户点击扩展图标、执行审查或通过快捷键切换 Element Probe 时，按用户手势授予对当前活动标签页的临时访问权限。',
    sourceSha256: '08239d3cf41f763293778d821b56a46e899ebe5c9744927381b9963310624e2d',
  },
  {
    permission: 'scripting',
    type: 'permissions',
    justificationZh:
      '仅在用户审查或探测网页时按需注入页面检查浮层、Element Probe 界面与主题预览样式，并在页面上下文中检测框架元数据，无需在每次页面加载时常驻注入脚本。',
    sourceSha256: '35a428355902df642861965b0bb1801e2a8b0638a016f0d38cfff4da44ed71f5',
  },
  {
    permission: 'storage',
    type: 'permissions',
    justificationZh:
      '在本地保存用户偏好（语言、外观主题、浮动工具栏模式、固定来源、可选 BYOK AI 配置与可选本地 Agent 桥接设置），以及可选的 OAuth 会话令牌、缓存的 JWKS 公钥与签名授权凭据。',
    sourceSha256: '9e875f7c090c755ad5bf9b55f7d000fed02e9fb56d4c50df651d4ba67eafe7a0',
  },
  {
    permission: 'alarms',
    type: 'permissions',
    justificationZh:
      '当用户启用可选本地回环 Agent 桥接时调度轻量级定期保活检查，使连接在浏览器唤醒后可靠恢复；并在登录状态下定期在后台刷新授权凭据。',
    sourceSha256: 'be2a6ffab1b20b3e7e57e8ac8eac65935908251593194bff941e404bf1a8b391',
  },
  {
    permission: 'http://*/*',
    type: 'host_permissions',
    justificationZh:
      '允许开发者从常驻 Side Panel 对本地 HTTP 开发服务器（如 http://localhost 与 http://127.0.0.1）以及预发布 HTTP 网站执行审查、探测、高亮与主题调整预览。',
    sourceSha256: '87da875a665323136630624b9529a6a4527a523a69c1c64922780f35ac32f219',
  },
  {
    permission: 'https://*/*',
    type: 'host_permissions',
    justificationZh:
      '允许开发者直接从常驻 Side Panel 对其打开的任意 HTTPS 网站执行审查、探测、高亮与主题调整预览，并向用户配置的 HTTPS 端点发送可选 BYOK AI 评审请求。',
    sourceSha256: '9d9a893836145ed4333686042c36b3720d2780723902b9efb0cca74cb96d48e1',
  },
] as const;

export const CHROME_DATA_USE_CERTIFICATIONS_ZH: readonly CertificationItemZh[] = [
  {
    index: 0,
    textZh: '不会向第三方出售用户数据',
    sourceSha256: '80f0d4f6cddece40c2d5f6cc1887efce4f6ad2d1080004f1d6c2654448742b14',
  },
  {
    index: 1,
    textZh: '不会将数据用于与扩展核心功能无关的用途',
    sourceSha256: '38cf0c9cafb23acaafa58bcfc0cd3618167552542d82c52a77c2531fe59a735a',
  },
  {
    index: 2,
    textZh: '不会将数据用于信用评估或借贷用途',
    sourceSha256: 'b5fd5caeb5520d7b06032b2dad1ccac0007c0d3e141e1941987e6785c6e86a56',
  },
] as const;

function verifyKeyedRows<EnRow, ZhRow extends { readonly sourceSha256: string }>(
  sectionName: string,
  keyName: string,
  enRows: readonly EnRow[],
  zhRows: readonly ZhRow[],
  getEnKey: (row: EnRow) => string,
  getZhKey: (row: ZhRow) => string,
) {
  const enKeys = enRows.map(getEnKey);
  const zhKeys = zhRows.map(getZhKey);

  if (enRows.length !== zhRows.length) {
    throw new Error(
      `Chinese legal parity failure in ${sectionName}: expected ${String(enRows.length)} entries, got ${String(zhRows.length)} (keys: ${enKeys.join(', ')}).`,
    );
  }

  for (let index = 0; index < enRows.length; index += 1) {
    const enRow = enRows[index];
    const zhRow = zhRows[index];
    const enKey = enKeys[index];
    const zhKey = zhKeys[index];

    if (enRow === undefined || zhRow === undefined || enKey === undefined || zhKey === undefined) {
      throw new Error(
        `Chinese legal parity failure in ${sectionName}[${String(index)}]: missing entry.`,
      );
    }

    const expectedHash = hashLegalSource(enRow);

    if (enKey !== zhKey) {
      throw new Error(
        `Chinese legal parity failure in ${sectionName}[${String(index)}]: ${keyName} mismatch (expected "${zhKey}", got "${enKey}"; expected sourceSha256 ${expectedHash}, stored ${zhRow.sourceSha256}).`,
      );
    }

    if (zhRow.sourceSha256 !== expectedHash) {
      throw new Error(
        `Stale Chinese legal translation for ${sectionName} "${enKey}": expected sourceSha256 ${expectedHash}, got ${zhRow.sourceSha256}.`,
      );
    }
  }
}

export function verifyChineseLegalParity(en: EnglishLegalBundle, zh: ChineseLegalBundle) {
  verifyKeyedRows(
    'dataDisclosures',
    'featureMode',
    en.dataDisclosures,
    zh.dataDisclosures,
    (row) => row.featureMode,
    (row) => row.featureMode,
  );

  verifyKeyedRows(
    'permissions',
    'permission',
    en.permissions,
    zh.permissions,
    (row) => row.permission,
    (row) => row.permission,
  );

  for (let index = 0; index < en.permissions.length; index += 1) {
    const enRow = en.permissions[index];
    const zhRow = zh.permissions[index];

    if (enRow !== undefined && zhRow !== undefined && zhRow.type !== enRow.type) {
      throw new Error(
        `Chinese legal parity failure in permissions[${String(index)}] ("${enRow.permission}"): type mismatch (expected "${enRow.type}", got "${zhRow.type}").`,
      );
    }
  }

  if (en.chromeDataUseCertifications.length !== zh.chromeDataUseCertifications.length) {
    throw new Error(
      `Chinese legal parity failure in chromeDataUseCertifications: expected ${String(en.chromeDataUseCertifications.length)} entries, got ${String(zh.chromeDataUseCertifications.length)}.`,
    );
  }

  for (let index = 0; index < en.chromeDataUseCertifications.length; index += 1) {
    const enText = en.chromeDataUseCertifications[index];
    const zhItem = zh.chromeDataUseCertifications[index];

    if (enText === undefined || zhItem === undefined) {
      throw new Error(
        `Chinese legal parity failure in chromeDataUseCertifications[${String(index)}]: missing entry.`,
      );
    }

    const expectedHash = hashLegalSource(enText);

    if (zhItem.index !== index) {
      throw new Error(
        `Chinese legal parity failure in chromeDataUseCertifications[${String(index)}]: index mismatch (got ${String(zhItem.index)}).`,
      );
    }

    if (zhItem.sourceSha256 !== expectedHash) {
      throw new Error(
        `Stale Chinese legal translation for chromeDataUseCertifications[${String(index)}]: expected sourceSha256 ${expectedHash}, got ${zhItem.sourceSha256}.`,
      );
    }
  }
}
