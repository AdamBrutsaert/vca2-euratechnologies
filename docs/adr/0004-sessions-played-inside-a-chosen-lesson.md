# Every Session is played inside a Lesson the Learner chooses

The **Learner** picks a **Lesson**, freely and in any order, and every regular **Session** is built from their state inside it: its **Unseen** **Concepts**, its **In progress** ones and its **Reviews**, plus one **Review** from another **Lesson** of the same **Course** so earlier Lessons are not forgotten. The limit on **In progress** Concepts applies per Lesson, so starting one Lesson never blocks another. We want the Learner to choose what to work on, now that the app holds several **Courses**, while keeping "new Concepts arrive once enough earlier ones are mastered" inside each Lesson. A **Weak spots Session** stays across a whole Course.

## Considered Options

- **Sessions built from the whole Course's state** (what we did first): no "pick a Lesson" screen; each Session mixed new, in-progress and mastered Concepts from anywhere in the Course. Dropped because the Learner could not choose to work on one region or subject, and the home page had nothing to offer but "play".
- **Lesson as a priority only**: the Session stays Course-wide but its new Concepts come from the chosen Lesson. Rejected as harder to explain than a Session that is simply about the Lesson.
- **Lessons unlocked in Course order**: rejected so a Learner can go straight to the Lesson they care about.

## Consequences

- The Course's order is now only a suggestion, and the order in which a Lesson's own Concepts are introduced.
- A Learner can have many Lessons started at once, each with its own In progress Concepts.
