# User Testing results - Conversations with Leonardo

**Tested by:** Jacob

**Date:** 11-14 December 2026

**Script:** User Testing script by Muhammad, 2nd December 2026

**Requirements checked:** NFR 1.1 (start within 10 seconds), NFR 1.2 (users rate it engaging and easy to use)

## Version tested

All sessions used the **real express backend** at commit **5f6c469** (FR 1.4 - Conversation REST API, 11th December), run locally with this setting:

```bash
VITE_USE_MOCK=false
```

Phone testers connected to the laptop over the same network.

This version was **before free text questions (FR 6.1) were merged** on 12th December at 12:00, so task 5 ("Type your own question") could not be completed.
Testers were allowed to try it, and their reactions were noted, but it is not counted as a usability failure.

## Method

- **3 testers** (P1 - P3) who hadn't seen the app before. Two used laptops and one used a phone.
- Each session was to take around 10 - 15 minutes. Testers were asked to think out loud and were not helped unless stuck.
- Testers did 7 tasks: start a conversation, ask about a topic, find Leonardo's trust level, find a fact and its source, type a question, reach an ending, and start again.
- Each tester then rated the app from 1 to 5 for how engaging and easy to use it was, then answered three open questions.
- Each tester opened the app in a new private window, so no one saw the previous tester's progress.

## Results

| Tester | Device | Seconds to start | Tasks they got stuck on                                       | Engaging (1-5) | Easy to use (1-5) | Most confusing                                     | Liked most                                                                                                               | Would change                                                                                      |
| ------ | ------ | ---------------- | ------------------------------------------------------------- | -------------- | ----------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| P1     | Laptop | 5                | Nothing                                                       | 5              | 5                 | Some of the wording                                | Being able to choose                                                                                                     | Nothing                                                                                           |
| P2     | Phone  | 7                | Finding Leonardo's trust level                                | 5              | 3                 | The "type a question" box, which was not built yet | The facts in the notebook, and the layout                                                                                | Nothing outside of the question box                                                               |
| P3     | Laptop | 2                | Finding Leonardo's trust level, finding a fact and its source | 3.5            | 3                 | The "type a question" box, which was not built yet | The ready made choices, because they did not have enough knowledge about Leonardo, to think of multiple questions to ask | Tell users at the start that there are several ending and their choices decide which one they get |

**Averages:** 4.7 seconds to start, 4.5 for engaging, 4.3 for easy to use

- The 2 sessions with younger participants took about 10 minutes, While the other session with the older participant took about 20 minutes (this was due to them getting stuck for a while finding Leonardo's trust level, and reading some of the source materials provided in the notebook).

## Results against the requirements

| Requirement | Target                                                                     | Result                                                                                             | Verdict     |
| ----------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------- |
| NFR 1.1     | Every tester starts a conversation within 10 seconds, with no instructions | 3 of 3 testers started within 10 seconds (2–7 seconds)                                             | Met         |
| NFR 1.2     | At least 4 of 5 testers rate both engaging and easy to use 4/5 or higher   | 1 of 3 testers rated both 4 or higher (P1). P2 gave 3 for easy to use and P3 gave 3.5 for engaging | Not yet met |

Only 3 of the planned 5 testers took part, so these results are a small sample. Both low scores are linked to problems found below:
P2's easy-to-use score was mostly about the unfinished question box, and P3 wanted the endings explained earlier.

## Patterns found

The script counts a problem as **real** if 2 or more testers had it.

1. Testers could not find Leonardo's trust level (2 of 3 testers: P2, P3). This is the clearest usability problem. The trust indicator is not noticeable enough for first-time users, as they are too focused looking at the chat section.
2. The unfinished question box confused testers (2 of 3 testers: P2, P3). The box was visible but did not work yet. This has since been fixed: free-text questions were merged on 12 December (FR 6.1), so this needs testing again.
3. The structure of the experience was not clear at the start (P3). P3 did not know there were several endings or that their choices decided which one they reached. Only one tester mentioned this, but it is linked to the lower engaging score.
4. Finding a fact's source (P3). One tester struggled to find a fact and its source in the notebook. This is a single case, so it is not counted as a pattern yet.

**What testers liked:** choosing their own path (P1), the notebook facts (P2), the layout (P2), and the ready-made choices for people who do not know much about Leonardo (P3).

## Bug found during testing

P2 (phone) lost their place in the conversation. After task 4, P2 opened a fact's source in a separate tab. When they went back to the app,
the conversation was not where they had left it, and they had to pick some earlier choices again.

The app is meant to keep the conversation after a page reload (FR 4.1) and recover without losing it (NFR 6.2), so this needs investigating.
The exact cause has not been confirmed yet.

## Recommendations of what to do next

1. Make the trust level easier to see. Have a short tutorial that guides new users to the different features (trust & notebook sources) or a short explanation the first time
   the trust bar changes.
2. Test the question box again now that FR 6.1 is merged.
3. The amount of endings need to be more prominently shown after the opening page.
4. Investigate the conversation not fully being returning to where the user left off on phones.

## Limitations

- Only 3 testers took part instead of 5
- Testers were friends and family, who might rate the app more kindly than strangers would.
- Task 5 couldn't be completed because I was unaware the personal question functionality was built in the new version shortly before I began testing that day.
