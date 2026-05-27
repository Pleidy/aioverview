import json, sys
from collections import Counter

with open(sys.argv[1], encoding="utf-8") as f:
    data = json.load(f)

models = data.get("data", [])
print(f"Total models: {len(models)}")

providers = Counter()
for m in models:
    slug = m["id"].split("/")[0]
    providers[slug] += 1

print(f"Unique providers: {len(providers)}")
print("\nTop 30 providers:")
for p, n in providers.most_common(30):
    print(f"  {p:40s} {n} models")

# Key platforms
targets = ["anthropic", "openai", "google", "deepseek", "qwen", "mistral", "meta-llama", "x-ai"]
for t in targets:
    print(f"\n=== {t} ===")
    for m in models:
        if m["id"].startswith(f"{t}/"):
            p = m["pricing"]
            print(f"  {m['name']:45s} in=${p['prompt']} out=${p['completion']} ctx={m['context_length']}")
