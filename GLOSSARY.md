# Learning

An app where a **Learner** picks up **Concepts** from several **Courses**, each labelled with **Tags** (Géographie, Histoire, Dates…), through short, game-like **Sessions** of repeated **Exercises**, each played inside a **Lesson** they choose among the ones not **Locked**. A **Lesson** opens once its **Prerequisites** are **Completed**, and inside it a new **Concept** is introduced only after enough of the earlier ones are mastered.

## Language

### Content

**Concept**:
The smallest unit of knowledge a **Learner** can be introduced to, practice, and master.
_Avoid_: Notion, item, card

**Description**:
A sentence or two written for one **Concept** that gives it meaning: what it is, or a story behind it, such as why a flag looks the way it does or what the Code de Hammurabi was. Every Concept has its own. Its **Introduction** shows it first, then the feedback after the **Learner** answers it wrong, and the Learner can read it again whenever they look the Concept up. A Concept that is still **Unseen** keeps its Description hidden.
_Avoid_: Explanation, anecdote, blurb, definition

**Fact**:
The kind of **Concept** the Géographie **Courses** use: one attribute of one **Place**, such as a country's flag, a département's number or a river's location. Two attributes of the same Place are two separate **Concepts**.
_Avoid_: Country (as a Concept)

**Place**:
Something on a map that **Facts** are about, and whose name the **Learner** learns alongside them: a country, a département, a state or province, a river, a mountain range, a sea.
_Avoid_: Territory, region, location (as the thing itself)

**Lesson**:
An authored, themed group of **Concepts** that sit next to each other in a **Course**. The **Learner** picks any one that is not **Locked**, and every **Session** is played inside one.
_Avoid_: Unit, chapter, topic

**Course**:
One body of knowledge, such as Pays du monde or Antiquité, labelled with one or more **Tags**: its authored **Lessons**, linked by their **Prerequisites**, and through them its **Concepts**. Its order decides the order in which a **Lesson**'s new **Concepts** are introduced. Each Course is open from the start, whatever the Learner did in the other Courses.
_Avoid_: Curriculum, path, track, theme, period

**Tag**:
A label that groups **Courses** across the catalogue so a **Learner** can filter them, such as a field of school knowledge (Géographie, Histoire, Sciences) or something cutting across fields (Cartes, Dates). A Course has one or more, and a Tag can be on many Courses. Each Tag has its own colour, which several Tags may share. A Course's first Tag is its **main Tag** and gives the Course its colour. Tags play no part in a **Session**: **Reviews**, **Weak spots Sessions** and **Rumbles** stay within one **Course**.
_Avoid_: Subject, category, label, matter, domain, discipline

**Prerequisite**:
A **Lesson** of the same **Course** that must be **Completed** before another one opens. A Lesson with several Prerequisites needs all of them; one with none is open from the start.
_Avoid_: Requirement, dependency, parent

### Play

**Session**:
One sitting of play inside one **Lesson**, built from the **Learner**'s state, ending with a summary. It is **finished** when it reaches its end, not when the **Learner** quits it or, in a **Rumble**, runs out of **Lives**. A regular Session introduces the **Lesson**'s new **Concepts**, practices its ones still being learned and mixes in **Reviews**, mostly from the same **Lesson**.
_Avoid_: Lesson, round, quiz

**Weak spots Session**:
A **Session** across a whole **Course** rather than one **Lesson**, leaving out its **Locked** Lessons, made only of **In progress** **Concepts**, picked by how recently they were answered wrong and how low their **Mastery** is. It has no **Introductions** and no **Reviews**.
_Avoid_: Mistakes session, practice session, catch-up

**Rumble**:
A **Session** across a whole **Course**, made of every **Concept** of its **Completed** **Lessons**, whatever their **Mastery** now, shuffled and each asked once before any comes back. It has a fixed number of **Exercises**, no **Introductions**, no **Reviews** and no **Retries**: a wrong answer costs one of its **Lives** instead. It ends when the **Learner** runs out of **Lives** or quits, or with a **Clear**, and only a Clear finishes it. Each Course keeps the Learner's best Rumble: the most **Exercises** answered right in one, a **Clear** beating any that is not.
_Avoid_: Challenge, survival, blitz, marathon

**Life**:
One of the few wrong answers a **Learner** can afford in a **Rumble**. Each wrong answer costs one, and losing the last ends the Rumble.
_Avoid_: Heart, chance, try

**Clear**:
A **Rumble** played to its last **Exercise** with at least one **Life** left. A Clear without losing a single Life is a perfect one.
_Avoid_: Win, victory, completion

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
An **Exercise** answered wrong and queued again at the end of the same **Session**, except in a **Rumble**, where it costs a **Life** instead. It comes back until it is answered correctly, and the **Session** cannot end while any **Retry** is left.
_Avoid_: Redo, mistake queue

**Run**:
The number of **Exercises** answered right in a row inside one **Session**, **Retries** included. A wrong answer resets it to zero, and each milestone it reaches earns bonus **XP**. Unlike a **Streak**, it counts answers, not days, and ends with its **Session**.
_Avoid_: Combo, chain, streak (inside a Session)

**Review**:
An **Exercise** in a **Session** about a **Concept** that is already **Mastered**, there to check the Learner still remembers it. A **Session** has one **Review** from another **Lesson** of the same **Course** that is not **Locked**, so earlier **Lessons** are not forgotten.
_Avoid_: Refresher, practice

**Introduction**:
The teaching card that presents a new **Concept** inside a **Session**, right before its first **Exercise**.
_Avoid_: Tutorial, lesson card, explanation

### Progress

**Mastery**:
A **Learner**'s score on one **Concept**. A correct answer raises it and a wrong one lowers it, between zero and the score at which the Concept is **Mastered**, so a wrong answer on a Mastered Concept always drops it back.
_Avoid_: points, strength. Not **XP**, which only ever goes up.

**Unseen**:
A **Concept** the **Learner** has not had an **Introduction** to yet.
_Avoid_: Locked, new (as a state)

**In progress**:
A **Concept** that has had its **Introduction** but whose **Mastery** is below the mastery threshold. Only a limited number can be in progress at once in each **Lesson**, and that limit is what lets the **Lesson**'s **Unseen** Concepts be introduced.
_Avoid_: Learning, active, unlocked

**Mastered**:
A **Concept** whose **Mastery** has reached the mastery threshold.
_Avoid_: Learned, completed, known

**Completed**:
A **Lesson** whose **Concepts** have all been **Mastered** at the same time at least once. It stays Completed even when their **Mastery** drops later.
_Avoid_: Finished, passed, mastered (for a Lesson)

**Locked**:
A **Lesson** whose **Prerequisites** are not all **Completed**. It cannot be played, and its **Concepts** appear in no **Session**, whatever progress the **Learner** already has on them.
_Avoid_: Closed, unavailable

**Daily goal**:
The number of **Sessions** of any kind a **Learner** must finish in one day, on their local calendar. A **Rumble** counts only when it ends with a **Clear**.
_Avoid_: Target, quota

**Streak**:
The number of consecutive days, up to today, on which the **Learner** met the **Daily goal**. A day missed resets it to zero; today not met yet doesn't break it.
_Avoid_: Combo, chain

### Rewards

**XP**:
Points a **Learner** earns by playing: for each **Exercise** answered right the first time, for finishing a **Session**, for a perfect one, and for the milestones of a **Run**. Unlike **Mastery**, it never goes down.
_Avoid_: Score, points

**Achievement**:
A one-time reward a **Learner** unlocks by reaching a milestone, such as a seven-day **Streak**, a **Lesson** **Completed** or a first **Clear**.
_Avoid_: Badge, trophy, medal

**League**:
A weekly group of about thirty **Accounts** ranked by the **XP** they earn that week, inside one **Division**.
_Avoid_: Leaderboard, ranking

**Division**:
A tier of **Leagues**, such as Bronze or Silver. At the end of the week the top of each **League** moves up a Division and the bottom moves down.
_Avoid_: Rank, tier, level

### Guidance

**Tip**:
A one-time explanation Lolo, the app's mascot, gives the first time a **Learner** meets a part of the app, such as a **Locked** **Lesson**, a **Retry**, the **Streak** or a first **Rumble**. Once seen it does not come back, unless the Learner asks to see the Tips again. Unlike an **Introduction**, it teaches the app, not a **Concept**.
_Avoid_: Onboarding (for one Tip), tutorial, hint, coach mark

### People

**Learner**:
The person using the app. They play anonymously, identified only by their device, until they create an **Account**.
_Avoid_: User, student, player

**Account**:
A **Learner**'s optional sign-in, which keeps their progress across devices. Signing in merges the progress made anonymously on the device into it, keeping the best of both.
_Avoid_: Profile, user, login
