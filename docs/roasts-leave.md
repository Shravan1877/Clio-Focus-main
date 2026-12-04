# Leave roasts (T5, "you left")

50 lines Clio says when the user leaves mid-round. Source of truth for the data: `content/leave-roasts.en.json`. This file is for reading and editing the words.

## How a line is chosen

- **pct**: share of the planned time done when the user left. `early` < 25%, `mid` 25-74%, `late` >= 75%.
- **today**: focus rounds completed today before this one (the round just left does not count). `none` = 0, `few` = 1-2, `many` = 3 or more.
- 9 groups, 5-6 lines each. Same bag rules as the other lines: shuffle, no repeat until the group is used up, never the same line twice in a row.
- `{minutes}` is the only slot, and only mid/late lines use it (an early leave can be 0 minutes).
- `spicy` is shown only when the language setting is spicy. Where a line has none, the clean text is used in both modes.
- Rules for these lines: lowercase, 140 characters or fewer, roast the effort and never the person, no name-calling, swearing is seasoning inside a sentence (an intensifier or a noun for the situation), never an insult at the user, and only in the spicy version.
- Needs `countCompletedToday(now)` in `src/db/sessions.ts` (completed sessions since local midnight) and the `pct` and `today` fields in the line picker.

## Early: left in the first quarter (under 25%)

### early / none (none finished today)

1. `leave_early_none_01`: the day's first round, and you left before it learned your name. the scoreboard reads zero and looks proud of itself.
   - spicy: the day's first round, and you left before it learned your damn name. the scoreboard reads zero and looks proud of itself.
2. `leave_early_none_02`: nothing on the board today, and you chose to keep it that way. commitment to emptiness. truly an art form.
   - spicy: nothing on the board today, and you chose to keep it that way. commitment to fucking emptiness. truly an art form.
3. `leave_early_none_03`: you came, you saw, you evacuated. zero rounds today and a stack that fell before it was properly born.
   - spicy: you came, you saw, you fucking evacuated. zero rounds today and a stack that fell before it was properly born.
4. `leave_early_none_04`: that wasn't a round, that was a rumor of a round. the day is still blank and you're already writing excuses on it.
   - spicy: that wasn't a round, that was a rumor of a round. the day is still blank and you're already writing bullshit excuses on it.
5. `leave_early_none_05`: the first round sets the weather for the day. you just ordered fog.

### early / few (1 or 2 finished today)

1. `leave_early_few_01`: you've banked a round or two today, and you're spending them like a lottery winner at a gas station.
   - spicy: you've banked a round or two today, and you're blowing them like a lottery winner at a fucking gas station.
2. `leave_early_few_02`: a round or two in the bag, then a quick exit before the new one could clear its throat. coasting is a hobby, apparently.
3. `leave_early_few_03`: you did the hard part earlier. now you're loitering in the doorway of the next round like a party you regret rsvping to.
4. `leave_early_few_04`: good start today. then you left a fresh stack to fall over by itself, like a drunk tower at a wedding.
   - spicy: good start today. then you left a fresh stack to fall over by itself, like a shitfaced tower at a wedding.
5. `leave_early_few_05`: you proved you could do it today, and now you're proving you can undo it. a very specific kind of science.
   - spicy: you proved you could do it today, and now you're proving you can undo it. a very specific kind of shitty science.

### early / many (3 or more finished today)

1. `leave_early_many_01`: three rounds or more today, and then this. the pile of books you earned is staring at the pile you just dropped.
2. `leave_early_many_02`: a productive day just tripped over its own shoelaces. the stack fell. the day is mostly fine. i'm judging anyway.
   - spicy: a productive day just tripped over its own fucking shoelaces. the stack fell. the day is mostly fine. i'm judging anyway.
3. `leave_early_many_03`: you've done heroic amounts today, and you left this one before the first book unpacked. the hero needs a snack, apparently.
4. `leave_early_many_04`: after all that work today, this was supposed to be a victory lap. you cancelled it halfway round the first corner.
5. `leave_early_many_05`: so much done today, and you couldn't give the next round one minute? the books are clutching their little pearls.
6. `leave_early_many_06`: a big day deserves a clean ending, and you gave it a thumb-shaped crater.
   - spicy: a big day deserves a clean ending, and you gave it a thumb-shaped fucking crater.

## Mid: left between 25% and 74%

### mid / none (none finished today)

1. `leave_mid_none_01`: {minutes} minutes in and the day was finally getting a pulse. you pulled the plug. the day is flatlining on zero.
2. `leave_mid_none_02`: nothing finished today, and you left a half-built stack to prove it. consistency, but the wrong kind.
   - spicy: nothing finished today, and you left a half-built stack to prove it. consistency, but the wrong fucking kind.
3. `leave_mid_none_03`: halfway through the first round of the day and you bailed. the day is a blank page and you drew an exit sign on it.
4. `leave_mid_none_04`: {minutes} minutes of effort and nothing to show for it today. that's not a day, that's a rumor.
   - spicy: {minutes} minutes of effort and nothing to show for it today. that's not a day, that's a fucking rumor.
5. `leave_mid_none_05`: the day's still at zero. you were halfway to one, and you chose zero. out of loyalty, probably.
   - spicy: the day's still at zero. you were halfway to one, and you chose zero. out of fucking loyalty, probably.
6. `leave_mid_none_06`: you got halfway through the first round of the day, then walked off like the stack had insulted your cooking.

### mid / few (1 or 2 finished today)

1. `leave_mid_few_01`: a round or two done already, and this one dies at the halfway mark like a movie that lost its budget.
2. `leave_mid_few_02`: {minutes} minutes in, with a decent day behind you. the middle is where momentum gets taken out back.
   - spicy: {minutes} minutes in, with a decent day behind you. the middle is where momentum gets taken out back and shot.
3. `leave_mid_few_03`: the day was going fine. you were stacking wins like pancakes. then you left the pan on and walked off.
   - spicy: the day was going fine. you were stacking wins like pancakes. then you left the pan on and walked off. classic.
4. `leave_mid_few_04`: a round or two done, and you left this one half-built like a fence somebody gave up on in july.
5. `leave_mid_few_05`: {minutes} minutes of this one, on top of the earlier work, and you drop the lot. a chess player sacrificing the queen for fun.

### mid / many (3 or more finished today)

1. `leave_mid_many_01`: you've done a serious amount today, and {minutes} minutes into this one you left. the day's best chapter has a torn page.
2. `leave_mid_many_02`: three rounds or more is a good day. leaving this one at halfway makes it a good day with a limp.
   - spicy: three rounds or more is a good day. leaving this one at halfway makes it a good day with a fucking limp.
3. `leave_mid_many_03`: you've been stacking all day, and now this round's tower is a crime scene with a very smug chalk outline.
4. `leave_mid_many_04`: {minutes} minutes in, deep into a productive day, and you left. like running a marathon and stopping forever to tie a shoe.
5. `leave_mid_many_05`: three rounds up the mountain today, and you sat down at the cliff edge because the view was 'fine'. keep climbing.

## Late: left at 75% or more

### late / none (none finished today)

1. `leave_late_none_01`: so close to a first finish today you could hear the ching warm up. you left. the day stays at zero. the ching is humiliated.
2. `leave_late_none_02`: the day's first round was almost over, and you left it like a gift on the front step. the scoreboard still says zero.
3. `leave_late_none_03`: you were one breath from making the day count, and you exhaled out the door. nothing on the board.
   - spicy: you were one breath from making the day count, and you exhaled straight out the fucking door. nothing on the board.
4. `leave_late_none_04`: {minutes} minutes of real work, deleted before the finish, and the day is still empty. a stunning use of effort.
   - spicy: {minutes} minutes of real work, deleted before the finish, and the day is still empty. a stunning use of fucking effort.
5. `leave_late_none_05`: almost finished, still nothing finished. the day now carries the saddest asterisk in history.
   - spicy: almost finished, still nothing finished. the day now carries the saddest fucking asterisk in history.
6. `leave_late_none_06`: you carried the first round of the day almost to the finish, then dropped it like a wet cat. the day still reads zero.

### late / few (1 or 2 finished today)

1. `leave_late_few_01`: a round or two banked today, and this one was right at the finish. you left. the books want a word. several.
   - spicy: a round or two banked today, and this one was right at the finish. you left. the books want a fucking word. several.
2. `leave_late_few_02`: a good day, a good run, and you leave the last stretch out in the rain like an umbrella you didn't trust.
3. `leave_late_few_03`: you were nearly at another one for the day. instead: a stack on the floor and a day one round poorer than it should be.
4. `leave_late_few_04`: the day was going nicely, and you walked off the stage during your own final bow.
   - spicy: the day was going nicely, and you walked off the stage during your own fucking final bow.
5. `leave_late_few_05`: {minutes} minutes of solid work this round, tossed just before the end. the day has one fewer win and one extra regret.
   - spicy: {minutes} minutes of solid work this round, tossed just before the end. the day has one fewer win and a lot of fucking regret.
6. `leave_late_few_06`: so close to adding to the day's total that the number was stretching. you walked off. the number went back to bed.

### late / many (3 or more finished today)

1. `leave_late_many_01`: three rounds or more today, and you left the last stretch of this one. like building a cathedral and skipping the roof.
2. `leave_late_many_02`: a grinding, heroic day, and you left near the end like a runner collapsing a metre from the tape. dramatic. avoidable.
   - spicy: a grinding, heroic day, and you left near the end like a runner collapsing a fucking metre from the tape. dramatic. avoidable.
3. `leave_late_many_03`: so much done today, and you tossed the finish of this one into the sea like a bad sandwich.
   - spicy: so much done today, and you tossed the finish of this one into the sea like a shit sandwich.
4. `leave_late_many_04`: you've been great all day, and this ending is a wet sock in a good shoe. you'll feel it for a while.
5. `leave_late_many_05`: {minutes} minutes of this one, a full day of work behind you, and you left at the end. that's not tired, that's theatrical.
   - spicy: {minutes} minutes of this one, a full day of work behind you, and you left at the end. that's not tired, that's theatrical bullshit.
6. `leave_late_many_06`: the shelf already had a good day written on it. you crossed out the last line with a thumb.
