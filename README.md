# AI 模型平台对比 (AI Model Platform Compare)

聚合全球 **70+ AI 厂商**、**369 个模型**、**50+ 订阅套餐** 的比价平台。每日从官方文档和 OpenRouter 同步最新数据，支持列表/卡片双视图，原币 + USD 双币种展示。

`http://localhost:3000`

---

## 技术栈

| 层 | 技术 |
|------|------|
| Web 前端 | Next.js 14 (App Router) + React 18 + TypeScript |
| 样式 | Tailwind CSS + shadcn/ui |
| 数据库 | MySQL + Prisma ORM |
| 缓存 | Redis |
| 数据采集 | OpenRouter API 同步 + BullMQ 定时抓取 |

---

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置 MySQL（编辑 .env）
# DATABASE_URL="mysql://root:password@localhost:3306/ai_model_platform_compare"

# 3. 初始化数据库
npx prisma db push
npx prisma db seed

# 4. 启动开发服务器
npm run dev
```

打开 `http://localhost:3000`

---

## 数据层

### 数据库表结构

| 表 | 用途 |
|------|------|
| `Platform` | AI 厂商/工具平台，含类型（模型厂商/工具平台）、官网、描述 |
| `Model` | 模型信息，含分类、性能指标、定价 JSON、发布时间 |
| `SubscriptionPlan` | 订阅套餐，含月费/年费、功能特性 JSON |
| `ModelPlanMapping` | 模型与套餐的多对多关联 |
| `PriceSnapshot` | 每日价格快照（用于历史趋势） |
| `DailyLog` | 每日更新日志 |
| `Category` | 模型分类：文本/图像/视频/音频/代码/多模态 |

### 定价 JSON 结构 (`pricingInfo`)

```json
{
  "currency": "USD",
  "inputPerToken": 0.000005,
  "outputPerToken": 0.000025,
  "cacheInputPerToken": 0.0000005,
  "contextWindow": 1000000,
  "perImage": 0.04,
  "perVideo": 0.30,
  "audioGen": true
}
```

- `currency`: `"CNY"` 或 `"USD"`，中国厂商存 CNY 原价
- `inputPerToken` / `outputPerToken`：每 token 价格（原币）
- `cacheInputPerToken`：缓存命中价（如有）
- 非 Token 模型用 `perImage` / `perVideo` / `audioGen`

### 套餐 JSON 结构 (`features`)

```json
{
  "includes": ["GPT-5.5", "DALL-E 4", "数据分析"],
  "limits": { "深度研究": "10次/月", "上下文": "约320页" },
  "highlights": ["无广告", "Agent模式"]
}
```

---

## 数据采集

### OpenRouter 同步（主数据源）

```bash
npx tsx scripts/sync-openrouter.ts
```

- 从 `https://openrouter.ai/api/v1/models` 拉取 356 个模型
- 自动映射 25+ 厂商 ID
- 仅新增，不覆盖已有手维数据
- 免费模型存 `inputPerToken: 0`

### 官方页面采集（套餐 + 发布日）

- Playwright 渲染 JS 页面 → AI 提取层 → 结构化 JSON → 入库
- 优先抓 API 文档定价页（结构规整）
- 采集器配置：`collector/config/`

### 辅助脚本

| 脚本 | 用途 |
|------|------|
| `scripts/sync-openrouter.ts` | OpenRouter 模型同步 |
| `scripts/analyze-openrouter.py` | OpenRouter 数据分析 |
| `scripts/add-plans.sql` | 批量新增套餐 |
| `scripts/enhance-plans.sql` | 套餐详情增强（中文） |
| `scripts/plans-cn.sql` | 套餐中文化 |

---

## 项目结构

```
tokenplan/
├── prisma/
│   ├── schema.prisma          # 数据库模型定义
│   └── seed.ts                # 种子数据（69厂商 + 主要模型）
├── src/
│   ├── app/
│   │   ├── page.tsx           # 首页（三Tab：厂商模型/厂商列表/工具平台）
│   │   ├── layout.tsx         # 全局布局
│   │   ├── model/[id]/        # 模型详情页（服务端组件）
│   │   ├── platform/[id]/     # 平台详情页
│   │   ├── compare/           # 模型对比页
│   │   ├── history/[modelId]/ # 价格历史页
│   │   ├── logs/              # 每日更新日志
│   │   └── api/               # API 路由（13个端点）
│   ├── components/
│   │   ├── ui/                # shadcn/ui 组件
│   │   ├── ModelCard.tsx      # 模型卡片
│   │   ├── CompanyCard.tsx    # 厂商卡片
│   │   ├── SearchBar.tsx      # 搜索栏（含自动补全）
│   │   ├── ComparisonBar.tsx  # 对比栏（底部浮层）
│   │   └── ...                # EmptyState, ErrorMessage 等
│   └── lib/
│       ├── constants.ts       # 分页/汇率/分类常量
│       ├── prisma.ts          # Prisma 客户端单例
│       ├── redis.ts           # Redis 连接
│       ├── cache.ts           # 缓存层（Redis + 内存降级）
│       └── api-utils.ts       # API 响应工具函数
├── collector/                 # 数据采集器（BullMQ + Playwright）
├── specs/                     # 需求规格
└── scripts/                   # 数据同步脚本
```

---

## API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/models` | GET | 模型列表（支持 category/sort/search/pageSize/platformType） |
| `/api/models/[id]` | GET | 模型详情 |
| `/api/models/[id]/plans` | GET | 模型的关联套餐 |
| `/api/models/[id]/history` | GET | 模型价格历史 |
| `/api/platforms` | GET | 平台列表（支持 type 筛选） |
| `/api/platforms/[id]` | GET | 平台详情 |
| `/api/platforms/[id]/plans` | GET | 平台的套餐列表 |
| `/api/compare` | GET | 多模型对比（?ids=id1,id2,id3） |
| `/api/search/suggest` | GET | 搜索建议 |
| `/api/categories` | GET | 分类列表 |
| `/api/logs` | GET | 更新日志 |
| `/api/logs/[date]` | GET | 指定日期快照 |

---

## 常用命令

```bash
npm run dev              # 启动开发服务器
npm run build            # 生产构建
npm run db:seed          # 重新填充种子数据
npm run db:studio        # Prisma Studio 管理界面
npx prisma db push       # 同步 schema 到数据库
redis-cli FLUSHALL       # 清除 Redis 缓存
```

---

## 数据统计（2026-05）

| 指标 | 数量 |
|------|------|
| AI 厂商 | 69 |
| 模型（总） | 369 |
| 有价格模型 | 366 |
| 订阅套餐 | 50+ |
| 美国厂商 | 35 |
| 中国厂商 | 24 |
| 其它地区 | 10 |
| OpenRouter 同步 | 25 厂商 / 272 模型 |
