import prisma from "~~/server/utils/db";
import {
  EVENT_TYPE_LIMITS,
  LOCATION_TYPES,
  type CreateEventTypeInput,
  type LocationType
} from "@/types/eventType";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

const assertNumber = (value: unknown, fieldName: string) => {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw createError({ statusCode: 400, message: `${fieldName} must be a number` });
  }
  return value;
};

const normalizeInput = (body: Partial<CreateEventTypeInput>): CreateEventTypeInput => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (
    name.length < EVENT_TYPE_LIMITS.nameMinLength ||
    name.length > EVENT_TYPE_LIMITS.nameMaxLength
  ) {
    throw createError({ statusCode: 400, message: "Invalid event name length" });
  }

  const durationMin = assertNumber(body.durationMin, "durationMin");
  if (durationMin < EVENT_TYPE_LIMITS.durationMin || durationMin > EVENT_TYPE_LIMITS.durationMax) {
    throw createError({ statusCode: 400, message: "Invalid durationMin range" });
  }

  const locationType = body.locationType;
  if (!locationType || !LOCATION_TYPES.includes(locationType)) {
    throw createError({ statusCode: 400, message: "Invalid locationType" });
  }

  const bufferBeforeMin = assertNumber(body.bufferBeforeMin, "bufferBeforeMin");
  if (
    bufferBeforeMin < EVENT_TYPE_LIMITS.bufferMin ||
    bufferBeforeMin > EVENT_TYPE_LIMITS.bufferMax
  ) {
    throw createError({ statusCode: 400, message: "Invalid bufferBeforeMin range" });
  }

  const bufferAfterMin = assertNumber(body.bufferAfterMin, "bufferAfterMin");
  if (
    bufferAfterMin < EVENT_TYPE_LIMITS.bufferMin ||
    bufferAfterMin > EVENT_TYPE_LIMITS.bufferMax
  ) {
    throw createError({ statusCode: 400, message: "Invalid bufferAfterMin range" });
  }

  const bookingWindowDays = assertNumber(body.bookingWindowDays, "bookingWindowDays");
  if (
    bookingWindowDays < EVENT_TYPE_LIMITS.bookingWindowMin ||
    bookingWindowDays > EVENT_TYPE_LIMITS.bookingWindowMax
  ) {
    throw createError({ statusCode: 400, message: "Invalid bookingWindowDays range" });
  }

  return {
    name,
    durationMin,
    locationType: locationType as LocationType,
    bufferBeforeMin,
    bufferAfterMin,
    bookingWindowDays
  };
};

const buildUniqueSlug = async (name: string) => {
  const baseSlug = slugify(name) || "event";
  const used = new Set(
    (
      await prisma.eventType.findMany({
        where: { slug: { startsWith: baseSlug } },
        select: { slug: true }
      })
    ).map((item) => item.slug)
  );

  if (!used.has(baseSlug)) return baseSlug;

  let suffix = 2;
  while (used.has(`${baseSlug}-${suffix}`)) {
    suffix += 1;
  }
  return `${baseSlug}-${suffix}`;
};

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  if (!user) {
    throw createError({ statusCode: 401, message: "Unauthorized" });
  }

  const body = await readBody<Partial<CreateEventTypeInput>>(event);
  const input = normalizeInput(body);
  const slug = await buildUniqueSlug(input.name);

  const created = await prisma.eventType.create({
    data: {
      hostId: user.id,
      name: input.name,
      slug,
      durationMin: input.durationMin,
      locationType: input.locationType,
      bufferBeforeMin: input.bufferBeforeMin,
      bufferAfterMin: input.bufferAfterMin,
      bookingWindowDays: input.bookingWindowDays
    },
    select: {
      id: true,
      name: true,
      slug: true
    }
  });

  return created;
});
