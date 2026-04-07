import { EventStatus } from "@/generated/prisma/enums";
import prisma from "~~/server/utils/db";

interface CreateBookingBody {
  eventTypeId?: string;
  startAt?: string;
  guestTimezone?: string;
}

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  if (!user) {
    throw createError({ statusCode: 401, message: "Unauthorized" });
  }

  const body = await readBody<CreateBookingBody>(event);
  if (!body.eventTypeId || !body.startAt || !body.guestTimezone) {
    throw createError({ statusCode: 400, message: "Missing required fields" });
  }

  const startAt = new Date(body.startAt);
  if (Number.isNaN(startAt.getTime())) {
    throw createError({ statusCode: 400, message: "Invalid startAt" });
  }

  const eventType = await prisma.eventType.findFirst({
    where: {
      id: body.eventTypeId,
      status: EventStatus.ACTIVE
    },
    select: {
      id: true,
      hostId: true,
      durationMin: true
    }
  });

  if (!eventType) {
    throw createError({ statusCode: 404, message: "Event type not found" });
  }

  const endAt = new Date(startAt.getTime() + eventType.durationMin * 60 * 1000);
  const created = await prisma.booking.create({
    data: {
      eventTypeId: eventType.id,
      hostId: eventType.hostId,
      guestName: user.name ?? user.email,
      guestEmail: user.email,
      guestTimezone: body.guestTimezone,
      startAt,
      endAt
    },
    select: {
      id: true,
      eventTypeId: true,
      guestName: true,
      guestEmail: true,
      startAt: true,
      endAt: true
    }
  });

  return created;
});
