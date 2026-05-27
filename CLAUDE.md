# AI 模型平台对比

聚合全球 AI 厂商模型定价与性能的比价平台。

## 关键文件

| 文件 | 用途 |
|------|------|
| `prisma/schema.prisma` | 数据库模型（Platform/Model/SubscriptionPlan/PriceSnapshot/DailyLog/Category） |
| `prisma/seed.ts` | 种子数据（69 厂商 + 主要模型定义 + CNY/USD 价格 + 发布日期） |
| `src/lib/constants.ts` | 分页(PAGE_SIZE_OPTIONS[10,20,50,100])、汇率(CNY_RATE=7.25)、分类标签 |
| `src/app/page.tsx` | 首页（三Tab切换 + 列表/卡片视图 + 11列价格表 + 分页） |
| `src/app/model/[id]/page.tsx` | 模型详情（服务端组件 + Prisma 直接查询 + 套餐卡片） |
| `src/app/platform/[id]/page.tsx` | 平台详情（模型列表 + 套餐卡片） |
| `scripts/sync-openrouter.ts` | OpenRouter API 同步（主数据源，仅新增不覆盖） |

## 数据约定

- **pricingInfo JSON**: `{ currency, inputPerToken, outputPerToken, cacheInputPerToken, contextWindow, perImage, perVideo }`
- **中国厂商**：`currency: "CNY"`，存人民币原价；国际厂商 `currency: "USD"`
- **缓存价格**：`cacheInputPerToken` 存每 token 价（非每百万），有则存无则不存
- **features JSON**: `{ includes[], limits{}, highlights[] }`，全中文

## 运行

```bash
npm run dev           # http://localhost:3000
npm run db:seed       # 重新填充
redis-cli FLUSHALL    # 清缓存
npx tsx scripts/sync-openrouter.ts  # OpenRouter 同步
```
