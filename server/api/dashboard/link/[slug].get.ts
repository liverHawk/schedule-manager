import prisma from "~~/server/utils/db";

export default defineEventHandler(async (event) => {
  const user = event.context.user;
  if (!user) {
    throw createError({ statusCode: 401, message: "Unauthorized" });
  }

  const slug = getRouterParam(event, "slug");
  if (!slug) {
    throw createError({ statusCode: 400, message: "Missing slug" });
  }

  const eventType = await prisma.eventType.findFirst({
    where: {
      hostId: user.id,
      slug
    },
    select: {
      id: true,
      name: true,
      slug: true,
      bookings: {
        orderBy: { startAt: "desc" },
        take: 200,
        select: {
          id: true,
          guestName: true,
          guestEmail: true,
          guestTimezone: true,
          startAt: true,
          endAt: true,
          status: true
        }
      }
    }
  });

  if (!eventType) {
    throw createError({ statusCode: 404, message: "Link not found" });
  }

  return {
    id: eventType.id,
    name: eventType.name,
    slug: eventType.slug,
    bookings: eventType.bookings.map((booking) => ({
      ...booking,
      startAt: booking.startAt.toISOString(),
      endAt: booking.endAt.toISOString()
    }))
  };
});
