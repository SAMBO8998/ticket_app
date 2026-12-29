
# Database Design

## 1. Data dictionary

| Entity          | Primary key             | Other attributes (FK = foreign key)                                                               |
| --------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| roles           | id                      | name (unique)                                                                                     |
| permissions     | id                      | name (unique)                                                                                     |
| permission_role | role_id + permission_id | both are FKs                                                                                      |
| users           | id                      | role_id (FK), name, email (unique), password                                                      |
| staff           | id                      | user_id (FK, unique), phone, position                                                             |
| venues          | id                      | name, address, capacity                                                                           |
| events          | id                      | venue_id (FK), organizer_id (FK to staff), title, description, starts_at, ends_at, status         |
| ticket_types    | id                      | event_id (FK), name, price, capacity                                                              |
| attendees       | id                      | name, email (unique), phone                                                                       |
| registrations   | id                      | attendee_id (FK), ticket_type_id (FK), registration_date, ticket_price, status, attendance_status |
| payments        | id                      | registration_id (FK), amount, method, status, paid_at                                             |

Laravel also adds created_at and updated_at columns, and framework tables
(sessions, cache, jobs, tokens). These are not part of the business model.

## 2. Assumptions

1. Only staff can log in.
2. Each user has one role.
3. Organizers manage only their own events and related records.
4. Attendees are shared records, visible to users with attendee.view.
5. An attendee has at most one active registration per event.
6. Cancelled registrations do not count toward capacity.
7. Total ticket capacity of an event cannot exceed the venue capacity.
8. ticket_price is stored on the registration to keep history.
9. A registration can have several payment attempts; a paid one covers the full price.

## 3. ER diagram

![ER Diagram](<ER%20Diagram.png>)

## 4. Relational schema

```
roles(PK id, name)
permissions(PK id, name)
permission_role(PK role_id FK→roles, PK permission_id FK→permissions)
users(PK id, role_id FK→roles, name, email, password)
staff(PK id, user_id FK→users, phone, position)
venues(PK id, name, address, capacity)
events(PK id, venue_id FK→venues, organizer_id FK→staff, title,
       description, starts_at, ends_at, status)
ticket_types(PK id, event_id FK→events, name, price, capacity)
attendees(PK id, name, email, phone)
registrations(PK id, attendee_id FK→attendees, ticket_type_id FK→ticket_types,
              registration_date, ticket_price, status, attendance_status)
payments(PK id, registration_id FK→registrations, amount, method, status, paid_at)
```

## 5. Class diagram

![Class Diagram](<Class%20Diagram.png>)
