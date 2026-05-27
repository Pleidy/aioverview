-- Enhance plan features with detailed structured data
-- Key: includes (model access), limits (usage caps), highlights (key differentiators)

-- ===== Anthropic =====
UPDATE SubscriptionPlan SET features = '{"includes":["基础模型","网页/iOS/Android","代码生成","MCP连接器"],"limits":{"messages":"基础额度"},"highlights":["免费入门"]}' WHERE platformId='plat-anthropic' AND name='Claude Free';

UPDATE SubscriptionPlan SET features = '{"includes":["Claude Sonnet 4.6","Claude Haiku 4.5","Claude Code","Claude Cowork"],"limits":{"messages":"Pro额度","projects":"无限"},"highlights":["无限制项目","Microsoft 365集成","研究访问"]}' WHERE platformId='plat-anthropic' AND name='Claude Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["Claude Opus 4.7","Claude Sonnet 4.6","Claude Haiku 4.5"],"limits":{"usage":"Pro的5倍"},"highlights":["早期访问新功能","高峰优先","5倍使用量"]}' WHERE platformId='plat-anthropic' AND (name='Claude Max 5x' OR name='Claude Max');

UPDATE SubscriptionPlan SET features = '{"includes":["全部Claude模型(无限)","Claude Opus 4.7","Claude Code"],"limits":{"usage":"Pro的20倍"},"highlights":["最高优先级","20倍使用量","全部模型无限"]}' WHERE platformId='plat-anthropic' AND name='Claude Max 20x';

UPDATE SubscriptionPlan SET features = '{"includes":["比Pro更多用量","企业搜索","中央账单管理"],"limits":{"users":"不限"},"highlights":["SSO","MS365/Slack连接器","团队协作"]}' WHERE platformId='plat-anthropic' AND name='Claude Team Standard';

UPDATE SubscriptionPlan SET features = '{"includes":["全部模型","SCIM","审计日志","HIPAA合规","IP白名单"],"limits":{"users":"不限"},"highlights":["企业级安全","定制SLA","专属支持"]}' WHERE platformId='plat-anthropic' AND name='Claude Enterprise';

-- ===== OpenAI =====
UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.3 Instant","基础功能"],"limits":{"messages":"每5小时10条"},"highlights":["免费","含广告"]}' WHERE platformId='plat-openai' AND name='ChatGPT Free';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.3 Instant(无限)"],"limits":{"messages":"无限"},"highlights":["Go免费版10倍用量","含广告"]}' WHERE platformId='plat-openai' AND name='ChatGPT Go';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5","DALL-E 4","Sora(720p/5s)","Codex Agent","Agent模式"],"limits":{"深度研究":"10次/月","上下文":"~320页"},"highlights":["无广告","Plus专属功能"]}' WHERE platformId='plat-openai' AND name='ChatGPT Plus';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5","GPT-5.5 Pro","DALL-E 4","Sora","Codex Agent"],"limits":{"usage":"Plus的5倍(促销期Codex 10倍)","上下文":"~320页"},"highlights":["启动促销","5倍使用量"]}' WHERE platformId='plat-openai' AND name='ChatGPT Pro $100';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5(无限)","GPT-5.5 Pro(独有)","DALL-E 4(无限)","Sora(无限)","高级语音"],"limits":{"深度研究":"250次/月","上下文":"~680页(100万token)"},"highlights":["20倍使用量","独有GPT-5.5 Pro","超长上下文"]}' WHERE platformId='plat-openai' AND name='ChatGPT Pro' AND priceMonthly = 200.0;

UPDATE SubscriptionPlan SET features = '{"includes":["全部API模型","按Token计费","GPT-5.5/GPT-5.4/o3/o4-mini/DALL-E"],"limits":{"rateLimit":"按等级"},"highlights":["按量付费","批量5折","优先级API"]}' WHERE platformId='plat-openai' AND name='OpenAI API 按量付费';

-- ===== xAI =====
UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4","图像生成","480p视频","基础DeepSearch"],"limits":{"agents":1},"highlights":["入门级付费","1个AI代理"]}' WHERE platformId='plat-xai' AND name='SuperGrok Lite';

UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4","Grok 4.1","Grok Imagine(无限)","1080p视频","DeepSearch"],"limits":{"context":"128K-2M","agents":4},"highlights":["完整访问","无限图像","4个并发代理"]}' WHERE platformId='plat-xai' AND name='SuperGrok';

UPDATE SubscriptionPlan SET features = '{"includes":["SuperGrok全部功能","X平台创作者工具"],"limits":{},"highlights":["X创作者福利","SuperGrok全量"]}' WHERE platformId='plat-xai' AND name='X Premium+';

UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4 Heavy","Grok 4.3(无限)","Grok Imagine(无限)","1080p视频"],"limits":{"context":"428K-2M+","agents":16},"highlights":["最大计算优先级","16并行Agent","顶级性能"]}' WHERE platformId='plat-xai' AND name='SuperGrok Heavy';

-- ===== MiMo =====
UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5基础模型","文本/图像/语音"],"limits":{"credits":"41亿/月","tokens":"约1400万"},"highlights":["入门级","个人开发者"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Lite';

UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5全系","MiMo-V2.5-Pro(有限)"],"limits":{"credits":"110亿/月","tokens":"约3700万"},"highlights":["性价比之选","全系模型"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Standard';

UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5-Pro(优先)","MiMo-V2.5全系","TTS系列"],"limits":{"credits":"380亿/月","tokens":"约1.27亿"},"highlights":["Pro优先访问","TTS支持"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["全部模型无限制","MiMo-V2.5-Pro(最高优先)","全部TTS/ASR"],"limits":{"credits":"820亿/月","tokens":"约2.73亿"},"highlights":["无限制访问","最高优先级","全部模型"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Max';

-- ===== Midjourney =====
UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","基础功能"],"limits":{"gpu":"3.3小时/月"},"highlights":["入门创作"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 基础版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","放松模式(无限)","基础功能"],"limits":{"gpu":"15小时/月"},"highlights":["无限放松模式","创作自由"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 标准版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","放松模式(无限)","隐身模式","视频生成"],"limits":{"gpu":"30小时/月"},"highlights":["隐身创作","视频生成"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 专业版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","放松模式(无限)","隐身模式","视频生成(优先)","最高分辨率"],"limits":{"gpu":"60小时/月"},"highlights":["顶级创作","60小时GPU","所有高级功能"]}' WHERE platformId='plat-midjourney' AND name='Midjourney Mega';

-- ===== Google =====
UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash免费","API访问","Google AI Studio"],"limits":{"rpm":"60次/分钟"},"highlights":["免费使用","学习实验"]}' WHERE platformId='plat-google' AND name='Google AI Studio 免费版';

UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash(无限)","Gemini 3.1 Pro","2TB云端硬盘","Google相册"],"limits":{"messages":"无限"},"highlights":["2TB存储","无限消息"]}' WHERE platformId='plat-google' AND name='Google One AI Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash(无限)","Gemini 3.1 Pro(无限)","Gemini Ultra实验","4TB云端硬盘","优先支持"],"limits":{"messages":"无限","context":"2M"},"highlights":["顶级套餐","4TB存储","实验模型"]}' WHERE platformId='plat-google' AND name='Google One AI Ultra';

-- ===== Runway =====
UPDATE SubscriptionPlan SET features = '{"includes":["Gen-4 Turbo","Gen-4图像","第三方模型"],"limits":{"credits":"125(一次性)","storage":"5GB","projects":3},"highlights":["免费试用"]}' WHERE platformId='plat-runway' AND name='Runway Standard';
