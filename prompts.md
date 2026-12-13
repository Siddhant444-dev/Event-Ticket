# Testing and Test-Case Generation Prompts

> These are reusable prompt examples, not an exported or verbatim transcript of an AI conversation.

## Generate backend tests

```text
Review the Event Ticket Booking backend implementation and existing test conventions.
Propose focused JUnit and Spring Boot tests for the specified class before changing
production code. Cover successful behavior, invalid inputs, authorization, persistence,
and relevant edge cases. Keep tests deterministic and isolated using the project's
existing test database. Do not modify production code. List the expected behavior and
test cases first, then implement only the tests.
```

## Generate booking business-rule test cases

```text
Generate tests for booking and cancellation behavior in Event Ticket Booking. Cover
valid bookings; ticket counts that are zero, negative, fractional, or greater than
available seats; unchanged inventory after a rejected booking; events that have
already started; booking-time ticket price and total; ownership checks; cancellation
before and after the event starts; restoring the right number of seats; and rejecting
a second cancellation. Include suitable boundary cases and assert persisted state,
not only response messages. Follow the existing test framework and conventions.
```

## Generate event and authentication test cases

```text
Write tests for event creation, update, search, and authentication. Verify that event
codes are unique both on creation and update; invalid or missing event data is rejected;
search filters work individually and together; upcoming-event listing excludes past
events; unauthenticated requests are rejected; and event management requires an admin
role. Use the existing test database and project test patterns, and avoid changing
production code.
```

## Run and diagnose tests

```text
Run the relevant existing tests for this change. If any fail, identify the failing
assertion and determine whether the test expectation or implementation conflicts with
the documented behavior. Make the smallest appropriate correction, rerun the affected
tests, and report the exact commands and results. Do not claim tests passed unless the
test command completed successfully.
```
