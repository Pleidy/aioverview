import { PrismaClient, PlatformType, ModelStatus, LogType, LogEntityType } from "@prisma/client";

const prisma = new PrismaClient();

/** Real release dates (YYYY-MM-DD) */
const REL: Record<string, string> = {
  // US
  "GPT-5.5": "2026-04-23", "GPT-5.4": "2026-03-15", "o3": "2025-12-20", "o4-mini": "2026-04-10", "GPT-4.1": "2025-10-01",
  "Claude Opus 4.7": "2026-05-08", "Claude Sonnet 4.6": "2026-05-01", "Claude Haiku 4.5": "2025-10-22",
  "Gemini 3.5 Flash": "2026-05-01", "Gemini 3.1 Pro": "2026-03-25",
  "Llama 4 Maverick": "2025-09-24", "Llama 4 Scout": "2025-09-24",
  "Grok 4.3": "2026-03-01",
  "Nova Premier": "2025-12-01", "Nova Pro": "2025-12-01",
  "Command A": "2025-10-10",
  "Mistral Large 3": "2025-11-18", "Mistral Small 4": "2026-03-16",
  "Stable Diffusion 3.5": "2025-10-22",
  "Midjourney V8.1": "2026-04-30",
  "Gen-4.5": "2026-04-01",
  "Eleven v3": "2026-02-10",
  "Suno v5": "2025-09-20",
  "Udio": "2024-08-05",
  "FLUX.2 [max]": "2026-03-01",
  "Hugging Face Inference API": "2023-06-01",
  "Ideogram V3": "2025-12-05",
  "Recraft V4.1 Pro": "2026-01-20",
  "Replicate API": "2023-01-01",
  // China
  "ERNIE 5.1": "2026-05-01", "Qwen3.7-Max": "2026-05-22",
  "Hy3 Preview": "2026-04-23", "豆包 2.0 Pro": "2026-02-15",
  "PanGu 5.5 NLP": "2025-12-20",
  "GLM-5.1": "2026-03-01", "GLM-4.7-Flash": "2026-02-01",
  "Kimi K2.6": "2026-04-15",
  "DeepSeek-V4-Pro": "2026-04-24", "DeepSeek-V4-Flash": "2026-04-24",
  "Spark X2": "2026-01-10", "Spark X2 Flash": "2026-04-28",
  "MiniMax M2.7": "2026-03-10", "Hailuo 2.3": "2025-10-28", "Speech-2.8": "2026-01-23", "Music-2.6": "2026-04-01", "Music-2.5": "2026-01-16",
  "Step-3.5 Flash": "2026-01-30", "Step-Audio 2.5 Realtime": "2026-05-08", "Step-Video-T2V": "2025-02-01", "Step Image Edit 2": "2026-04-29",
  "SkyReels V4": "2025-12-28", "Mureka V9": "2026-03-27", "Matrix-Game 3.0": "2026-03-27", "SkyClaw-v1.0": "2026-05-26",
  "Kling 3.0": "2026-02-05", "Kling 2.6": "2025-12-03", "Kling O1": "2025-12-01", "Kling 2.5 Turbo": "2025-09-01", "Kling 2.0": "2025-04-01",
  "MiMo-V2.5-Pro": "2026-04-22", "MiMo-V2-Pro": "2026-03-18", "MiMo-V2-Omni": "2026-03-18", "MiMo-V2-TTS": "2026-03-18", "MiMo-V2-Flash": "2025-12-16", "MiMo-V2.5": "2026-04-22", "MiMo-V2.5-TTS": "2026-04-24", "MiMo-V2.5-ASR": "2026-04-24",
  "Intern-S1-Pro": "2025-12-15",
  "Emu3.5": "2026-01-12",
  "紫东太初4.0": "2025-11-20",
  // Other
  "HyperCLOVA X SEED 32B": "2025-11-15",
  "EXAONE Deep": "2025-10-20",
  "SOLAR Open 100B": "2024-12-01",
  "Falcon-H1 Arabic 34B": "2026-01-15",
  "Baichuan 4": "2024-06-15", "Yi-Lightning": "2024-08-20", "dots.llm1": "2025-12-01",
  "子曰4.0": "2026-05-01", "言犀大模型": "2024-09-01", "Pharia-1 LLM-7B": "2025-10-01",
  "Kakao LLM": "2024-12-01", "A.X K1": "2025-06-15", "Namazu": "2025-08-01", "PLaMo Prime": "2025-07-01",
};

/** Cache input price per 1M tokens */
const CACHE: Record<string, number | null> = {
  "GPT-5.5": 2.50, "GPT-5.4": 1.25, "o3": 1.00, "o4-mini": 0.55, "GPT-4.1": 1.00,
  "Claude Opus 4.7": 0.50, "Claude Sonnet 4.6": 0.30, "Claude Haiku 4.5": 0.10,
  "Gemini 3.5 Flash": 0.375, "Gemini 3.1 Pro": 0.50,
  "Llama 4 Maverick": 0.10, "Llama 4 Scout": 0.10,
  "Grok 4.3": 0.625,
  "Nova Premier": 1.25, "Nova Pro": 0.40,
  "Command A": 1.25,
  "Mistral Large 3": 0.25, "Mistral Small 4": 0.075,
  "ERNIE 5.1": 2.00,
  "Qwen3.7-Max": null,
  "Hy3 Preview": 0.60,
  "豆包 2.0 Pro": 1.60,
  "GLM-5.1": null, "GLM-4.7-Flash": 0,
  "Kimi K2.6": 1.10,
  "DeepSeek-V4-Pro": 0.003625, "DeepSeek-V4-Flash": 0.0028,
  "Step-3.5 Flash": 0.05,
  "MiniMax M2.7": 0.35,
  "MiMo-V2.5-Pro": 0.04,
  "Intern-S1-Pro": 0.10,
  "HyperCLOVA X SEED 32B": 0.75,
  "EXAONE Deep": 0.75,
  "Falcon-H1 Arabic 34B": 0.15,
  "Baichuan 4": 0.25, "Yi-Lightning": 0.15, "dots.llm1": 0.15, "子曰4.0": 0.10,
  "言犀大模型": 0.25, "Pharia-1 LLM-7B": 0.15, "Kakao LLM": 0.25,
  "A.X K1": 0.50, "Namazu": 0.10, "PLaMo Prime": 0.50,
};

async function main() {
  console.log("Seeding with latest official model data...");
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 0");
  await prisma.dailyLog.deleteMany();
  await prisma.priceSnapshot.deleteMany();
  await prisma.modelPlanMapping.deleteMany();
  await prisma.subscriptionPlan.deleteMany();
  await prisma.model.deleteMany();
  await prisma.category.deleteMany();
  await prisma.platform.deleteMany();
  await prisma.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 1");

  // Categories
  await Promise.all([
    prisma.category.create({ data: { id: "cat-text", slug: "text", name: "文本生成", icon: "file-text", sortOrder: 1 } }),
    prisma.category.create({ data: { id: "cat-image", slug: "image", name: "图像生成", icon: "image", sortOrder: 2 } }),
    prisma.category.create({ data: { id: "cat-video", slug: "video", name: "视频生成", icon: "video", sortOrder: 3 } }),
    prisma.category.create({ data: { id: "cat-audio", slug: "audio", name: "音频与语音", icon: "music", sortOrder: 4 } }),
    prisma.category.create({ data: { id: "cat-code", slug: "code", name: "代码生成", icon: "code", sortOrder: 5 } }),
    prisma.category.create({ data: { id: "cat-multimodal", slug: "multimodal", name: "多模态", icon: "layers", sortOrder: 6 } }),
  ]);
  console.log("Created 6 categories");

  // ===== Platforms =====
  const allPlatforms = await Promise.all([
    // US — 35 platforms
    prisma.platform.create({ data: { id: "plat-openai", type: "MODEL_VENDOR", name: "OpenAI", website: "https://openai.com", description: "全球领先AI研究公司。GPT-5.5旗舰，o系列推理模型，全栈API生态。" } }),
    prisma.platform.create({ data: { id: "plat-anthropic", type: "MODEL_VENDOR", name: "Anthropic", website: "https://anthropic.com", description: "安全导向AI公司。Claude Opus 4.7旗舰，代理编码领先，MCP协议标准制定者。" } }),
    prisma.platform.create({ data: { id: "plat-google", type: "MODEL_VENDOR", name: "Google DeepMind", website: "https://deepmind.google", description: "Gemini 3.5 Flash最新旗舰，2M上下文，全模态，性价比突出。" } }),
    prisma.platform.create({ data: { id: "plat-meta", type: "MODEL_VENDOR", name: "Meta AI", website: "https://ai.meta.com", description: "开源大模型领导者。Llama 4全系原生多模态，1000万上下文窗口。" } }),
    prisma.platform.create({ data: { id: "plat-xai", type: "MODEL_VENDOR", name: "xAI", website: "https://x.ai", description: "马斯克创立。Grok 4.3旗舰，集成X/Twitter实时数据，性价比激进。" } }),
    prisma.platform.create({ data: { id: "plat-amazon", type: "TOOL_PLATFORM", name: "Amazon Bedrock", website: "https://aws.amazon.com/bedrock", description: "AWS托管推理。Nova系列自研+第三方全托管，企业级安全合规。" } }),
    prisma.platform.create({ data: { id: "plat-microsoft", type: "TOOL_PLATFORM", name: "Microsoft Azure AI", website: "https://azure.microsoft.com/products/ai-foundry", description: "Azure AI Foundry — OpenAI全系托管+Phi自研+Copilot企业套件。" } }),
    prisma.platform.create({ data: { id: "plat-cohere", type: "MODEL_VENDOR", name: "Cohere", website: "https://cohere.com", description: "企业RAG和搜索场景专家。Command A旗舰，Embed/Rerank检索领先。" } }),
    prisma.platform.create({ data: { id: "plat-mistral", type: "MODEL_VENDOR", name: "Mistral AI", website: "https://mistral.ai", description: "法国AI之旗。Large 3旗舰+Small 4统一多模态，欧洲GDPR合规。" } }),
    prisma.platform.create({ data: { id: "plat-perplexity", type: "TOOL_PLATFORM", name: "Perplexity AI", website: "https://perplexity.ai", description: "AI搜索引擎平台，集成多模型深度研究，实时网络搜索。" } }),
    prisma.platform.create({ data: { id: "plat-together", type: "TOOL_PLATFORM", name: "Together AI", website: "https://together.ai", description: "开源模型推理平台，200+模型托管，Batch API 5折。" } }),
    prisma.platform.create({ data: { id: "plat-fireworks", type: "TOOL_PLATFORM", name: "Fireworks AI", website: "https://fireworks.ai", description: "开发者最优推理体验，SOC2/HIPAA合规，按需GPU。" } }),
    prisma.platform.create({ data: { id: "plat-groq", type: "TOOL_PLATFORM", name: "Groq", website: "https://groq.com", description: "超快推理，自研LPU芯片，极低延迟。" } }),
    prisma.platform.create({ data: { id: "plat-cerebras", type: "TOOL_PLATFORM", name: "Cerebras", website: "https://cerebras.ai", description: "晶圆级AI芯片，WSE-3史上最大芯片，超高吞吐推理。" } }),
    prisma.platform.create({ data: { id: "plat-sambanova", type: "TOOL_PLATFORM", name: "SambaNova", website: "https://sambanova.ai", description: "可重构数据流架构芯片，SN50支持10万亿参数。" } }),
    prisma.platform.create({ data: { id: "plat-stability", type: "MODEL_VENDOR", name: "Stability AI", website: "https://stability.ai", description: "Stable Diffusion先驱，开源图像生成，API+Brand Studio。" } }),
    prisma.platform.create({ data: { id: "plat-midjourney", type: "MODEL_VENDOR", name: "Midjourney", website: "https://midjourney.com", description: "最受欢迎AI图像平台。V8.1最新，原生2K，速度提升5倍。" } }),
    prisma.platform.create({ data: { id: "plat-runway", type: "MODEL_VENDOR", name: "Runway", website: "https://runwayml.com", description: "AI视频编辑平台。Gen-4.5「全球最佳视频模型」，Aleph 2.0+GWM-1。" } }),
    prisma.platform.create({ data: { id: "plat-pika", type: "MODEL_VENDOR", name: "Pika", website: "https://pika.art", description: "AI视频创业公司，社交媒体内容快速创意生成。" } }),
    prisma.platform.create({ data: { id: "plat-luma", type: "MODEL_VENDOR", name: "Luma AI", website: "https://lumalabs.ai", description: "Ray 3电影级视频+3D捕捉，真实运动效果领先。" } }),
    prisma.platform.create({ data: { id: "plat-elevenlabs", type: "MODEL_VENDOR", name: "ElevenLabs", website: "https://elevenlabs.io", description: "语音合成领导平台。Eleven v3最新，错误率降68%，70+语言。" } }),
    prisma.platform.create({ data: { id: "plat-suno", type: "MODEL_VENDOR", name: "Suno", website: "https://suno.com", description: "AI音乐生成领导者，文本生成完整歌曲，多风格支持。" } }),
    prisma.platform.create({ data: { id: "plat-udio", type: "MODEL_VENDOR", name: "Udio", website: "https://udio.com", description: "AI音乐，48kHz最高音频质量，乐器分离清晰。" } }),
    prisma.platform.create({ data: { id: "plat-ai21", type: "MODEL_VENDOR", name: "AI21 Labs", website: "https://ai21.com", description: "以色列AI，Jamba系列SSM-Transformer混合架构，256K上下文。" } }),
    prisma.platform.create({ data: { id: "plat-bfl", type: "MODEL_VENDOR", name: "Black Forest Labs", website: "https://bfl.ai", description: "SD原团队创立。FLUX.2最新系列，照片写实度业界第一。" } }),
    prisma.platform.create({ data: { id: "plat-huggingface", type: "TOOL_PLATFORM", name: "Hugging Face", website: "https://huggingface.co", description: "全球最大开源模型Hub，Spaces+Inference API。" } }),
    prisma.platform.create({ data: { id: "plat-poe", type: "TOOL_PLATFORM", name: "Poe", website: "https://poe.com", description: "Quora旗下，100+多模态模型一站式访问，积分制付费。" } }),
    prisma.platform.create({ data: { id: "plat-you", type: "TOOL_PLATFORM", name: "You.com", website: "https://you.com", description: "AI搜索+生产力平台，智能搜索和复杂问题解决。" } }),
    prisma.platform.create({ data: { id: "plat-anyscale", type: "TOOL_PLATFORM", name: "Anyscale", website: "https://anyscale.com", description: "Ray分布式框架，HIPAA/SOC2/EU最全面合规。" } }),
    prisma.platform.create({ data: { id: "plat-replicate", type: "TOOL_PLATFORM", name: "Replicate", website: "https://replicate.com", description: "开源模型云推理，按运行时间付费，开发者友好。" } }),
    prisma.platform.create({ data: { id: "plat-ideogram", type: "MODEL_VENDOR", name: "Ideogram", website: "https://ideogram.ai", description: "AI图像生成，最佳文字渲染(OCR 82%)，Logo设计领先。" } }),
    prisma.platform.create({ data: { id: "plat-recraft", type: "MODEL_VENDOR", name: "Recraft", website: "https://recraft.ai", description: "AI设计平台，Logo/品牌/矢量插画，多模型调用。" } }),
    prisma.platform.create({ data: { id: "plat-databricks", type: "TOOL_PLATFORM", name: "Databricks Mosaic AI", website: "https://databricks.com", description: "企业数据+AI平台，DBRX开源模型，统一数据湖仓。" } }),
    prisma.platform.create({ data: { id: "plat-servicenow", type: "TOOL_PLATFORM", name: "ServiceNow", website: "https://servicenow.com", description: "企业工作流自动化，Now Assist AI多模型集成。" } }),
    prisma.platform.create({ data: { id: "plat-fal", type: "TOOL_PLATFORM", name: "FAL.ai", website: "https://fal.ai", description: "高性能推理API，最低延迟，图像生成成本最低之一。" } }),
    // China — 24
    prisma.platform.create({ data: { id: "plat-baidu", type: "MODEL_VENDOR", name: "百度文心", website: "https://yiyan.baidu.com", description: "百度自研。ERNIE 5.1旗舰(2026.5)，2.4万亿参数全模态，中文C-Eval 96.0。" } }),
    prisma.platform.create({ data: { id: "plat-alibaba", type: "MODEL_VENDOR", name: "阿里通义千问", website: "https://tongyi.aliyun.com", description: "全球最大开源家族。Qwen3.7-Max最新(2026.5.22)，支持119种语言。" } }),
    prisma.platform.create({ data: { id: "plat-tencent", type: "MODEL_VENDOR", name: "腾讯混元", website: "https://hunyuan.tencent.com", description: "Hy3 Preview最新(2026.4)，295B MoE，推理效率提升40%，256K上下文。" } }),
    prisma.platform.create({ data: { id: "plat-bytedance", type: "MODEL_VENDOR", name: "字节豆包", website: "https://www.doubao.com", description: "中国最大C端AI(MAU 3.45亿)。豆包2.0 Pro旗舰，Seedance 2.0视频。" } }),
    prisma.platform.create({ data: { id: "plat-huawei", type: "MODEL_VENDOR", name: "华为盘古", website: "https://www.huaweicloud.com/product/pangu.html", description: "全栈自主(昇腾+鸿蒙)，NLP/CV/多模态/科学计算五大模型，ModelArts Studio开发平台。" } }),
    prisma.platform.create({ data: { id: "plat-zhipu", type: "MODEL_VENDOR", name: "智谱AI", website: "https://zhipu.ai", description: "清华系。GLM-5.1最新旗舰(2026.3)，GLM-4.7-Flash永久免费。" } }),
    prisma.platform.create({ data: { id: "plat-moonshot", type: "MODEL_VENDOR", name: "月之暗面Kimi", website: "https://kimi.moonshot.cn", description: "Kimi K2.6最新，支持文本/图像/视频，思考+非思考双模式。" } }),
    prisma.platform.create({ data: { id: "plat-deepseek", type: "MODEL_VENDOR", name: "DeepSeek", website: "https://deepseek.com", description: "全球性价比之王。V4-Pro/V4-Flash(2026.4.24)，Flash仅0.14美元/百万token。" } }),
    prisma.platform.create({ data: { id: "plat-iflytek", type: "MODEL_VENDOR", name: "科大讯飞星火", website: "https://xinghuo.xfyun.cn", description: "语音交互龙头，教育/医疗垂直场景领先，政府AI采购第一。" } }),
    prisma.platform.create({ data: { id: "plat-sensetime", type: "MODEL_VENDOR", name: "商汤日日新", website: "https://www.sensenova.cn", description: "计算机视觉先驱，具身智能+工业场景，Kapi相机App 1000万用户。" } }),
    prisma.platform.create({ data: { id: "plat-minimax", type: "MODEL_VENDOR", name: "MiniMax", website: "https://minimax.com", description: "M2.7最新旗舰，Hailuo 2.3视频，Speech-2.8/Music-2.6音频矩阵。" } }),
    prisma.platform.create({ data: { id: "plat-baichuan", type: "MODEL_VENDOR", name: "百川智能", website: "https://baichuan-ai.com", description: "王小川创办，聚焦医疗垂直，曾推Baichuan系列开源模型。" } }),
    prisma.platform.create({ data: { id: "plat-01ai", type: "MODEL_VENDOR", name: "零一万物", website: "https://01.ai", description: "李开复创办，转向B2B服务，万智企业多智能体平台。" } }),
    prisma.platform.create({ data: { id: "plat-stepfun", type: "MODEL_VENDOR", name: "阶跃星辰", website: "https://stepfun.com", description: "Step-3.5 Flash(2026.1)，196B MoE/11B激活，Apache 2.0开源，256K上下文。" } }),
    prisma.platform.create({ data: { id: "plat-kunlun", type: "MODEL_VENDOR", name: "昆仑万维天工", website: "https://tiangong.cn", description: "AGI战略。SkyReels V4视频全球第一，Mureka V9音乐，Matrix-Game 3.0游戏世界模型。" } }),
    prisma.platform.create({ data: { id: "plat-kuaishou", type: "MODEL_VENDOR", name: "快手可灵", website: "https://klingai.kuaishou.com", description: "Kling 3.0(2026.2)，业界首个原生4K，5语言原生音频，ArenaELO 1240第一。" } }),
    prisma.platform.create({ data: { id: "plat-xiaomi", type: "MODEL_VENDOR", name: "小米MiMo", website: "https://mimo.mi.com", description: "自研，全球开源第一，推理成本仅闭源旗舰2.5%，人车家全生态。" } }),
    prisma.platform.create({ data: { id: "plat-lenovo", type: "TOOL_PLATFORM", name: "联想天禧", website: "https://www.lenovo.com", description: "端边云一体化，行业首个消费级原生AI架构，80% Token本地完成。" } }),
    prisma.platform.create({ data: { id: "plat-shlab", type: "MODEL_VENDOR", name: "上海AI实验室", website: "https://www.shlab.org.cn", description: "国家实验室。Intern-S1-Pro，万亿参数科学多模态，512专家MoE。" } }),
    prisma.platform.create({ data: { id: "plat-baai", type: "MODEL_VENDOR", name: "北京智源BAAI", website: "https://www.baai.ac.cn", description: "Emu3.5 Nature正刊发表，统一自回归跨模态。" } }),
    prisma.platform.create({ data: { id: "plat-cas", type: "MODEL_VENDOR", name: "中科院紫东太初", website: "https://taichu.ia.ac.cn", description: "国家级多模态，全栈国产化，180分钟长视频理解，60+行业赋能。" } }),
    prisma.platform.create({ data: { id: "plat-red", type: "MODEL_VENDOR", name: "小红书Dots", website: "https://www.xiaohongshu.com", description: "2026年AI一级部门Dots，自研dots系列，开源Relax RL引擎。" } }),
    prisma.platform.create({ data: { id: "plat-netease", type: "MODEL_VENDOR", name: "网易子曰", website: "https://www.youdao.com", description: "游戏AI(智能NPC/AI队友)，有道子曰4.0全模态开源，ThinkFlow 20+模型。" } }),
    prisma.platform.create({ data: { id: "plat-jd", type: "MODEL_VENDOR", name: "京东言犀", website: "https://www.jdcloud.com", description: "京东旗下，零售/物流/供应链场景专精。" } }),
    // Other — 10
    prisma.platform.create({ data: { id: "plat-alephalpha", type: "MODEL_VENDOR", name: "Aleph Alpha", website: "https://aleph-alpha.com", description: "德国主权AI，PhariaAI平台，2026年被Cohere收购(估值$200亿)。" } }),
    prisma.platform.create({ data: { id: "plat-lighton", type: "TOOL_PLATFORM", name: "LightOn", website: "https://lighton.ai", description: "法国主权AI平台，Paradigm企业GenAI，GDPR合规。" } }),
    prisma.platform.create({ data: { id: "plat-naver", type: "MODEL_VENDOR", name: "Naver HyperCLOVA", website: "https://navercloud.com", description: "韩国最大搜索引擎，全模态推理模型SEED 32B，128K上下文。" } }),
    prisma.platform.create({ data: { id: "plat-kakao", type: "MODEL_VENDOR", name: "Kakao AI", website: "https://kakao.com", description: "韩国Kakao集团，依托KakaoTalk生态，多模态扩展中。" } }),
    prisma.platform.create({ data: { id: "plat-lg", type: "MODEL_VENDOR", name: "LG EXAONE", website: "https://lgresearch.ai", description: "LG集团AI研究院，236B旗舰模型，EXAONE Deep推理系列。" } }),
    prisma.platform.create({ data: { id: "plat-skt", type: "MODEL_VENDOR", name: "SK Telecom A.X", website: "https://www.sktelecom.com", description: "韩国SK电讯，500B超大规模韩语模型，韩语效率比GPT-4o高33%。" } }),
    prisma.platform.create({ data: { id: "plat-upstage", type: "MODEL_VENDOR", name: "Upstage SOLAR", website: "https://upstage.ai", description: "韩国AI公司，SOLAR可扩展大模型，文档AI企业优化。" } }),
    prisma.platform.create({ data: { id: "plat-sakana", type: "MODEL_VENDOR", name: "Sakana AI", website: "https://sakana.ai", description: "东京AI实验室，Transformer合著者创立，进化式AI技术先驱。" } }),
    prisma.platform.create({ data: { id: "plat-pfn", type: "MODEL_VENDOR", name: "Preferred Networks", website: "https://preferred.jp", description: "日本AI，PLaMo系列日语大模型，自研MN-Core芯片。" } }),
    prisma.platform.create({ data: { id: "plat-tii", type: "MODEL_VENDOR", name: "TII Falcon", website: "https://www.tii.ae", description: "阿布扎比技术创新院，世界最强阿拉伯语AI，Mamba-Transformer混合。" } }),
  ]);
  console.log(`Created ${allPlatforms.length} platforms`);

  // ===== Model Definitions — latest from official sources =====
  type MDef = { p: string; c: string; n: string; d: string; q: number; pr: number; po: number; ctx: number; u: string; img?: true; perImg?: number; vid?: true; perVid?: number; aud?: true };
  const mdefs: MDef[] = [
    // === US ===
    // OpenAI (official pricing May 2026)
    { p: "plat-openai", c: "cat-multimodal", n: "GPT-5.5", d: "OpenAI最新旗舰(2026.4.23)。全模态(文本+图像+音频+视频)，105万上下文。", q: 9.8, pr: 0.000005, po: 0.000030, ctx: 1050000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-multimodal", n: "GPT-5.4", d: "主力全模态模型。$2.50/$15 per 1M，105万上下文，文本+图像+音频。", q: 9.5, pr: 0.0000025, po: 0.000015, ctx: 1050000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-text", n: "o3", d: "旗舰推理模型。复杂推理/数学/编程首选，20万上下文。", q: 9.7, pr: 0.000002, po: 0.000008, ctx: 200000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-code", n: "o3", d: "最强推理模型。复杂数学/编程/科学首选，SWE-bench顶尖。", q: 9.7, pr: 0.000002, po: 0.000008, ctx: 200000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-code", n: "o4-mini", d: "经济型推理模型。$1.10/$4.40 per 1M，代码/数学推理出色。", q: 9.3, pr: 0.0000011, po: 0.0000044, ctx: 200000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-text", n: "GPT-5.4-mini", d: "高性价比轻量模型。$0.75/$4.50 per 1M，40万上下文。", q: 8.8, pr: 0.00000075, po: 0.0000045, ctx: 400000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-text", n: "GPT-5.4-nano", d: "超低成本模型。$0.20/$1.25 per 1M，40万上下文。", q: 8.2, pr: 0.0000002, po: 0.00000125, ctx: 400000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-text", n: "GPT-4.1-mini", d: "百万上下文轻量版。$0.40/$1.60 per 1M。", q: 8.5, pr: 0.0000004, po: 0.0000016, ctx: 1000000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-text", n: "GPT-4.1-nano", d: "百万上下文超低成本。$0.10/$0.40 per 1M。", q: 8.0, pr: 0.0000001, po: 0.0000004, ctx: 1000000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-multimodal", n: "GPT-4.1", d: "100万上下文，成熟稳定，文本+视觉理解。$2/$8 per 1M。", q: 9.2, pr: 0.000002, po: 0.000008, ctx: 1000000, u: "https://platform.openai.com/docs/models" },
    { p: "plat-openai", c: "cat-image", n: "DALL-E 4", d: "OpenAI图像生成，多种风格。$0.04-$0.18/张。", q: 9.3, pr: 0, po: 0, ctx: 0, u: "https://platform.openai.com/docs/models", img: true, perImg: 0.04 },
    // Anthropic (official May 2026)
    { p: "plat-anthropic", c: "cat-multimodal", n: "Claude Opus 4.7", d: "Anthropic最新旗舰(2026.5.8)。全模态(文本+图像+代码)，代理编码大幅提升。$5/$25 per 1M。", q: 9.8, pr: 0.000005, po: 0.000025, ctx: 1000000, u: "https://docs.anthropic.com/en/docs/about-claude/models" },
    { p: "plat-anthropic", c: "cat-multimodal", n: "Claude Sonnet 4.6", d: "主力全模态模型。$3/$15 per 1M，100万上下文，支持视觉理解。", q: 9.5, pr: 0.000003, po: 0.000015, ctx: 1000000, u: "https://docs.anthropic.com/en/docs/about-claude/models" },
    { p: "plat-anthropic", c: "cat-text", n: "Claude Haiku 4.5", d: "轻量快速模型。$1/$5 per 1M，20万上下文，实时场景首选。", q: 8.8, pr: 0.000001, po: 0.000005, ctx: 200000, u: "https://docs.anthropic.com/en/docs/about-claude/models" },
    { p: "plat-anthropic", c: "cat-multimodal", n: "Claude Sonnet 4.5", d: "上一代主力模型，仍可用。$3/$15 per 1M，20万上下文。", q: 9.2, pr: 0.000003, po: 0.000015, ctx: 200000, u: "https://docs.anthropic.com/en/docs/about-claude/models" },
    // Google (official May 2026)
    { p: "plat-google", c: "cat-multimodal", n: "Gemini 3.5 Flash", d: "Google最新旗舰(2026.5)。$1.50/$9 per 1M，全模态。", q: 9.6, pr: 0.0000015, po: 0.000009, ctx: 2097152, u: "https://ai.google.dev/pricing" },
    { p: "plat-google", c: "cat-multimodal", n: "Gemini 3.1 Pro", d: "最强推理Gemini。$2-$4/$12-$18 per 1M（按上下文分档）。", q: 9.5, pr: 0.000002, po: 0.000012, ctx: 2097152, u: "https://ai.google.dev/pricing" },
    { p: "plat-google", c: "cat-multimodal", n: "Gemini 3.1 Flash-Lite", d: "超低成本多模态。$0.25/$1.50 per 1M，高性价比。", q: 8.6, pr: 0.00000025, po: 0.0000015, ctx: 1048576, u: "https://ai.google.dev/pricing" },
    { p: "plat-google", c: "cat-image", n: "Imagen 4", d: "Google最新图像生成，高质输出，多风格支持。", q: 9.2, pr: 0, po: 0, ctx: 0, u: "https://deepmind.google", img: true, perImg: 0.02 },
    { p: "plat-google", c: "cat-video", n: "Veo 3.1", d: "Google视频生成模型，电影级质量。", q: 9.3, pr: 0, po: 0, ctx: 0, u: "https://deepmind.google", vid: true, perVid: 0.30 },
    // Meta (official 2025)
    { p: "plat-meta", c: "cat-text", n: "Llama 4 Maverick", d: "MoE 70B，原生多模态，1000万上下文，开源。", q: 9.1, pr: 0.0000002, po: 0.0000008, ctx: 10000000, u: "https://ai.meta.com/llama/" },
    { p: "plat-meta", c: "cat-text", n: "Llama 4 Scout", d: "17B MoE，单块H100可跑，1000万上下文。", q: 8.8, pr: 0.0000002, po: 0.0000008, ctx: 10000000, u: "https://ai.meta.com/llama/" },
    { p: "plat-meta", c: "cat-text", n: "Llama 3.3 70B", d: "以极低成本实现405B级性能，成熟稳定。", q: 8.7, pr: 0.00000015, po: 0.0000006, ctx: 131072, u: "https://ai.meta.com/llama/" },
    // xAI
    { p: "plat-xai", c: "cat-text", n: "Grok 4.3", d: "xAI旗舰(2026.3)。$1.25/$2.50 per 1M，100万上下文，集成X/Twitter实时数据。", q: 9.3, pr: 0.00000125, po: 0.0000025, ctx: 1048576, u: "https://x.ai/models" },
    // Amazon
    { p: "plat-amazon", c: "cat-multimodal", n: "Nova Premier", d: "AWS旗舰多模态，100万上下文。$2.50/$12.50 per 1M。", q: 9.2, pr: 0.0000025, po: 0.0000125, ctx: 1048576, u: "https://aws.amazon.com/bedrock/nova/" },
    { p: "plat-amazon", c: "cat-multimodal", n: "Nova Pro", d: "性价比多模态主力。$0.80/$3.20 per 1M，30万上下文。", q: 8.9, pr: 0.0000008, po: 0.0000032, ctx: 307200, u: "https://aws.amazon.com/bedrock/nova/" },
    { p: "plat-amazon", c: "cat-multimodal", n: "Nova Lite", d: "轻量多模态。$0.06/$0.24 per 1M，30万上下文。", q: 8.4, pr: 0.00000006, po: 0.00000024, ctx: 307200, u: "https://aws.amazon.com/bedrock/nova/" },
    { p: "plat-amazon", c: "cat-text", n: "Nova Micro", d: "纯文本超低成本。$0.035/$0.14 per 1M，12.8万上下文。", q: 8.0, pr: 0.000000035, po: 0.00000014, ctx: 128000, u: "https://aws.amazon.com/bedrock/nova/" },
    // Cohere
    { p: "plat-cohere", c: "cat-text", n: "Command A", d: "Cohere旗舰(2025.3)。$2.50/$10 per 1M，256K上下文，企业RAG专精。", q: 8.9, pr: 0.0000025, po: 0.00001, ctx: 262144, u: "https://cohere.com/pricing" },
    // Mistral
    { p: "plat-mistral", c: "cat-text", n: "Mistral Large 3", d: "最新旗舰(2025.12)。$0.50/$1.50 per 1M，比Large 2便宜75%，26.2万上下文。", q: 9.0, pr: 0.0000005, po: 0.0000015, ctx: 262144, u: "https://mistral.ai/models" },
    { p: "plat-mistral", c: "cat-text", n: "Mistral Small 4", d: "统一推理+多模态+编码(2026.3.16)。$0.15/$0.60 per 1M。", q: 8.6, pr: 0.00000015, po: 0.0000006, ctx: 262144, u: "https://mistral.ai/models" },
    { p: "plat-mistral", c: "cat-code", n: "Codestral", d: "Mistral代码专用模型，代码生成补全优化。", q: 8.7, pr: 0.0000003, po: 0.0000009, ctx: 32768, u: "https://mistral.ai/models" },
    { p: "plat-mistral", c: "cat-multimodal", n: "Pixtral Large", d: "Mistral多模态视觉语言模型，文本+图像理解。", q: 8.8, pr: 0.0000005, po: 0.0000015, ctx: 131072, u: "https://mistral.ai/models" },
    // Stability AI
    { p: "plat-stability", c: "cat-image", n: "Stable Diffusion 3.5", d: "开源图像生成标杆，提示词遵循强。$0.0035-$0.06/张。", q: 8.8, pr: 0, po: 0, ctx: 0, u: "https://stability.ai", img: true, perImg: 0.0035 },
    // Midjourney
    { p: "plat-midjourney", c: "cat-image", n: "Midjourney V8.1", d: "最新版(2026.4.30)。原生2K分辨率，速度提升5倍，照片级写实。", q: 9.6, pr: 0, po: 0, ctx: 0, u: "https://docs.midjourney.com", img: true, perImg: 0.04 },
    // Runway
    { p: "plat-runway", c: "cat-video", n: "Gen-4.5", d: "2026年最新，标榜「全球最佳视频模型」。$0.12/秒，4K输出。", q: 9.4, pr: 0, po: 0, ctx: 0, u: "https://runwayml.com", vid: true, perVid: 0.12 },
    // Pika
    { p: "plat-pika", c: "cat-video", n: "Pika 2.5", d: "快速视频生成，社交媒体创意，Pikaswaps/Pikaffects特色功能。", q: 8.7, pr: 0, po: 0, ctx: 0, u: "https://pika.art", vid: true, perVid: 0.10 },
    // Luma AI
    { p: "plat-luma", c: "cat-video", n: "Ray 3", d: "电影级真实运动视频+3D捕捉，HDR/EXR导出。", q: 9.2, pr: 0, po: 0, ctx: 0, u: "https://lumalabs.ai", vid: true, perVid: 0.30 },
    // ElevenLabs
    { p: "plat-elevenlabs", c: "cat-audio", n: "Eleven v3", d: "最新(2026.2)。错误率降68%至4.9%，速度增15-20%，70+语言。", q: 9.5, pr: 0, po: 0, ctx: 0, u: "https://elevenlabs.io", aud: true },
    // Suno
    { p: "plat-suno", c: "cat-audio", n: "Suno v5", d: "AI音乐生成旗舰，文本→完整歌曲，流行/摇滚/说唱等。", q: 9.0, pr: 0, po: 0, ctx: 0, u: "https://suno.com", aud: true },
    // Udio
    { p: "plat-udio", c: "cat-audio", n: "Udio", d: "AI音乐，48kHz最高音频质量，乐器分离清晰。", q: 9.1, pr: 0, po: 0, ctx: 0, u: "https://udio.com", aud: true },
    // AI21
    { p: "plat-ai21", c: "cat-text", n: "Jamba Large 1.7", d: "SSM-Transformer混合架构，256K上下文，Apache 2.0开源。", q: 8.8, pr: 0.000002, po: 0.000008, ctx: 262144, u: "https://ai21.com/jamba" },
    // BFL
    { p: "plat-bfl", c: "cat-image", n: "FLUX.2 [max]", d: "最高质量图像旗舰。$0.04-$0.07/张，4K分辨率。", q: 9.7, pr: 0, po: 0, ctx: 0, u: "https://bfl.ai", img: true, perImg: 0.06 },
    { p: "plat-bfl", c: "cat-image", n: "FLUX.2 [klein]", d: "开源最快图像模型，4B/9B可选，$0.014/张，亚秒级生成。", q: 8.9, pr: 0, po: 0, ctx: 0, u: "https://bfl.ai", img: true, perImg: 0.014 },
    // Hugging Face / Replicate
    { p: "plat-huggingface", c: "cat-text", n: "Hugging Face Inference API", d: "无服务器API，100万+开源模型托管推理。", q: 7.5, pr: 0, po: 0, ctx: 0, u: "https://huggingface.co/inference-api" },
    { p: "plat-ideogram", c: "cat-image", n: "Ideogram V3", d: "最佳文字渲染(OCR 82%)，Logo/设计领先。$0.04/张。", q: 9.0, pr: 0, po: 0, ctx: 0, u: "https://ideogram.ai", img: true, perImg: 0.04 },
    { p: "plat-recraft", c: "cat-image", n: "Recraft V4.1 Pro", d: "AI品牌设计，Logo/矢量插画专精。$0.03/张。", q: 8.9, pr: 0, po: 0, ctx: 0, u: "https://recraft.ai", img: true, perImg: 0.03 },
    { p: "plat-replicate", c: "cat-image", n: "Replicate API", d: "开源模型云推理，按运行时间付费，500+模型。", q: 7.8, pr: 0, po: 0, ctx: 0, u: "https://replicate.com/explore", img: true, perImg: 0.001 },
    // === CHINA ===
    { p: "plat-baidu", c: "cat-multimodal", n: "ERNIE 5.1", d: "百度最新(2026.5)。2.4万亿参数全模态统一架构。输入4元/输出18元 per 1M。", q: 9.5, pr: 0.00000055, po: 0.0000025, ctx: 131072, u: "https://yiyan.baidu.com" },
    { p: "plat-baidu", c: "cat-text", n: "ERNIE 4.5", d: "上一代旗舰，性价比高，仍广泛使用。", q: 9.0, pr: 0.0000003, po: 0.0000012, ctx: 32768, u: "https://yiyan.baidu.com" },
    { p: "plat-alibaba", c: "cat-multimodal", n: "Qwen3.7-Max", d: "阿里最新(2026.5.22)。全球最大开源家族旗舰。输入12元/输出36元 per 1M。", q: 9.5, pr: 0.00000167, po: 0.000005, ctx: 131072, u: "https://tongyi.aliyun.com" },
    { p: "plat-alibaba", c: "cat-text", n: "Qwen3.6-Flash", d: "阿里最快速模型，低成本高吞吐。", q: 8.5, pr: 0.0000002, po: 0.0000006, ctx: 32768, u: "https://tongyi.aliyun.com" },
    { p: "plat-alibaba", c: "cat-image", n: "Qwen-Image", d: "阿里图像生成模型。", q: 8.7, pr: 0, po: 0, ctx: 0, u: "https://tongyi.aliyun.com", img: true, perImg: 0.01 },
    { p: "plat-tencent", c: "cat-text", n: "Hy3 Preview", d: "腾讯最新(2026.4.23)。295B MoE/21B激活，推理效率提升40%，256K上下文。输入1.2-2元/输出4-8元。", q: 9.3, pr: 0.00000028, po: 0.0000011, ctx: 262144, u: "https://hunyuan.tencent.com" },
    { p: "plat-bytedance", c: "cat-multimodal", n: "豆包 2.0 Pro", d: "字节最新(2026.2)。中国最大C端AI。输入3.2元/输出16元 per 1M。", q: 9.3, pr: 0.00000044, po: 0.0000022, ctx: 131072, u: "https://www.doubao.com" },
    { p: "plat-bytedance", c: "cat-text", n: "豆包 2.0 Lite", d: "字节轻量模型，高性价比。输入0.6元/输出3.6元 per 1M。", q: 8.6, pr: 0.00000008, po: 0.0000005, ctx: 32768, u: "https://www.doubao.com" },
    { p: "plat-bytedance", c: "cat-video", n: "Seedance 2.0", d: "字节视频生成，约1元/秒。", q: 9.1, pr: 0, po: 0, ctx: 0, u: "https://www.doubao.com", vid: true, perVid: 0.14 },
    { p: "plat-huawei", c: "cat-text", n: "PanGu 5.5 NLP", d: "华为全栈自研，718B MoE/256专家，工业/政务垂直。", q: 9.1, pr: 0.0000008, po: 0.0000025, ctx: 131072, u: "https://www.huaweicloud.com/product/pangu.html" },
    { p: "plat-zhipu", c: "cat-text", n: "GLM-5.1", d: "智谱最新旗舰(2026.3)。SWE-bench第一梯队，Agent能力突出。", q: 9.3, pr: 0.0000007, po: 0.0000021, ctx: 204800, u: "https://zhipu.ai" },
    { p: "plat-zhipu", c: "cat-text", n: "GLM-4.7-Flash", d: "永久免费旗舰级模型(2026.2)。300B MoE，性价比极致。", q: 8.9, pr: 0, po: 0, ctx: 131072, u: "https://zhipu.ai" },
    { p: "plat-moonshot", c: "cat-text", n: "Kimi K2.6", d: "最新(2026.4)。文本/图像/视频输入，思考+非思考双模式。输入6.5元/输出27元。", q: 9.4, pr: 0.0000009, po: 0.00000375, ctx: 262144, u: "https://kimi.moonshot.cn" },
    { p: "plat-moonshot", c: "cat-text", n: "Kimi K2", d: "上一代长上下文模型，性价比优秀。", q: 9.1, pr: 0.0000005, po: 0.000002, ctx: 131072, u: "https://kimi.moonshot.cn" },
    { p: "plat-deepseek", c: "cat-text", n: "DeepSeek-V4-Pro", d: "最新旗舰(2026.4.24)。1.6T总参/49B激活，100万上下文。$0.435/$0.87 per 1M(折扣)。", q: 9.5, pr: 0.000000435, po: 0.00000087, ctx: 1048576, u: "https://deepseek.com" },
    { p: "plat-deepseek", c: "cat-text", n: "DeepSeek-V4-Flash", d: "超低成本(2026.4.24)。284B/13B激活，$0.14/$0.28 per 1M，全球最低价区间。", q: 9.1, pr: 0.00000014, po: 0.00000028, ctx: 1048576, u: "https://deepseek.com" },
    { p: "plat-deepseek", c: "cat-code", n: "DeepSeek Coder", d: "DeepSeek代码专用模型，编程/补全/调试优化。", q: 9.0, pr: 0.00000014, po: 0.00000028, ctx: 131072, u: "https://deepseek.com" },
    { p: "plat-iflytek", c: "cat-multimodal", n: "Spark X2", d: "星火旗舰(2026.2)。293B MoE全国产算力，语音交互龙头，130+语种。", q: 8.9, pr: 0.0000005, po: 0.0000015, ctx: 131072, u: "https://xinghuo.xfyun.cn" },
    { p: "plat-iflytek", c: "cat-text", n: "Spark X2 Flash", d: "轻量Agent模型(2026.4)，30B中等尺寸，192K上下文，高频场景优化。", q: 8.6, pr: 0.00000015, po: 0.00000045, ctx: 196608, u: "https://xinghuo.xfyun.cn" },
    { p: "plat-sensetime", c: "cat-multimodal", n: "SenseNova 6.7 Flash-Lite", d: "轻量化多模态智能体(2026.5)，原生多模态架构，Token消耗降60%。", q: 9.0, pr: 0, po: 0, ctx: 131072, u: "https://www.sensenova.cn" },
    { p: "plat-sensetime", c: "cat-multimodal", n: "SenseNova U1", d: "原生理解生成统一模型(2026.4)，NEO-unify架构，去除视觉编码器。", q: 8.9, pr: 0.0000003, po: 0.0000009, ctx: 131072, u: "https://www.sensenova.cn" },
    { p: "plat-sensetime", c: "cat-image", n: "SenseNova U1 Lite", d: "开源轻量版，8B稠密/A3B MoE，连续图文创作输出。", q: 8.6, pr: 0, po: 0, ctx: 0, u: "https://www.sensenova.cn", img: true, perImg: 0.005 },
    { p: "plat-sensetime", c: "cat-multimodal", n: "SenseNova U1 Fast", d: "U1加速版，专供信息图(Infographics)生成。", q: 8.5, pr: 0.0000002, po: 0.0000006, ctx: 65536, u: "https://www.sensenova.cn" },
    { p: "plat-minimax", c: "cat-text", n: "MiniMax M2.7", d: "最新旗舰(2026.3)。多模态矩阵+语音+音乐全覆盖。", q: 9.2, pr: 0.0000007, po: 0.0000014, ctx: 131072, u: "https://minimax.com" },
    { p: "plat-minimax", c: "cat-video", n: "Hailuo 2.3", d: "视频生成模型，突破性身体运动/面部表情/物理真实感。768p/1080p，6-10秒。", q: 9.2, pr: 0, po: 0, ctx: 0, u: "https://minimax.com", vid: true, perVid: 0.12 },
    { p: "plat-minimax", c: "cat-audio", n: "Speech-2.8", d: "语音合成最新(2026.1)。自然声音标签，逼真语音，纯净音频质量。", q: 9.0, pr: 0, po: 0, ctx: 0, u: "https://minimax.com", aud: true },
    { p: "plat-minimax", c: "cat-audio", n: "Music-2.6", d: "音乐生成最新(2026.4)。支持Cover重编曲，增强低音，结构标签。44.1kHz/256kbps。", q: 8.9, pr: 0, po: 0, ctx: 0, u: "https://minimax.com", aud: true },
    { p: "plat-minimax", c: "cat-audio", n: "Music-2.5", d: "音乐生成(2026.1)。精细结构控制，支持4分钟歌曲。", q: 8.7, pr: 0, po: 0, ctx: 0, u: "https://minimax.com", aud: true },
    { p: "plat-minimax", c: "cat-video", n: "Hailuo I2V-01-Director", d: "图生视频导演模式，优异摄像机运动指令遵循。", q: 9.0, pr: 0, po: 0, ctx: 0, u: "https://minimax.com", vid: true, perVid: 0.10 },
    { p: "plat-stepfun", c: "cat-text", n: "Step-3.5 Flash", d: "196B MoE/11B激活(2026.1.30)。Apache 2.0开源，256K上下文。$0.10/$0.30 per 1M。", q: 9.0, pr: 0.0000001, po: 0.0000003, ctx: 262144, u: "https://stepfun.com" },
    { p: "plat-stepfun", c: "cat-audio", n: "Step-Audio 2.5 Realtime", d: "实时语音大模型(2026.5)，副语言感知、人设自定义、对话能力。", q: 8.9, pr: 0, po: 0, ctx: 0, u: "https://platform.stepfun.com", aud: true },
    { p: "plat-stepfun", c: "cat-video", n: "Step-Video-T2V", d: "文生视频大模型，300亿参数，单次生成204帧/540P，支持复杂运动。2025.2开源。", q: 8.7, pr: 0, po: 0, ctx: 0, u: "https://platform.stepfun.com", vid: true, perVid: 0.15 },
    { p: "plat-stepfun", c: "cat-audio", n: "Step TTS 2", d: "文生音频大模型，纯LLM架构，20+情绪风格可控，方言口音精准复刻。", q: 8.6, pr: 0, po: 0, ctx: 0, u: "https://platform.stepfun.com", aud: true },
    { p: "plat-stepfun", c: "cat-audio", n: "Step ASR 1.1", d: "语音识别模型，支持中英文及方言，流式实时转写。", q: 8.4, pr: 0, po: 0, ctx: 0, u: "https://platform.stepfun.com", aud: true },
    { p: "plat-stepfun", c: "cat-image", n: "Step Image Edit 2", d: "图像编辑生成模型，3.5B参数，KRIS-Bench轻量级第一。0.7秒出图，0.02元/张。2026.4发布。", q: 8.5, pr: 0, po: 0, ctx: 0, u: "https://platform.stepfun.com", img: true, perImg: 0.003 },
    { p: "plat-kunlun", c: "cat-video", n: "SkyReels V4", d: "视频生成双榜全球第一，文生/图生视频，音画一体双流架构。", q: 9.4, pr: 0, po: 0, ctx: 0, u: "https://tiangong.cn", vid: true, perVid: 0.20 },
    { p: "plat-kunlun", c: "cat-audio", n: "Mureka V9", d: "音乐创作大模型，MusiCoT技术体系，支持按创作意图完成歌曲。2026.3发布。", q: 8.8, pr: 0, po: 0, ctx: 0, u: "https://tiangong.cn", aud: true },
    { p: "plat-kunlun", c: "cat-video", n: "Matrix-Game 3.0", d: "工业级开源游戏世界模型，长时序一致性+实时交互。2026.3发布。", q: 8.7, pr: 0, po: 0, ctx: 0, u: "https://tiangong.cn", vid: true, perVid: 0.15 },
    { p: "plat-kunlun", c: "cat-text", n: "SkyClaw-v1.0", d: "高性能Agent模型，百万Token上下文，性能接近DeepSeek V4 Pro。2026.5发布。", q: 9.0, pr: 0.0000003, po: 0.0000009, ctx: 1048576, u: "https://tiangong.cn" },
    { p: "plat-kuaishou", c: "cat-video", n: "Kling 3.0", d: "2026.2.5发布。业界首个原生4K，5语言音频，ArenaELO 1240第一。", q: 9.4, pr: 0, po: 0, ctx: 0, u: "https://klingai.kuaishou.com", vid: true, perVid: 0.15 },
    { p: "plat-kuaishou", c: "cat-video", n: "Kling 2.6", d: "集成音频生成，支持音画同步。2026.3增加精确动作控制。", q: 9.2, pr: 0, po: 0, ctx: 0, u: "https://klingai.kuaishou.com", vid: true, perVid: 0.10 },
    { p: "plat-kuaishou", c: "cat-video", n: "Kling O1", d: "首个大一统多模态创作工具，Omni全模态定位，世界模型序章。2025.12发布。", q: 9.3, pr: 0, po: 0, ctx: 0, u: "https://klingai.kuaishou.com", vid: true, perVid: 0.12 },
    { p: "plat-kuaishou", c: "cat-video", n: "Kling 2.5 Turbo", d: "成本降低近30%，效率优化版本。2025.9发布。", q: 8.9, pr: 0, po: 0, ctx: 0, u: "https://klingai.kuaishou.com", vid: true, perVid: 0.08 },
    { p: "plat-kuaishou", c: "cat-video", n: "Kling 2.0", d: "同时发布可图2.0图像模型。2025.4发布。", q: 8.8, pr: 0, po: 0, ctx: 0, u: "https://klingai.kuaishou.com", vid: true, perVid: 0.08 },
    { p: "plat-xiaomi", c: "cat-text", n: "MiMo-V2.5-Pro", d: "万亿参数MoE旗舰推理，全球开源第一，MIT许可。推理成本仅闭源旗舰2.5%。", q: 9.2, pr: 0.00000008, po: 0.00000025, ctx: 131072, u: "https://mimo.mi.com" },
    { p: "plat-xiaomi", c: "cat-text", n: "MiMo-V2-Pro", d: "旗舰文本基座前代，1T+参数，推理/Agent专精。$2/$6 per 1M(≤1M上下文)。", q: 9.0, pr: 0.000002, po: 0.000006, ctx: 1048576, u: "https://mimo.mi.com" },
    { p: "plat-xiaomi", c: "cat-multimodal", n: "MiMo-V2-Omni", d: "全模态基座，文本+图像+音频理解，256K上下文。$0.40/$2 per 1M。", q: 8.8, pr: 0.0000004, po: 0.000002, ctx: 262144, u: "https://mimo.mi.com" },
    { p: "plat-xiaomi", c: "cat-audio", n: "MiMo-V2-TTS", d: "语音合成大模型，多方言(粤语/四川话等)、情绪控制、歌声合成。", q: 8.5, pr: 0, po: 0, ctx: 0, u: "https://mimo.mi.com", aud: true },
    { p: "plat-xiaomi", c: "cat-text", n: "MiMo-V2-Flash", d: "开源高效推理模型，代码和Agent场景优化，混合滑动窗口注意力。", q: 8.6, pr: 0.00000004, po: 0.00000012, ctx: 131072, u: "https://mimo.mi.com" },
    { p: "plat-xiaomi", c: "cat-multimodal", n: "MiMo-V2.5", d: "310B原生全模态开源模型，支持文本/图像/视频/音频理解。", q: 9.0, pr: 0.00000006, po: 0.0000002, ctx: 131072, u: "https://mimo.mi.com" },
    { p: "plat-xiaomi", c: "cat-audio", n: "MiMo-V2.5-TTS", d: "语音合成系列，含通用TTS/语音设计/语音克隆三款，部分开源。", q: 8.6, pr: 0, po: 0, ctx: 0, u: "https://mimo.mi.com", aud: true },
    { p: "plat-xiaomi", c: "cat-audio", n: "MiMo-V2.5-ASR", d: "自动语音识别，中英双语/方言/强噪音场景，已开源。", q: 8.5, pr: 0, po: 0, ctx: 0, u: "https://mimo.mi.com", aud: true },
    { p: "plat-shlab", c: "cat-multimodal", n: "Intern-S1-Pro", d: "万亿参数科学多模态，全球最大开源科学模型，512专家/22B激活。", q: 9.2, pr: 0.0000002, po: 0.0000008, ctx: 131072, u: "https://www.shlab.org.cn" },
    { p: "plat-baai", c: "cat-multimodal", n: "Emu3.5", d: "Nature正刊发表，统一自回归跨模态理解与生成。", q: 8.8, pr: 0.0000002, po: 0.0000008, ctx: 131072, u: "https://www.baai.ac.cn" },
    { p: "plat-cas", c: "cat-multimodal", n: "紫东太初4.0", d: "全栈国产化深度推理多模态，180分钟长视频理解，60+行业。", q: 9.0, pr: 0.0000005, po: 0.0000015, ctx: 262144, u: "https://taichu.ia.ac.cn" },
    // Previously missing platforms — add models
    { p: "plat-baichuan", c: "cat-text", n: "Baichuan 4", d: "百川智能通用对话模型，医疗垂直优化。", q: 8.4, pr: 0.0000005, po: 0.0000015, ctx: 32768, u: "https://baichuan-ai.com" },
    { p: "plat-01ai", c: "cat-text", n: "Yi-Lightning", d: "零一万物快速推理模型，B2B企业服务。", q: 8.3, pr: 0.0000003, po: 0.0000009, ctx: 32768, u: "https://01.ai" },
    { p: "plat-red", c: "cat-multimodal", n: "dots.llm1", d: "小红书自研文本模型，社交内容理解优化。", q: 8.2, pr: 0.0000003, po: 0.0000009, ctx: 32768, u: "https://www.xiaohongshu.com" },
    { p: "plat-netease", c: "cat-multimodal", n: "子曰4.0", d: "网易有道全模态开源模型(2026.5)，27B参数，游戏AI+教育场景。", q: 8.5, pr: 0.0000002, po: 0.0000008, ctx: 32768, u: "https://www.youdao.com" },
    { p: "plat-jd", c: "cat-text", n: "言犀大模型", d: "京东零售/物流/供应链领域AI模型。", q: 8.1, pr: 0.0000005, po: 0.0000015, ctx: 32768, u: "https://www.jdcloud.com" },
    { p: "plat-alephalpha", c: "cat-text", n: "Pharia-1 LLM-7B", d: "德国主权AI，Apache 2.0开源，企业级SLLM。", q: 8.0, pr: 0.0000003, po: 0.000001, ctx: 32768, u: "https://aleph-alpha.com" },
    { p: "plat-kakao", c: "cat-text", n: "Kakao LLM", d: "Kakao集团自研大模型，依托KakaoTalk生态。", q: 8.0, pr: 0.0000005, po: 0.0000015, ctx: 32768, u: "https://kakao.com" },
    { p: "plat-skt", c: "cat-text", n: "A.X K1", d: "SK电讯500B超大规模韩语模型，韩语效率比GPT-4o高33%。", q: 8.5, pr: 0.000001, po: 0.000003, ctx: 131072, u: "https://www.sktelecom.com" },
    { p: "plat-sakana", c: "cat-text", n: "Namazu", d: "东京AI实验室日语LLM系列，进化式AI技术。", q: 8.0, pr: 0.0000002, po: 0.0000008, ctx: 32768, u: "https://sakana.ai" },
    { p: "plat-pfn", c: "cat-text", n: "PLaMo Prime", d: "日本Preferred Networks旗舰日语模型，自研MN-Core芯片优化。", q: 8.3, pr: 0.000001, po: 0.000003, ctx: 32768, u: "https://preferred.jp" },
    // === OTHER ===
    { p: "plat-naver", c: "cat-multimodal", n: "HyperCLOVA X SEED 32B", d: "韩国最强全模态推理，文本/图像/音频/视频，128K上下文。", q: 9.0, pr: 0.0000015, po: 0.0000045, ctx: 131072, u: "https://navercloud.com" },
    { p: "plat-lg", c: "cat-text", n: "EXAONE Deep", d: "LG旗舰推理+Agent，236B参数。", q: 8.9, pr: 0.0000015, po: 0.0000045, ctx: 131072, u: "https://lgresearch.ai" },
    { p: "plat-upstage", c: "cat-text", n: "SOLAR Open 100B", d: "韩国开源旗舰，可扩展架构，文档AI优化。", q: 8.5, pr: 0.0000005, po: 0.0000015, ctx: 131072, u: "https://upstage.ai" },
    { p: "plat-tii", c: "cat-text", n: "Falcon-H1 Arabic 34B", d: "世界最强阿拉伯语AI，Mamba-Transformer混合，256K上下文。", q: 8.8, pr: 0.0000003, po: 0.000001, ctx: 262144, u: "https://www.tii.ae" },
  ];

  const models: { id: string; name: string; pricingInfo: Record<string, unknown>; performanceMetrics: Record<string, unknown>; minPrice: number; performanceScore: number; categoryId: string }[] = [];

  // Chinese platform IDs (pricing stored in CNY)
  const CN_PLATFORMS = new Set([
    "plat-baidu","plat-alibaba","plat-tencent","plat-bytedance","plat-huawei",
    "plat-zhipu","plat-moonshot","plat-deepseek","plat-iflytek","plat-sensetime",
    "plat-minimax","plat-baichuan","plat-01ai","plat-stepfun","plat-kunlun",
    "plat-kuaishou","plat-xiaomi","plat-lenovo","plat-shlab","plat-baai",
    "plat-cas","plat-red","plat-netease","plat-jd",
  ]);

  // Official CNY per-token prices for Chinese models (exact from official docs)
  const CNY_PRICES: Record<string, { input: number; output: number; cache?: number }> = {
    "DeepSeek-V4-Pro": { input: 0.000003, output: 0.000006, cache: 0.000000025 },
    "DeepSeek-V4-Flash": { input: 0.000001, output: 0.000002, cache: 0.000000014 },
    "ERNIE 5.1": { input: 0.000004, output: 0.000018 },
    "Qwen3.7-Max": { input: 0.000012, output: 0.000036 },
    "Hy3 Preview": { input: 0.0000012, output: 0.000004 },
    "豆包 2.0 Pro": { input: 0.0000032, output: 0.000016 },
    "GLM-5.1": { input: 0.000005, output: 0.000015 },
    "GLM-4.7-Flash": { input: 0, output: 0 },
    "Kimi K2.6": { input: 0.0000065, output: 0.000027, cache: 0.0000000011 },
    "Step-3.5 Flash": { input: 0.0000007, output: 0.0000021 },
    "PanGu 5.5 NLP": { input: 0.000006, output: 0.000018 },
    "Spark X2": { input: 0.0000035, output: 0.0000105 },
    "Spark X2 Flash": { input: 0.00000105, output: 0.00000315 },
    "SenseNova 6.7 Flash-Lite": { input: 0, output: 0 },
    "SenseNova U1": { input: 0.0000021, output: 0.0000063 },
    "MiMo-V2.5-Pro": { input: 0.0000006, output: 0.0000018, cache: 0.0000000003 },
    "MiMo-V2-Pro": { input: 0.000014, output: 0.000042 },
    "MiMo-V2-Omni": { input: 0.0000028, output: 0.000014 },
    "MiMo-V2.5": { input: 0.00000042, output: 0.0000014 },
    "MiniMax M2.7": { input: 0.000005, output: 0.00001 },
    "SkyClaw-v1.0": { input: 0.0000021, output: 0.0000063 },
    "Intern-S1-Pro": { input: 0, output: 0 },
    "Emu3.5": { input: 0, output: 0 },
    "紫东太初4.0": { input: 0.0000035, output: 0.0000105 },
    "SkyReels V4": { input: 0, output: 0 },
    "Kling 3.0": { input: 0, output: 0 },
    "Baichuan 4": { input: 0.0000035, output: 0.0000105 },
    "Yi-Lightning": { input: 0.0000021, output: 0.0000063 },
    "dots.llm1": { input: 0.0000021, output: 0.0000063 },
    "子曰4.0": { input: 0.0000014, output: 0.0000056 },
    "言犀大模型": { input: 0.0000035, output: 0.0000105 },
  };

  for (const m of mdefs) {
    const isCNY = CN_PLATFORMS.has(m.p);
    const officialCNY = isCNY ? CNY_PRICES[m.n] : null;
    const cachePricePer1M = CACHE[m.n] ?? undefined;
    const pd: Record<string, unknown> = {};
    pd.currency = isCNY ? "CNY" : "USD";
    if (officialCNY && officialCNY.input > 0) {
      pd.inputPerToken = officialCNY.input; pd.outputPerToken = officialCNY.output;
      if (m.ctx > 0) pd.contextWindow = m.ctx;
    } else if (m.pr > 0) {
      pd.inputPerToken = m.pr; pd.outputPerToken = m.po;
      if (m.ctx > 0) pd.contextWindow = m.ctx;
    }
    if (m.img) pd.perImage = m.perImg;
    if (m.vid) pd.perVideo = m.perVid;
    if (m.aud) pd.audioGen = true;
    // Cache prices: CACHE map stores per-1M-token values; convert to per-token
    // For CNY models, only set cache if explicitly provided from official docs
    if (officialCNY?.cache != null) pd.cacheInputPerToken = officialCNY.cache;
    else if (!isCNY && cachePricePer1M != null) pd.cacheInputPerToken = +(cachePricePer1M / 1_000_000).toFixed(12);

    const perf: Record<string, unknown> = { quality: m.q };
    if (!m.img && !m.vid && !m.aud) { perf.latency = 1.0 + Math.random() * 2; perf.throughput = 200 + Math.floor(Math.random() * 400); }
    else if (m.img) perf.latency = 2 + Math.random() * 3;
    else if (m.vid) perf.latency = 25 + Math.random() * 30;
    else if (m.aud) perf.latency = 2 + Math.random() * 8;

    const mp = m.pr > 0 ? m.pr : (m.img ? (m.perImg ?? 0.001) : (m.vid ? (m.perVid ?? 0.10) : 0.001));

    const created = await prisma.model.create({
      data: {
        platformId: m.p, categoryId: m.c, name: m.n,
        description: m.d, performanceMetrics: perf, pricingInfo: pd,
        minPrice: mp, performanceScore: m.q,
        externalUrl: m.u, status: "ACTIVE" as const,
        releaseDate: REL[m.n] ? new Date(REL[m.n]!) : null,
      },
    });
    models.push({ id: created.id, name: m.n, pricingInfo: pd, performanceMetrics: perf, minPrice: mp, performanceScore: m.q, categoryId: m.c });
  }
  console.log(`Created ${models.length} models`);

  // ===== Subscription Plans =====
  const plans = await Promise.all([
    // US
    prisma.subscriptionPlan.create({ data: { platformId: "plat-openai", name: "ChatGPT Plus", priceMonthly: 20.0, features: { includes: ["GPT-5.4", "DALL-E 4", "数据分析", "文件上传"], messageLimit: "每3小时80条" }, externalUrl: "https://openai.com/chatgpt/pricing/" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-openai", name: "ChatGPT Pro", priceMonthly: 200.0, features: { includes: ["GPT-5.5+o3无限", "DALL-E 4无限", "高级语音", "优先访问"] }, externalUrl: "https://openai.com/chatgpt/pricing/" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-openai", name: "OpenAI API 按量付费", priceMonthly: null, features: { includes: ["所有模型API", "按Token计费"] }, externalUrl: "https://platform.openai.com/docs/guides" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-anthropic", name: "Claude Pro", priceMonthly: 20.0, features: { includes: ["Claude Sonnet 4.6", "Claude Haiku 4.5"] }, externalUrl: "https://anthropic.com/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-anthropic", name: "Claude Max", priceMonthly: 100.0, features: { includes: ["Claude Opus 4.7无限", "优先带宽"] }, externalUrl: "https://anthropic.com/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-google", name: "Google One AI Pro", priceMonthly: 19.99, priceYearly: 199.99, features: { includes: ["Gemini 3.5 Flash", "2TB云端硬盘"] }, externalUrl: "https://one.google.com/about/plans" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-google", name: "Google AI Studio 免费版", priceMonthly: 0, features: { includes: ["Gemini 3.5 Flash免费", "API访问"] }, externalUrl: "https://ai.google.dev/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-xai", name: "SuperGrok", priceMonthly: 30.0, features: { includes: ["Grok 4.3", "Grok Imagine"] }, externalUrl: "https://x.ai" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-midjourney", name: "Midjourney 基础版", priceMonthly: 10.0, priceYearly: 96.0, features: { includes: ["V8.1", "每月3.3小时GPU"] }, externalUrl: "https://www.midjourney.com/plans" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-midjourney", name: "Midjourney 标准版", priceMonthly: 30.0, priceYearly: 288.0, features: { includes: ["V8.1", "15小时GPU", "休闲模式"] }, externalUrl: "https://www.midjourney.com/plans" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-midjourney", name: "Midjourney 专业版", priceMonthly: 60.0, priceYearly: 576.0, features: { includes: ["V8.1", "30小时GPU", "隐身模式"] }, externalUrl: "https://www.midjourney.com/plans" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-runway", name: "Runway Standard", priceMonthly: 12.0, priceYearly: 144.0, features: { includes: ["Gen-4.5", "625 credits/月"] }, externalUrl: "https://runwayml.com/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-elevenlabs", name: "ElevenLabs Creator", priceMonthly: 22.0, features: { includes: ["Eleven v3", "100K字符/月", "语音克隆"] }, externalUrl: "https://elevenlabs.io/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-suno", name: "Suno Pro", priceMonthly: 10.0, priceYearly: 96.0, features: { includes: ["Suno v5", "2500 credits/月", "商业授权"] }, externalUrl: "https://suno.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-poe", name: "Poe Standard", priceMonthly: 19.99, features: { includes: ["100+模型访问", "积分制付费"] }, externalUrl: "https://poe.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-huggingface", name: "Hugging Face Pro", priceMonthly: 9.0, priceYearly: 96.0, features: { includes: ["30万次推理/月", "加速推理"] }, externalUrl: "https://huggingface.co/pricing" } }),
    // China
    prisma.subscriptionPlan.create({ data: { platformId: "plat-baidu", name: "文心一言专业版", priceMonthly: 8.5, features: { includes: ["ERNIE 5.1", "百度搜索增强"] }, externalUrl: "https://yiyan.baidu.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-alibaba", name: "通义千问免费版", priceMonthly: 0, features: { includes: ["Qwen3.7基础", "App/Web端"] }, externalUrl: "https://tongyi.aliyun.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-bytedance", name: "豆包 免费版", priceMonthly: 0, features: { includes: ["豆包2.0", "多模态"] }, externalUrl: "https://www.doubao.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-bytedance", name: "豆包 标准版", priceMonthly: 9.5, features: { includes: ["豆包2.0 Pro无限", "Seedance视频"] }, externalUrl: "https://www.doubao.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-deepseek", name: "DeepSeek API 按量付费", priceMonthly: null, features: { includes: ["V4-Pro", "V4-Flash", "全球最低价"] }, externalUrl: "https://platform.deepseek.com/api-docs/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-moonshot", name: "Kimi专业版", priceMonthly: 8.5, features: { includes: ["Kimi K2.6", "思考+非思考模式"] }, externalUrl: "https://kimi.moonshot.cn" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-zhipu", name: "GLM-4.7-Flash 免费版", priceMonthly: 0, features: { includes: ["GLM-4.7-Flash", "永久免费"] }, externalUrl: "https://zhipu.ai" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-zhipu", name: "智谱API 按量付费", priceMonthly: null, features: { includes: ["GLM-5.1", "Agent SDK"] }, externalUrl: "https://open.bigmodel.cn/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-huawei", name: "华为云盘古企业版", priceMonthly: null, features: { includes: ["全栈国产化", "行业定制"] }, externalUrl: "https://www.huaweicloud.com/product/pangu.html" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-tencent", name: "腾讯元宝免费版", priceMonthly: 0, features: { includes: ["Hy3 Preview", "微信/企微集成"] }, externalUrl: "https://hunyuan.tencent.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-kuaishou", name: "可灵免费版", priceMonthly: 0, features: { includes: ["Kling 3.0", "每日免费额度"] }, externalUrl: "https://klingai.kuaishou.com" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-replicate", name: "Replicate 按量付费", priceMonthly: null, features: { includes: ["500+模型", "按计算秒数付费"] }, externalUrl: "https://replicate.com/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-stability", name: "Stability AI API", priceMonthly: null, features: { includes: ["SD 3.5", "Brand Studio"] }, externalUrl: "https://stability.ai/pricing" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-bfl", name: "FLUX API 按量付费", priceMonthly: null, features: { includes: ["FLUX.2全系", "按图像付费"] }, externalUrl: "https://bfl.ai" } }),
    prisma.subscriptionPlan.create({ data: { platformId: "plat-together", name: "Together API 按量付费", priceMonthly: null, features: { includes: ["200+开源模型", "Batch 5折"] }, externalUrl: "https://together.ai" } }),
  ]);
  console.log(`Created ${plans.length} subscription plans`);

  // Model-Plan Mappings
  const mmap = new Map(models.map((m) => [m.name, m.id]));
  const pmap = new Map(plans.map((p) => [p.name, p.id]));
  const pairs: [string, string][] = [
    ["GPT-5.5", "ChatGPT Pro"], ["GPT-5.5", "OpenAI API 按量付费"],
    ["GPT-5.4", "ChatGPT Plus"], ["GPT-5.4", "ChatGPT Pro"], ["GPT-5.4", "OpenAI API 按量付费"],
    ["o3", "ChatGPT Pro"], ["o3", "OpenAI API 按量付费"],
    ["o4-mini", "ChatGPT Plus"], ["o4-mini", "OpenAI API 按量付费"],
    ["GPT-4.1", "ChatGPT Plus"], ["GPT-4.1", "OpenAI API 按量付费"],
    ["DALL-E 4", "ChatGPT Plus"], ["DALL-E 4", "ChatGPT Pro"], ["DALL-E 4", "OpenAI API 按量付费"],
    ["Claude Opus 4.7", "Claude Max"],
    ["Claude Sonnet 4.6", "Claude Pro"], ["Claude Sonnet 4.6", "Claude Max"],
    ["Claude Haiku 4.5", "Claude Pro"], ["Claude Haiku 4.5", "Claude Max"],
    ["Gemini 3.5 Flash", "Google One AI Pro"], ["Gemini 3.5 Flash", "Google AI Studio 免费版"],
    ["Gemini 3.1 Pro", "Google One AI Pro"],
    ["Grok 4.3", "SuperGrok"],
    ["Midjourney V8.1", "Midjourney 基础版"], ["Midjourney V8.1", "Midjourney 标准版"], ["Midjourney V8.1", "Midjourney 专业版"],
    ["Gen-4.5", "Runway Standard"],
    ["Eleven v3", "ElevenLabs Creator"],
    ["Suno v5", "Suno Pro"],
    ["ERNIE 5.1", "文心一言专业版"],
    ["Qwen3.7-Max", "通义千问免费版"],
    ["豆包 2.0 Pro", "豆包 免费版"], ["豆包 2.0 Pro", "豆包 标准版"],
    ["DeepSeek-V4-Pro", "DeepSeek API 按量付费"], ["DeepSeek-V4-Flash", "DeepSeek API 按量付费"],
    ["Kimi K2.6", "Kimi专业版"],
    ["GLM-5.1", "智谱API 按量付费"], ["GLM-4.7-Flash", "GLM-4.7-Flash 免费版"],
    ["PanGu 5.5 NLP", "华为云盘古企业版"],
    ["Hy3 Preview", "腾讯元宝免费版"],
    ["Kling 3.0", "可灵免费版"],
    ["FLUX.2 [max]", "FLUX API 按量付费"], ["FLUX.2 [klein]", "FLUX API 按量付费"],
    ["Stable Diffusion 3.5", "Stability AI API"],
    ["Replicate API", "Replicate 按量付费"],
    ["Hugging Face Inference API", "Hugging Face Pro"],
    ["MiniMax M2.7", "智谱API 按量付费"], // approximate mapping
    ["Step-3.5 Flash", "智谱API 按量付费"],
    ["MiMo-V2.5-Pro", "智谱API 按量付费"],
  ];
  for (const [mn, pn] of pairs) {
    const mid = mmap.get(mn), pid = pmap.get(pn);
    if (mid && pid) await prisma.modelPlanMapping.create({ data: { modelId: mid, planId: pid } });
  }
  console.log("Created model-plan mappings");

  // Price Snapshots
  const today = new Date();
  for (const model of models) {
    if (model.categoryId === "cat-text" || model.categoryId === "cat-code" || model.categoryId === "cat-multimodal") {
      for (let i = 30; i >= 0; i -= 7) {
        const d = new Date(today); d.setDate(d.getDate() - i);
        await prisma.priceSnapshot.create({ data: { modelId: model.id, date: d, priceData: model.pricingInfo, performanceData: model.performanceMetrics, availability: true, source: `${model.name}-official` } });
      }
    }
  }
  console.log("Created price snapshots");

  // Daily Logs
  const logData = [
    { date: new Date(today.getTime() - 1 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "Claude Opus 4.7", description: "Anthropic发布Claude Opus 4.7旗舰模型，代理编码能力大幅提升。" },
    { date: new Date(today.getTime() - 1 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "Qwen3.7-Max", description: "阿里通义千问发布Qwen3.7-Max(2026.5.22)，全球最大开源家族最新旗舰。" },
    { date: new Date(today.getTime() - 2 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "Gemini 3.5 Flash", description: "Google发布Gemini 3.5 Flash最新旗舰模型。" },
    { date: new Date(today.getTime() - 3 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "Midjourney V8.1", description: "Midjourney发布V8.1，原生2K分辨率，速度提升5倍。" },
    { date: new Date(today.getTime() - 7 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "ERNIE 5.1", description: "百度发布文心ERNIE 5.1旗舰模型(2026.5)，2.4万亿参数全模态。" },
    { date: new Date(today.getTime() - 14 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "DeepSeek-V4-Pro", description: "DeepSeek发布V4系列(2026.4.24)，Flash仅$0.14/百万token全球最低价。" },
    { date: new Date(today.getTime() - 10 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "GPT-5.5", description: "OpenAI发布GPT-5.5旗舰模型(2026.4.23)，105万上下文窗口。" },
    { date: new Date(today.getTime() - 5 * 86400000), type: "NEW_ADDITION" as const, entityType: "MODEL" as const, entityId: "Hy3 Preview", description: "腾讯发布混元Hy3 Preview(2026.4.23)，295B MoE，推理效率提升40%。" },
  ];
  for (const l of logData) await prisma.dailyLog.create({ data: l });
  console.log(`Created ${logData.length} daily logs`);
  console.log("Seeding complete with latest official model data!");
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
