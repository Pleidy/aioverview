-- Add Chinese translations to all plans. Original English stored in original_* fields,
-- Chinese in includes/limits/highlights (default display)

-- ===== Anthropic =====
UPDATE SubscriptionPlan SET features = '{"includes":["基础模型","网页/iOS/Android","代码生成","MCP连接器"],"limits":{"消息":"基础额度"},"highlights":["免费入门","无额外费用"],"original":{"includes":["Basic models","Web/iOS/Android","Code generation","MCP connectors"],"limits":{"Messages":"Basic quota"},"highlights":["Free entry","No cost"]}}' WHERE platformId='plat-anthropic' AND name='Claude Free';

UPDATE SubscriptionPlan SET features = '{"includes":["Claude Sonnet 4.6","Claude Haiku 4.5","Claude Code","Claude Cowork","项目无限","Microsoft 365集成"],"limits":{"消息":"Pro额度","项目":"无限"},"highlights":["研究访问权限","文件创建","记忆功能"]}' WHERE platformId='plat-anthropic' AND name='Claude Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["Claude Opus 4.7(无限)","Claude Sonnet 4.6","Claude Haiku 4.5","Claude Code","Claude Cowork"],"limits":{"使用量":"Pro的5倍"},"highlights":["早期访问新功能","高峰时段优先","5倍使用量"]}' WHERE platformId='plat-anthropic' AND (name='Claude Max 5x' OR name='Claude Max');

UPDATE SubscriptionPlan SET features = '{"includes":["全部Claude模型(无限)","Claude Opus 4.7(最高优先)","Claude Sonnet 4.6","Claude Haiku 4.5"],"limits":{"使用量":"Pro的20倍"},"highlights":["最高优先级","20倍使用量","顶级性能"]}' WHERE platformId='plat-anthropic' AND name='Claude Max 20x';

UPDATE SubscriptionPlan SET features = '{"includes":["比Pro更多用量","企业搜索","中央账单","SSO单点登录","Microsoft 365集成","Slack集成"],"limits":{"成员":"不限"},"highlights":["团队协作","管理员控制","数据导出"]}' WHERE platformId='plat-anthropic' AND name='Claude Team Standard';

UPDATE SubscriptionPlan SET features = '{"includes":["全部功能","SCIM自动配置","审计日志","HIPAA合规","IP白名单","定制SLA"],"limits":{"成员":"不限"},"highlights":["企业级安全","专属支持","合规API"]}' WHERE platformId='plat-anthropic' AND name='Claude Enterprise';

-- ===== OpenAI =====
UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.3 Instant","基础聊天","代码生成","网络搜索"],"limits":{"消息":"每5小时10条","上下文":"8K"},"highlights":["完全免费"]}' WHERE platformId='plat-openai' AND name='ChatGPT Free';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.3 Instant(无限)","基础聊天","代码生成","网络搜索"],"limits":{"消息":"无限"},"highlights":["免费版10倍用量","含广告"]}' WHERE platformId='plat-openai' AND name='ChatGPT Go';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5","DALL-E 4","Sora(720p/5秒)","Codex Agent","Agent模式","数据分析","文件上传"],"limits":{"深度研究":"10次/月","上下文":"约320页"},"highlights":["无广告","Agent模式","Plus专属功能"]}' WHERE platformId='plat-openai' AND name='ChatGPT Plus';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5","GPT-5.5 Pro","DALL-E 4(无限)","Sora(无限)","Codex Agent(促销期10倍)"],"limits":{"使用量":"Plus的5倍","上下文":"约320页"},"highlights":["促销中：Codex 10倍","5倍使用量"]}' WHERE platformId='plat-openai' AND name='ChatGPT Pro $100';

UPDATE SubscriptionPlan SET features = '{"includes":["GPT-5.5(无限)","GPT-5.5 Pro(独有)","DALL-E 4(无限)","Sora(无限)","高级语音","Codex Agent"],"limits":{"深度研究":"250次/月","上下文":"约680页(100万token)"},"highlights":["独有GPT-5.5 Pro","20倍使用量","超长上下文","顶级"]}' WHERE platformId='plat-openai' AND name='ChatGPT Pro' AND priceMonthly = 200.0;

UPDATE SubscriptionPlan SET features = '{"includes":["全部API模型","GPT-5.5/GPT-5.4/o3/o4-mini","DALL-E 4","Whisper","TTS"],"limits":{"频率限制":"按API等级(免费3RPM~Tier5 10000RPM)"},"highlights":["按量付费","批量5折","优先级API"]}' WHERE platformId='plat-openai' AND name='OpenAI API 按量付费';

-- ===== xAI =====
UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4","图像生成","480p视频","DeepSearch(基础)"],"limits":{"上下文":"128K","代理":"1个"},"highlights":["入门级","轻量使用"]}' WHERE platformId='plat-xai' AND name='SuperGrok Lite';

UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4","Grok 4.1","Grok Imagine(无限)","1080p视频","DeepSearch(完整)"],"limits":{"上下文":"128K-2M","代理":"4个并发"},"highlights":["最受欢迎","无限图像"]}' WHERE platformId='plat-xai' AND name='SuperGrok';

UPDATE SubscriptionPlan SET features = '{"includes":["全部SuperGrok功能","X平台创作者工具","X Premium福利"],"limits":{},"highlights":["创作者首选","X平台福利"]}' WHERE platformId='plat-xai' AND name='X Premium+';

UPDATE SubscriptionPlan SET features = '{"includes":["Grok 4 Heavy","全部模型(无限)","Grok Imagine(无限)","1080p视频","DeepSearch(完整)"],"limits":{"上下文":"428K-2M+","代理":"16个并发"},"highlights":["顶级性能","最大计算","16并行Agent"]}' WHERE platformId='plat-xai' AND name='SuperGrok Heavy';

-- ===== 小米 MiMo =====
UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5基础模型","文本生成","图像理解","语音合成"],"limits":{"积分":"41亿/月","Token":"约1400万"},"highlights":["入门级","个人开发者"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Lite';

UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5全系","MiMo-V2.5-Pro(有限访问)"],"limits":{"积分":"110亿/月","Token":"约3700万"},"highlights":["性价比之选","全系模型"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Standard';

UPDATE SubscriptionPlan SET features = '{"includes":["MiMo-V2.5-Pro(优先)","MiMo-V2.5全系","全部TTS模型"],"limits":{"积分":"380亿/月","Token":"约1.27亿"},"highlights":["专业级","优先访问","TTS支持"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["全部模型无限制","MiMo-V2.5-Pro(最高优先)","全部TTS/ASR模型"],"limits":{"积分":"820亿/月","Token":"约2.73亿"},"highlights":["企业级","无限制","最高优先级"]}' WHERE platformId='plat-xiaomi' AND name='MiMo Max';

-- ===== Google =====
UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash(免费)","API访问","Google AI Studio"],"limits":{"请求":"60次/分钟"},"highlights":["免费学习","实验使用"]}' WHERE platformId='plat-google' AND name='Google AI Studio 免费版';

UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash(无限)","Gemini 3.1 Pro","2TB云端硬盘","Google相册"],"limits":{"消息":"无限"},"highlights":["2TB存储","无限消息","最受欢迎"]}' WHERE platformId='plat-google' AND name='Google One AI Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["Gemini 3.5 Flash(无限)","Gemini 3.1 Pro(无限)","实验模型","4TB云端硬盘"],"limits":{"消息":"无限","上下文":"2M"},"highlights":["顶级套餐","4TB存储","实验模型优先"]}' WHERE platformId='plat-google' AND name='Google One AI Ultra';

-- ===== Midjourney =====
UPDATE SubscriptionPlan SET features = '{"includes":["V8.1基础","基础创作功能"],"limits":{"GPU":"3.3小时/月"},"highlights":["入门创作","经济实惠"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 基础版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","放松模式(无限)","基础创作"],"limits":{"GPU":"15小时/月"},"highlights":["无限放松模式","最受欢迎"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 标准版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1","放松模式(无限)","隐身模式","视频生成"],"limits":{"GPU":"30小时/月"},"highlights":["隐身创作","视频生成","专业级"]}' WHERE platformId='plat-midjourney' AND name='Midjourney 专业版';

UPDATE SubscriptionPlan SET features = '{"includes":["V8.1(最高分辨率)","放松模式(无限)","隐身模式","视频生成(优先)"],"limits":{"GPU":"60小时/月"},"highlights":["顶级创作","最高分辨率","所有功能"]}' WHERE platformId='plat-midjourney' AND name='Midjourney Mega';

-- ===== Mistral =====
UPDATE SubscriptionPlan SET features = '{"includes":["Mistral Large 3","Mistral Small 4","聊天","搜索","创作"],"limits":{"记忆":"500条","连接器":"40+"},"highlights":["免费入门","欧洲GDPR合规"]}' WHERE platformId='plat-mistral' AND name='Le Chat Free';

UPDATE SubscriptionPlan SET features = '{"includes":["Mistral Large 3(无限)","网络搜索","扩展思考","深度研究"],"limits":{"文档":"15GB","项目":"1000个"},"highlights":["专业级","深度研究"]}' WHERE platformId='plat-mistral' AND name='Le Chat Pro';

UPDATE SubscriptionPlan SET features = '{"includes":["全部模型","域名验证","数据导出","管理API"],"limits":{"存储":"30GB/用户"},"highlights":["团队协作","数据管理"]}' WHERE platformId='plat-mistral' AND name='Le Chat Team';

-- ===== DeepSeek =====
UPDATE SubscriptionPlan SET features = '{"includes":["DeepSeek-V4-Pro","DeepSeek-V4-Flash","DeepSeek Coder"],"limits":{"并发":"V4-Flash 2500 / V4-Pro 500"},"highlights":["全球最低价","75%折扣至5月31日"]}' WHERE platformId='plat-deepseek' AND name='DeepSeek API 按量付费';

-- ===== Runway =====
UPDATE SubscriptionPlan SET features = '{"includes":["Gen-4 Turbo","Gen-4图像","第三方模型"],"limits":{"积分":"125(一次性)","存储":"5GB","项目":3},"highlights":["免费试用","入门体验"]}' WHERE platformId='plat-runway' AND name='Runway Free';

UPDATE SubscriptionPlan SET features = '{"includes":["Gen-4.5","Gen-4","所有第三方模型","无水印"],"limits":{"积分":"625/月","存储":"100GB","用户":5},"highlights":["无水印","标准创作"]}' WHERE platformId='plat-runway' AND name='Runway Standard';

-- ===== ElevenLabs =====
UPDATE SubscriptionPlan SET features = '{"includes":["Eleven v3 TTS","语音克隆(即时)","STT","音效"],"limits":{"积分":"10K/月","TTS":"约10分钟","项目":3},"highlights":["免费试用","基础功能"]}' WHERE platformId='plat-elevenlabs' AND name='ElevenLabs Free';

UPDATE SubscriptionPlan SET features = '{"includes":["Eleven v3 TTS","语音克隆(即时)","STT","音效","商业许可"],"limits":{"积分":"30K/月","TTS":"约30分钟","项目":20},"highlights":["商业许可","更多项目"]}' WHERE platformId='plat-elevenlabs' AND name='ElevenLabs Starter';

UPDATE SubscriptionPlan SET features = '{"includes":["Eleven v3 TTS","专业语音克隆","STT","音效","商业许可"],"limits":{"积分":"121K/月","TTS":"约121分钟"},"highlights":["专业克隆","创作者首选"]}' WHERE platformId='plat-elevenlabs' AND name='ElevenLabs Creator';
