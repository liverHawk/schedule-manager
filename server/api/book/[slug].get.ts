import { EventStatus } from "@/generated/prisma/enums";
import prisma from "~~/server/utils/db";

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, "slug");
  if (!slug) {
    throw createError({ statusCode: 400, message: "Missing slug" });
  }

  const eventType = await prisma.eventType.findFirst({
    where: { slug, status: EventStatus.ACTIVE },
    select: {
      id: true,
      name: true,
      slug: true,
      durationMin: true,
      bookingWindowDays: true,
      host: {
        select: {
          name: true
        }
      }
    }
  });

  if (!eventType) {
    throw createError({ statusCode: 404, message: "Scheduling link not found" });
  }

  return {
    id: eventType.id,
    name: eventType.name,
    slug: eventType.slug,
    durationMin: eventType.durationMin,
    bookingWindowDays: eventType.bookingWindowDays,
    hostName: eventType.host.name ?? "Host"
  };
});
