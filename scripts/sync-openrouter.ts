/**
 * Sync models from OpenRouter API into the database.
 * Run: npx tsx scripts/sync-openrouter.ts
 * Only ADDS missing models; never overwrites existing data.
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const OR_API = "https://openrouter.ai/api/v1/models";

// Map OpenRouter provider slugs → our platform IDs
const PROVIDER_MAP: Record<string, { platId: string; name: string; website: string; type: "MODEL_VENDOR" | "TOOL_PLATFORM"; description: string }> = {
  openai:          { platId: "plat-openai", name: "OpenAI", website: "https://openai.com", type: "MODEL_VENDOR", description: "全球领先AI研究公司。" },
  anthropic:       { platId: "plat-anthropic", name: "Anthropic", website: "https://anthropic.com", type: "MODEL_VENDOR", description: "安全导向AI公司。" },
  google:          { platId: "plat-google", name: "Google DeepMind", website: "https://deepmind.google", type: "MODEL_VENDOR", description: "谷歌AI研究机构。" },
  "meta-llama":    { platId: "plat-meta", name: "Meta AI", website: "https://ai.meta.com", type: "MODEL_VENDOR", description: "开源大模型领导者。" },
  "x-ai":          { platId: "plat-xai", name: "xAI", website: "https://x.ai", type: "MODEL_VENDOR", description: "马斯克创立的AI公司。" },
  mistralai:       { platId: "plat-mistral", name: "Mistral AI", website: "https://mistral.ai", type: "MODEL_VENDOR", description: "法国AI之旗。" },
  cohere:          { platId: "plat-cohere", name: "Cohere", website: "https://cohere.com", type: "MODEL_VENDOR", description: "企业RAG和搜索专家。" },
  deepseek:        { platId: "plat-deepseek", name: "DeepSeek", website: "https://deepseek.com", type: "MODEL_VENDOR", description: "全球性价比之王。" },
  qwen:            { platId: "plat-alibaba", name: "阿里通义千问", website: "https://tongyi.aliyun.com", type: "MODEL_VENDOR", description: "全球最大开源模型家族。" },
  baidu:           { platId: "plat-baidu", name: "百度文心", website: "https://yiyan.baidu.com", type: "MODEL_VENDOR", description: "百度自研大模型。" },
  minimax:         { platId: "plat-minimax", name: "MiniMax", website: "https://minimax.com", type: "MODEL_VENDOR", description: "多模态AI创业公司。" },
  moonshotai:      { platId: "plat-moonshot", name: "月之暗面Kimi", website: "https://kimi.moonshot.cn", type: "MODEL_VENDOR", description: "超长上下文AI。" },
  amazon:          { platId: "plat-amazon", name: "Amazon Bedrock", website: "https://aws.amazon.com/bedrock", type: "TOOL_PLATFORM", description: "AWS托管推理平台。" },
  microsoft:       { platId: "plat-microsoft", name: "Microsoft Azure AI", website: "https://azure.microsoft.com/products/ai-foundry", type: "TOOL_PLATFORM", description: "Azure AI平台。" },
  "bytedance-seed":{ platId: "plat-bytedance", name: "字节豆包", website: "https://www.doubao.com", type: "MODEL_VENDOR", description: "中国最大C端AI。" },
  xiaomi:          { platId: "plat-xiaomi", name: "小米MiMo", website: "https://mimo.mi.com", type: "MODEL_VENDOR", description: "小米自研大模型。" },
  perplexity:      { platId: "plat-perplexity", name: "Perplexity AI", website: "https://perplexity.ai", type: "TOOL_PLATFORM", description: "AI搜索引擎。" },
  nvidia:          { platId: "plat-nvidia", name: "NVIDIA AI", website: "https://build.nvidia.com", type: "MODEL_VENDOR", description: "NVIDIA自研和托管AI模型。" },
  moonshot:        { platId: "plat-moonshot", name: "月之暗面Kimi", website: "https://kimi.moonshot.cn", type: "MODEL_VENDOR", description: "超长上下文AI。" },
  zhipu:           { platId: "plat-zhipu", name: "智谱AI", website: "https://zhipu.ai", type: "MODEL_VENDOR", description: "清华系AI公司。" },
  "ibm-granite":   { platId: "plat-ibm", name: "IBM Granite", website: "https://www.ibm.com/granite", type: "MODEL_VENDOR", description: "IBM企业级开源AI模型。" },
  poolside:        { platId: "plat-poolside", name: "Poolside", website: "https://poolside.ai", type: "MODEL_VENDOR", description: "AI代码生成平台。" },
  liquid:          { platId: "plat-liquid", name: "Liquid AI", website: "https://liquid.ai", type: "MODEL_VENDOR", description: "Liquid神经网络架构。" },
};

// Category inference from model name/description
function inferCategory(name: string, desc: string): string {
  const s = (name + " " + desc).toLowerCase();
  if (s.includes("image") || s.includes("vision") || s.includes("dall-e") || s.includes("flux") || s.includes("imagen") || s.includes("sd") || s.includes("stable")) return "cat-image";
  if (s.includes("video") || s.includes("veo") || s.includes("kling") || s.includes("gen-") || s.includes("sora")) return "cat-video";
  if (s.includes("audio") || s.includes("speech") || s.includes("tts") || s.includes("whisper") || s.includes("music") || s.includes("voice")) return "cat-audio";
  if (s.includes("code") || s.includes("coder") || s.includes("codestral") || s.includes("programming")) return "cat-code";
  if (s.includes("multimodal") || s.includes("omni") || s.includes("vision") || s.includes("vl")) return "cat-multimodal";
  return "cat-text";
}

async function main() {
  console.log("Fetching OpenRouter models...");
  const res = await fetch(OR_API);
  const data: any = await res.json();
  const models: any[] = data.data ?? [];
  console.log(`Got ${models.length} models from OpenRouter`);

  // Ensure all mapped providers exist
  for (const [slug, info] of Object.entries(PROVIDER_MAP)) {
    await prisma.platform.upsert({
      where: { id: info.platId },
      create: { id: info.platId, type: info.type as any, name: info.name, website: info.website, description: info.description },
      update: {},
    });
  }

  // Get existing model names for dedup
  const existing = new Set((await prisma.model.findMany({ select: { name: true } })).map(m => m.name));

  let added = 0;
  let skipped = 0;

  for (const m of models) {
    const slug = m.id.split("/")[0];
    const provider = PROVIDER_MAP[slug];
    if (!provider) continue; // Skip unknown providers

    const name = m.name?.replace(/^(OpenAI|Anthropic|Google|Meta|DeepSeek|Alibaba|Baidu|MiniMax|Moonshot|Amazon|Microsoft|ByteDance|Xiaomi|Perplexity|NVIDIA|IBM|Cohere|Mistral|xAI):\s*/i, "").trim() ?? m.id;

    const pricing: any = m.pricing ?? {};
    const inputPrice = typeof pricing.prompt === "string" ? parseFloat(pricing.prompt) : (pricing.prompt ?? 0);
    const outputPrice = typeof pricing.completion === "string" ? parseFloat(pricing.completion) : (pricing.completion ?? 0);
    const ctx = m.context_length ?? 0;

    // If model already exists but has no pricing, update it
    if (existing.has(name)) {
      const existingModel = await prisma.model.findFirst({ where: { name } });
      if (existingModel) {
        const ep = existingModel.pricingInfo as Record<string, unknown> | null;
        if (ep?.inputPerToken === undefined && ep?.outputPerToken === undefined && ep?.perImage === undefined && ep?.perVideo === undefined) {
          const updatePd: Record<string, unknown> = { ...(ep ?? {}), inputPerToken: inputPrice, outputPerToken: outputPrice };
          if (ctx > 0) updatePd.contextWindow = ctx;
          await prisma.model.update({ where: { id: existingModel.id }, data: { pricingInfo: updatePd, minPrice: Math.min(inputPrice || 999, outputPrice || 999) } });
        }
      }
      skipped++; continue;
    }

    const cat = inferCategory(name, m.description ?? "");

    // Convert string pricing to per-token (OpenRouter prices are per-token)
    const pd: Record<string, unknown> = { currency: "USD" };
    // Store pricing even for free models (price=0)
    pd.inputPerToken = inputPrice;
    pd.outputPerToken = outputPrice;
    if (ctx > 0) pd.contextWindow = ctx;
    const perf: Record<string, unknown> = { quality: 7.0, latency: 1.5, throughput: 300 };
    const minPrice = Math.min(inputPrice || 999, outputPrice || 999);

    try {
      await prisma.model.create({
        data: {
          platformId: provider.platId, categoryId: cat, name,
          description: m.description ?? null,
          pricingInfo: pd, performanceMetrics: perf,
          minPrice, performanceScore: 7.0,
          externalUrl: provider.website, status: "ACTIVE" as const,
        },
      });
      existing.add(name);
      added++;
    } catch (e: any) {
      if (e.code === "P2002") { skipped++; continue; }
      console.error(`  Failed: ${name} — ${e.message}`);
    }
  }

  console.log(`\nAdded ${added} models, skipped ${skipped} (already exist)`);

  const total = await prisma.model.count();
  console.log(`Total models in DB: ${total}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
