import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import { BookingStatus, EventStatus, OAuthProvider } from "../app/generated/prisma/enums";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

const toSlugPart = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      timezone: true,
    },
  });

  if (users.length === 0) {
    console.log("No users found. Create users first, then run seed again.");
    return;
  }

  for (const user of users) {
    await prisma.calendarConnection.upsert({
      where: {
        userId_provider: {
          userId: user.id,
          provider: OAuthProvider.GOOGLE,
        },
      },
      update: {
        connected: true,
      },
      create: {
        userId: user.id,
        provider: OAuthProvider.GOOGLE,
        connected: true,
        externalAccountId: `seed-google-${user.id.slice(-8)}`,
      },
    });

    const baseSlug = `${toSlugPart(user.email.split("@")[0] ?? "host")}-${user.id.slice(-6)}`;
    const introSlug = `${baseSlug}-intro-30m`;
    const deepDiveSlug = `${baseSlug}-deep-dive-60m`;

    const thirtyMin = await prisma.eventType.upsert({
      where: { slug: introSlug },
      update: {
        hostId: user.id,
        name: "Intro Call (30min)",
        durationMin: 30,
        bufferBeforeMin: 10,
        bufferAfterMin: 10,
        bookingWindowDays: 14,
        status: EventStatus.ACTIVE,
        locationType: "GOOGLE_MEET",
      },
      create: {
        hostId: user.id,
        name: "Intro Call (30min)",
        slug: introSlug,
        durationMin: 30,
        bufferBeforeMin: 10,
        bufferAfterMin: 10,
        bookingWindowDays: 14,
        status: EventStatus.ACTIVE,
        locationType: "GOOGLE_MEET",
      },
    });

    const sixtyMin = await prisma.eventType.upsert({
      where: { slug: deepDiveSlug },
      update: {
        hostId: user.id,
        name: "Deep Dive (60min)",
        durationMin: 60,
        bufferBeforeMin: 15,
        bufferAfterMin: 15,
        bookingWindowDays: 21,
        status: EventStatus.ACTIVE,
        locationType: "GOOGLE_MEET",
      },
      create: {
        hostId: user.id,
        name: "Deep Dive (60min)",
        slug: deepDiveSlug,
        durationMin: 60,
        bufferBeforeMin: 15,
        bufferAfterMin: 15,
        bookingWindowDays: 21,
        status: EventStatus.ACTIVE,
        locationType: "GOOGLE_MEET",
      },
    });

    const eventTypeIds = [thirtyMin.id, sixtyMin.id];

    await prisma.availabilityRule.deleteMany({
      where: { eventTypeId: { in: eventTypeIds } },
    });
    await prisma.availabilityDateOverride.deleteMany({
      where: { eventTypeId: { in: eventTypeIds } },
    });
    await prisma.booking.deleteMany({
      where: { eventTypeId: { in: eventTypeIds } },
    });

    await prisma.availabilityRule.createMany({
      data: [
        { eventTypeId: thirtyMin.id, dayOfWeek: 1, startMin: 540, endMin: 720 },
        { eventTypeId: thirtyMin.id, dayOfWeek: 2, startMin: 540, endMin: 720 },
        { eventTypeId: thirtyMin.id, dayOfWeek: 4, startMin: 780, endMin: 1020 },
        { eventTypeId: sixtyMin.id, dayOfWeek: 1, startMin: 780, endMin: 1080 },
        { eventTypeId: sixtyMin.id, dayOfWeek: 3, startMin: 780, endMin: 1080 },
        { eventTypeId: sixtyMin.id, dayOfWeek: 5, startMin: 600, endMin: 840 },
      ],
    });

    await prisma.availabilityDateOverride.createMany({
      data: [
        {
          eventTypeId: thirtyMin.id,
          date: new Date("2026-04-29T00:00:00.000Z"),
          isClosed: true,
        },
        {
          eventTypeId: sixtyMin.id,
          date: new Date("2026-04-30T00:00:00.000Z"),
          isClosed: false,
          startMin: 840,
          endMin: 1080,
        },
      ],
    });

    await prisma.booking.createMany({
      data: [
        {
          eventTypeId: thirtyMin.id,
          hostId: user.id,
          guestName: "Yuki Tanaka",
          guestEmail: "yuki@example.com",
          guestTimezone: user.timezone,
          startAt: new Date("2026-04-08T01:00:00.000Z"),
          endAt: new Date("2026-04-08T01:30:00.000Z"),
          status: BookingStatus.CONFIRMED,
        },
        {
          eventTypeId: sixtyMin.id,
          hostId: user.id,
          guestName: "Alex Smith",
          guestEmail: "alex@example.com",
          guestTimezone: "America/Los_Angeles",
          startAt: new Date("2026-04-09T03:00:00.000Z"),
          endAt: new Date("2026-04-09T04:00:00.000Z"),
          status: BookingStatus.CONFIRMED,
        },
      ],
    });
  }

  console.log(`Seeded schedule data for ${users.length} users`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
