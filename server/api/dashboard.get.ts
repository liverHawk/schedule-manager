import prisma from "~~/server/utils/db";
import { BookingStatus, EventStatus } from "@/generated/prisma/enums";

export default defineEventHandler(async (event) => {
    const user = event.context.user;
    if (!user) {
        throw createError({
            statusCode: 401,
            message: 'Unauthorized',
        });
    }
    const hostId = user.id;

    const [eventTypes, submittedSchedulesRaw, activeBookingsCount, liveLinksCount] = 
      await Promise.all([
        prisma.eventType.findMany({
            where: { hostId },
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                slug: true,
                durationMin: true,
                status: true,
                _count: {
                    select: { bookings: true }
                }
            }
        }),
        prisma.booking.findMany({
            where: { hostId },
            orderBy: { startAt: 'desc' },
            take: 100,
            select: {
                id: true,
                guestName: true,
                guestEmail: true,
                startAt: true,
                status: true,
                eventType: {
                    select: {
                        name: true,
                        slug: true,
                    }
                }
            }
        }),
        prisma.booking.count({
            where: { hostId, status: BookingStatus.CONFIRMED },
        }),
        prisma.eventType.count({
            where: { hostId, status: EventStatus.ACTIVE },
        }),
      ])
    
      const scheduleLinks = eventTypes.map((et) => ({
        id: et.id,
        name: et.name,
        slug: et.slug,
        publicPath: `/book/${et.slug}`,
        durationMin: et.durationMin,
        status: et.status,
        bookings: et._count.bookings,
      }))

      const recentBookings = submittedSchedulesRaw.map((b) => ({
        id: b.id,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        eventTypeName: b.eventType.name,
        eventTypeSlug: b.eventType.slug,
        status: b.status,
        startAt: b.startAt.toISOString(),
      }))

      return {
        stats: {
            activeBookings: activeBookingsCount,
            liveLinks: liveLinksCount,
        },
        scheduleLinks,
        recentBookings,
      }
})