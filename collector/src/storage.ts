import { PrismaClient } from "@prisma/client";
import { ScrapedData } from "./scrapers/base";

const prisma = new PrismaClient();

class Storage {
  /**
   * Save scraped data to the database.
   * Returns list of affected model IDs for cache invalidation.
   */
  async save(platformId: string, data: ScrapedData): Promise<string[]> {
    const affectedModelIds: string[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Upsert subscription plans
    const planMap = new Map<string, string>(); // planName -> planId
    for (const plan of data.plans) {
      const existing = await prisma.subscriptionPlan.upsert({
        where: {
          platformId_name: { platformId, name: plan.name },
        },
        update: {
          priceMonthly: plan.priceMonthly,
          priceYearly: plan.priceYearly,
          features: plan.features,
        },
        create: {
          platformId,
          name: plan.name,
          priceMonthly: plan.priceMonthly,
          priceYearly: plan.priceYearly,
          features: plan.features,
          externalUrl: plan.externalUrl,
        },
      });
      planMap.set(plan.name, existing.id);
    }

    // 2. Upsert models
    for (const model of data.models) {
      const categorySlug = model.category || "text";

      // Find category by slug
      const category = await prisma.category.findUnique({
        where: { slug: categorySlug },
      });

      if (!category) {
        console.warn(`[storage] Category not found for slug: ${categorySlug}, skipping model ${model.name}`);
        continue;
      }

      // Find or create model by platform + name
      const existingModel = await prisma.model.findFirst({
        where: {
          platformId,
          name: model.name,
        },
      });

      let modelId: string;
      if (existingModel) {
        await prisma.model.update({
          where: { id: existingModel.id },
          data: {
            description: model.description,
            pricingInfo: model.pricingInfo,
            performanceMetrics: model.performanceMetrics,
            externalUrl: model.externalUrl,
          },
        });
        modelId = existingModel.id;
      } else {
        const created = await prisma.model.create({
          data: {
            platformId,
            categoryId: category.id,
            name: model.name,
            description: model.description,
            pricingInfo: model.pricingInfo,
            performanceMetrics: model.performanceMetrics,
            externalUrl: model.externalUrl,
          },
        });
        modelId = created.id;
      }

      affectedModelIds.push(modelId);

      // 3. Create PriceSnapshot
      await prisma.priceSnapshot.create({
        data: {
          modelId,
          date: today,
          priceData: model.pricingInfo,
          performanceData: model.performanceMetrics ?? undefined,
          availability: true,
          source: `${this.getPlatformKeyFromId(platformId)}-official`,
        },
      });

      // 4. Create DailyLog for new additions
      if (!existingModel) {
        await prisma.dailyLog.create({
          data: {
            date: today,
            type: "NEW_ADDITION",
            entityType: "MODEL",
            entityId: modelId,
            description: `New model added: ${model.name}`,
          },
        });
      }

      // 5. Map models to plans
      const mappings = data.modelPlanMappings.filter((m) => m.modelName === model.name);
      for (const mapping of mappings) {
        const planId = planMap.get(mapping.planName);
        if (planId) {
          await prisma.modelPlanMapping.upsert({
            where: {
              modelId_planId: { modelId, planId },
            },
            update: {},
            create: { modelId, planId },
          });
        }
      }
    }

    return affectedModelIds;
  }

  private getPlatformKeyFromId(platformId: string): string {
    return platformId.replace("plat-", "");
  }

  async disconnect(): Promise<void> {
    await prisma.$disconnect();
  }
}

export const storage = new Storage();
