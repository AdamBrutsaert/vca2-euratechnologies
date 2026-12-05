# Sessions are built from the Learner's state, not from a Lesson

A **Session** is not tied to one **Lesson**. Each **Session** is built from the **Learner**'s state: up to 3 **Unseen** **Concepts** (only while fewer than 6 are **In progress**), the **In progress** Concepts with the lowest **Mastery**, and 1–2 **Reviews** of **Mastered** Concepts. We want "new Concepts arrive once enough earlier ones are mastered", and a Session that covers one Lesson cannot mix new, in-progress and mastered Concepts from different places in the **Course**. **Lessons** only group and order Concepts inside the linear **Course**.

## Considered Options

- **Lesson-bound Sessions**: the Learner (or chance) picks a Lesson and the Session drills it. Rejected because progress becomes something the Learner manages themselves, and Concepts from earlier Lessons stop getting practice.
- **Random Lesson, mastery ignored**: the quickest to build. Rejected because it throws away the progression loop that is the point of the app.

## Consequences

- There is no "pick a Lesson" screen. A Learner cannot choose to drill one region.
- Building a Session needs the Learner's whole **Mastery** state, so the Session builder depends on stored progress from day one.

## Amendment: Weak spots Sessions

A **Weak spots Session** is also built from the **Learner**'s state, not from a **Lesson**, so this decision still holds. Its mix is different: only **In progress** Concepts, picked by recent mistakes and low **Mastery**, with no **Unseen** Concepts and no **Reviews**. It introduces nothing.
