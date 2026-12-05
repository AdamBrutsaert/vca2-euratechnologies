# Learning

An app where a **Learner** picks up **Concepts** through short, game-like **Sessions** of repeated **Exercises**. A new **Concept** is introduced only after enough of the earlier ones are mastered.

## Language

### Content

**Concept**:
The smallest unit of knowledge a **Learner** can be introduced to, practice, and master.
_Avoid_: Notion, item, card

**Fact**:
The kind of **Concept** the Flags & capitals **Course** uses: one attribute of one country: its flag, its capital, its location, or its official languages. Two attributes of the same country are two separate **Concepts**.
_Avoid_: Country (as a Concept)

**Lesson**:
An authored, themed group of **Concepts** that sit next to each other in a **Course**.
_Avoid_: Unit, chapter, topic

**Course**:
The authored, linear sequence of **Lessons**, and through them of **Concepts**, that decides the order in which new **Concepts** are introduced.
_Avoid_: Curriculum, path, track

### Play

**Session**:
One sitting of play, built from the **Learner**'s state, ending with a summary. A regular Session introduces new **Concepts**, practices the ones still being learned and mixes in **Reviews**.
_Avoid_: Lesson, round, quiz

**Weak spots Session**:
A **Session** made only of **In progress** **Concepts**, picked by how recently they were answered wrong and how low their **Mastery** is. It has no **Introductions** and no **Reviews**.
_Avoid_: Mistakes session, practice session, catch-up

**Exercise**:
A single prompt the **Learner** answers inside a **Session**, about one or more **Concepts**.
_Avoid_: Question, challenge, step

**Game**:
The interaction mechanic an **Exercise** uses, such as multiple choice or match pairs.
_Avoid_: Mini game, exercise type, activity

**Recognition Game**:
A **Game** where the **Learner** picks the answer from the options shown, such as multiple choice or match pairs. These are the only **Games** used while a **Concept**'s **Mastery** is low.
_Avoid_: Easy game

**Recall Game**:
A **Game** where the **Learner** produces the answer with no options shown, such as type the answer or pick on a map. These are used only once a **Concept**'s **Mastery** is high enough.
_Avoid_: Hard game

**Retry**:
An **Exercise** answered wrong and queued again at the end of the same **Session**. It comes back until it is answered correctly, and the **Session** cannot end while any **Retry** is left.
_Avoid_: Redo, mistake queue

**Review**:
An **Exercise** in a **Session** about a **Concept** that is already **Mastered**, there to check the Learner still remembers it.
_Avoid_: Refresher, practice

**Introduction**:
The teaching card that presents a new **Concept** inside a **Session**, right before its first **Exercise**.
_Avoid_: Tutorial, lesson card, explanation

### Progress

**Mastery**:
A **Learner**'s score on one **Concept**. A correct answer raises it and a wrong one lowers it, between zero and the score at which the Concept is **Mastered**, so a wrong answer on a Mastered Concept always drops it back.
_Avoid_: XP, points, strength

**Unseen**:
A **Concept** the **Learner** has not had an **Introduction** to yet.
_Avoid_: Locked, new (as a state)

**In progress**:
A **Concept** that has had its **Introduction** but whose **Mastery** is below the mastery threshold. Only a limited number can be in progress at once, and that limit is what lets **Unseen** Concepts be introduced.
_Avoid_: Learning, active, unlocked

**Mastered**:
A **Concept** whose **Mastery** has reached the mastery threshold.
_Avoid_: Learned, completed, known

**Daily goal**:
The number of **Sessions** of any kind a **Learner** must finish in one day, on their local calendar.
_Avoid_: Target, quota

**Streak**:
The number of consecutive days, up to today, on which the **Learner** met the **Daily goal**. A day missed resets it to zero; today not met yet doesn't break it.
_Avoid_: Combo, chain

### People

**Learner**:
The person using the app. For now they are anonymous and identified only by their device.
_Avoid_: User, student, player
