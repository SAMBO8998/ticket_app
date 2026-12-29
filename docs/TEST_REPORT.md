
# Test Report - Event Ticket Registration System

Tester: ____________    Date: ____________

## CRUD tests (login: admin)

| #  | Test                                                | Expected result               | Result | Screenshot |
| -- | --------------------------------------------------- | ----------------------------- | ------ | ---------- |
| 1  | Create a venue                                      | New venue appears in the list |        | 01.png     |
| 2  | Read the venue list                                 | All venues are shown          |        | 02.png     |
| 3  | Edit a venue                                        | New values are saved          |        | 03.png     |
| 4  | Delete an unused venue                              | Venue is removed              |        | 04.png     |
| 5  | Create, edit, delete an event                       | All succeed                   |        | 05.png     |
| 6  | Create, edit, delete a ticket type                  | All succeed                   |        | 06.png     |
| 7  | Create, edit, delete an attendee                    | All succeed                   |        | 07.png     |
| 8  | Create, edit, delete a registration with no payment | All succeed                   |        | 08.png     |
| 9  | Create and edit a payment, delete a pending one     | All succeed                   |        | 09.png     |
| 10 | Create, edit, delete a user and a role              | All succeed                   |        | 10.png     |
| 11 | Edit a staff record                                 | New values are saved          |        | 11.png     |

## Business rules and edge cases

| #  | Test                                           | Expected result               | Result | Screenshot |
| -- | ---------------------------------------------- | ----------------------------- | ------ | ---------- |
| 12 | Register for the sold out VIP ticket           | "sold out" error              |        | 12.png     |
| 13 | Register the same attendee twice for one event | "already registered" error    |        | 13.png     |
| 14 | Ticket capacity larger than the venue          | Error                         |        | 14.png     |
| 15 | Event ends before it starts                    | Error                         |        | 15.png     |
| 16 | Attendee with a duplicate email                | Error                         |        | 16.png     |
| 17 | Delete a venue that has events                 | Error                         |        | 17.png     |
| 18 | Pay a registration that is already paid        | "already paid" error          |        | 18.png     |
| 19 | Check in a registration                        | Attendance becomes "attended" |        | 19.png     |

## Authentication and authorization

| #  | Test                                    | Expected result                     | Result | Screenshot |
| -- | --------------------------------------- | ----------------------------------- | ------ | ---------- |
| 20 | Login with a wrong password             | Error message                       |        | 20.png     |
| 21 | Login as organizer1                     | Sees only own events                |        | 21.png     |
| 22 | Login as checkin                        | Fewer menus, no New, Edit or Delete |        | 22.png     |
| 23 | Postman: checkin sends POST /api/venues | 403 Forbidden                       |        | 23.png     |
| 24 | Postman: GET /api/venues without token  | 401 Unauthorized                    |        | 24.png     |
