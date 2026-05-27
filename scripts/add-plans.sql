-- Anthropic missing plans
INSERT IGNORE INTO SubscriptionPlan (id, platformId, name, priceMonthly, priceYearly, features, externalUrl, createdAt, updatedAt)
VALUES
('plan-anthropic-free', 'plat-anthropic', 'Claude Free', 0, NULL, '{"includes":["基础模型","网页/iOS/Android","代码生成","MCP连接器"]}', 'https://claude.com/pricing', NOW(), NOW()),
('plan-anthropic-max20x', 'plat-anthropic', 'Claude Max 20x', 200.0, NULL, '{"includes":["Pro的20倍用量","全部模型无限","最高优先级"]}', 'https://claude.com/pricing', NOW(), NOW()),
('plan-anthropic-team-std', 'plat-anthropic', 'Claude Team Standard', 25.0, NULL, '{"includes":["比Pro更多用量","中央账单","SSO","Slack/MS365集成"]}', 'https://claude.com/pricing', NOW(), NOW()),
('plan-anthropic-enterprise', 'plat-anthropic', 'Claude Enterprise', NULL, NULL, '{"includes":["全部功能","SCIM","审计日志","HIPAA","IP白名单"]}', 'https://claude.com/pricing', NOW(), NOW()),

-- OpenAI missing plans
('plan-openai-go', 'plat-openai', 'ChatGPT Go', 8.0, NULL, '{"includes":["GPT-5.3 Instant","无限制访问","含广告"]}', 'https://openai.com/chatgpt/pricing/', NOW(), NOW()),
('plan-openai-pro100', 'plat-openai', 'ChatGPT Pro $100', 100.0, NULL, '{"includes":["Plus的5倍用量","GPT-5.5 Pro","Codex Agent"]}', 'https://openai.com/chatgpt/pricing/', NOW(), NOW()),

-- xAI missing plans
('plan-xai-lite', 'plat-xai', 'SuperGrok Lite', 10.0, NULL, '{"includes":["Grok 4","图像生成","480p视频","基础DeepSearch"]}', 'https://x.ai/pricing', NOW(), NOW()),
('plan-xai-heavy', 'plat-xai', 'SuperGrok Heavy', 300.0, NULL, '{"includes":["Grok 4 Heavy","2M+上下文","16并行Agent","最大计算优先级"]}', 'https://x.ai/pricing', NOW(), NOW()),
('plan-xai-premplus', 'plat-xai', 'X Premium+', 40.0, 350.0, '{"includes":["SuperGrok全部功能","X创作者福利"]}', 'https://x.ai/pricing', NOW(), NOW()),

-- MiMo token plans (previously 0 plans)
('plan-mimo-lite', 'plat-xiaomi', 'MiMo Lite', 5.5, NULL, '{"includes":["41亿Credits/月","MiMo-V2.5基础模型"]}', 'https://mimo.mi.com', NOW(), NOW()),
('plan-mimo-std', 'plat-xiaomi', 'MiMo Standard', 14.0, NULL, '{"includes":["110亿Credits/月","MiMo-V2.5全系"]}', 'https://mimo.mi.com', NOW(), NOW()),
('plan-mimo-pro', 'plat-xiaomi', 'MiMo Pro', 46.0, NULL, '{"includes":["380亿Credits/月","MiMo-V2.5-Pro优先"]}', 'https://mimo.mi.com', NOW(), NOW()),
('plan-mimo-max', 'plat-xiaomi', 'MiMo Max', 92.0, NULL, '{"includes":["820亿Credits/月","全部模型无限制"]}', 'https://mimo.mi.com', NOW(), NOW()),

-- Google One AI Ultra (higher tier)
('plan-google-ultra', 'plat-google', 'Google One AI Ultra', 200.0, NULL, '{"includes":["Gemini 3.5 Flash无限","Gemini 3.1 Pro","2TB云端硬盘","优先支持"]}', 'https://one.google.com/about/plans', NOW(), NOW()),

-- Cohere plans
('plan-cohere-free', 'plat-cohere', 'Cohere Free', 0, NULL, '{"includes":["限速API访问","Command A基础"]}', 'https://cohere.com/pricing', NOW(), NOW()),
('plan-cohere-prod', 'plat-cohere', 'Cohere Production', NULL, NULL, '{"includes":["Command A全速","Embed 4","Rerank 4","企业SLA"]}', 'https://cohere.com/pricing', NOW(), NOW()),

-- Midjourney Mega
('plan-midjourney-mega', 'plat-midjourney', 'Midjourney Mega', 120.0, 1152.0, '{"includes":["60小时GPU","无限制放松模式","隐身模式","视频生成"]}', 'https://www.midjourney.com/plans', NOW(), NOW());

-- Update Anthropic plan names
UPDATE SubscriptionPlan SET name = 'Claude Max 5x' WHERE platformId = 'plat-anthropic' AND name = 'Claude Max' AND priceMonthly = 100.0;
