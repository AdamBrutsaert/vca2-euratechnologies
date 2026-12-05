# Every Session is played inside a Lesson, unlocked by its Prerequisites

Every regular **Session** is built from the **Learner**'s state inside one **Lesson** they pick: its **Unseen** **Concepts**, its **In progress** ones and its **Reviews**, plus one **Review** from another Lesson of the same **Course** so earlier Lessons are not forgotten. The limit on **In progress** Concepts applies per Lesson, so starting one Lesson never blocks another. A **Weak spots Session** stays across the whole Course. The Learner can only pick a Lesson that is not **Locked**: each Lesson names its **Prerequisites**, a graph authored with the Course, and it opens once all of them are **Completed**, every one of their Concepts **Mastered** at once. We want a path the Learner climbs one step at a time, and Lessons that build on each other, while still letting them choose between branches, such as one starting Lesson per continent in Flags & capitals.

## Considered Options

- **Sessions built from the whole Course's state** (what we did first): no "pick a Lesson" screen. Dropped because the Learner could not choose to work on one region or subject.
- **Any Lesson, freely and in any order** (what we did next): dropped because nothing guided the Learner from one Lesson to the next, and a Learner could spread themselves across many half-started Lessons.
- **One linear chain per Course, or per theme**: rejected in favour of a graph, which can branch and join without a new grouping between Course and Lesson.
- **Unlock on a share of the Concepts Mastered, or revoke it when Mastery drops**: rejected. All of them must be Mastered once, and that sticks, since one wrong answer drops a Mastered Concept back.
- **Keep Lessons a Learner already started open**: rejected. The rule applies to everyone; progress on a Locked Lesson is kept, but its Concepts appear in no Session, not even as Reviews or Weak spots, until it opens.
- **Skipping a lock with a placement test**: left out for now; it can be added without changing this.

## Consequences

- Completed is stored, not computed from current Mastery, because it never goes back.
- The Course's order still decides the order in which a Lesson's own Concepts are introduced.
