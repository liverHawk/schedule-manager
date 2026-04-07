# Prisma Schema Relations

`prisma/schema.prisma` のモデル間リレーション可視化です。

```mermaid
erDiagram
  User ||--o{ Account : has
  User ||--o{ Session : has
  User ||--o{ EventType : hosts
  User ||--o{ Booking : owns
  User ||--o{ CalendarConnection : connects

  EventType ||--o{ AvailabilityRule : defines
  EventType ||--o{ AvailabilityDateOverride : overrides
  EventType ||--o{ Booking : booked_by
```

## Relation Details

- `Account.userId -> User.id` (`onDelete: Cascade`)
- `Session.userId -> User.id` (`onDelete: Cascade`)
- `EventType.hostId -> User.id` (`onDelete: Cascade`)
- `AvailabilityRule.eventTypeId -> EventType.id` (`onDelete: Cascade`)
- `AvailabilityDateOverride.eventTypeId -> EventType.id` (`onDelete: Cascade`)
- `Booking.eventTypeId -> EventType.id` (`onDelete: Restrict`)
- `Booking.hostId -> User.id` (`onDelete: Restrict`)
- `CalendarConnection.userId -> User.id` (`onDelete: Cascade`)
