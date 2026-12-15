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

Testing happened in two rounds:

- P1 - P3 used commit 5f6c469 (FR 1.4 - Conversation REST API, 11th December). This version was before free text questions (FR 6.1) were merged on 12th December at 12:00, so task 5 ("Type your own question") could not be completed. Testers were allowed to try it, and their reactions were noted, but it wasn't counted as a usability failure.

- P4 - P5 used the latest main on 14th December, which included free text questions (FR 6.1) and rate limiting (NFR 5.2). For these testers, task 5 was tested properly.

## Method

- **5 testers** (P1 - P5) who hadn't seen the app before. Four used laptops and one used a phone.
- Each session was to take around 10 - 15 minutes. Testers were asked to think out loud and were not helped unless stuck.
- Testers did 7 tasks: start a conversation, ask about a topic, find Leonardo's trust level, find a fact and its source, type a question, reach an ending, and start again.
- Each tester then rated the app from 1 to 5 for how engaging and easy to use it was, then answered three open questions.
- Each tester opened the app in a new private window, so no one saw the previous tester's progress.

## Results

| Tester | Device | Seconds to start | Tasks they got stuck on                                       | Engaging (1-5) | Easy to use (1-5) | Most confusing                                                                                                                                                  | Liked most                                                                                                               | Would change                                                                                                                            |
| ------ | ------ | ---------------- | ------------------------------------------------------------- | -------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| P1     | Laptop | 5                | Nothing                                                       | 5              | 5                 | Some of the wording                                                                                                                                             | The interactivity of it, how you can pick your own conversation.                                                         | Nothing                                                                                                                                 |
| P2     | Phone  | 7                | Finding Leonardo's trust level                                | 5              | 3                 | The "type a question" box, which was not built yet                                                                                                              | The facts in the notebook, and the layout                                                                                | Nothing outside of the question box                                                                                                     |
| P3     | Laptop | 2                | Finding Leonardo's trust level, finding a fact and its source | 3.5            | 3                 | The "type a question" box, which was not built yet                                                                                                              | The ready made choices, because they did not have enough knowledge about Leonardo, to think of multiple questions to ask | Tell users at the start that there are several ending and their choices decide which one they get                                       |
| P4     | Laptop | 4                | Finding Leonardo's trust level                                | 4              | 2                 | He can't answer simple questions that you would think to ask him (i.e. where he was born or what he invented), even worded exactly as it appears on the screen. | Good that it gives a lot of response options once you've completed the conversation                                      | Add more imagery for a workshop like experience, because it talks about things, but you don’t get a sense of what’s being talked about. |
| P5     | Laptop | 4                | None                                                          | 3.5            | 4                 | Didn’t really find it confusing but if it had to be anything its the trust system.                                                                              | The narrative driven aspect of it, like the notebook section, to look back on info you learned.                          | Allowing for typed questions.                                                                                                           |

- P4 explained their easy to use score of 2: they would give 5 for the ready-made choices, but 1 for typing their own questions.

**Averages:** 4.4 seconds to start, 4.2 for engaging, 3.4 for easy to use.

In the first round (P1 - P3), the 2 sessions with younger participants took about 10 minutes, while the session with the older participant took about 20 minutes (this was due to them getting stuck for a while finding Leonardo's trust level, and reading some of the source materials provided in the notebook).

## Results against the requirements

| Requirement | Target                                                                     | Result                                                                                                                               | Verdict     |
| ----------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------- |
| NFR 1.1     | Every tester starts a conversation within 10 seconds, with no instructions | 5 of 5 testers started within 10 seconds (2–7 seconds)                                                                               | Met         |
| NFR 1.2     | At least 4 of 5 testers rate both engaging and easy to use 4/5 or higher   | 1 of 5 testers rated both 4 or higher (P1). P2 and P4 gave low scores for easy to use (3 and 2), and P3 and P5 gave 3.5 for engaging | Not yet met |

Every low score is linked to a problem below:

- Easy to use: P2's score was mostly about the unfinished question box, and P4's was about the typed questions not understanding them. Both are about personal typed questions.

- Engaging: P3 wanted the endings explained earlier, P4 and P1 wanted images to bring the conversation to life.

## Patterns found

1. Testers could not find Leonardo's trust level (4 of 5 testers: P2, P3, P4, P5). This is the clearest usability problem. The trust indicator is not noticeable enough for first-time users, as they are too focused looking at the chat section.
2. Typed questions did not meet expectations (4 of 5 testers: P2, P3, P4, P5). In the first round, the box was visible but not built yet (P2, P3). In the second round it was built, but P4 found that Leonardo couldn't answer simple questions, even when they typed a choice exactly as it appeared on screen, and P5 named typed questions as the one thing they would change. P4 also said there was not much ability to have a conversation outside of the ready-made choices.
3. The structure of the experience was not clear at the start (P3). P3 did not know there were several endings or that their choices decided which one they reached. Only one tester mentioned this, but it is linked to the lower engaging score.
4. Finding a fact's source (P3). One tester struggled to find a fact and its source in the notebook. This is a single case, so it is not counted as a pattern yet.
5. Testers wanted images (2 of 5 testers: P1, P4). P1 wanted pictures of Leonardo's paintings, and P4 wanted more imagery so they could picture what was being talked about.

**What testers liked:** choosing their own path (P1), the notebook facts (P2), the layout (P2), and the ready-made choices for people who do not know much about Leonardo (P3).

## Bugs found during testing

P2 (phone) lost their place in the conversation. After task 4, P2 opened a fact's source in a separate tab. When they went back to the app,
the conversation was not where they had left it, and they had to pick some earlier choices again.

The app is meant to keep the conversation after a page reload (FR 4.1) and recover without losing it (NFR 6.2), so this needs investigating.
The exact cause has not been confirmed yet.

**Bug 2: typed questions don't recognise the on-screen choices**
Simple questions such as "Where were you born?" and "What did you invent?" get no answer.

## Recommendations of what to do next

1. Make the trust level easier to see. Have a short tutorial that guides new users to the different features (trust & notebook sources) or a short explanation the first time the trust bar changes.
2. Make typed questions match the on-screen choices. For example, the matcher could first check whether the typed text is the same as a choice on screen before looking for keywords, and add keywords for common questions like where Leonardo was born and what he invented.
3. The amount of endings need to be more prominently shown after the opening page.
4. Investigate the conversation not fully being returning to where the user left off on phones.
5. Add images of Leonardo's paintings and inventions to the conversation.

## Limitations

- Only one tester used a phone, so the phone experience was tested less than the laptop experience.
- Testers were friends and family, who might rate the app more kindly than strangers would.
- The two rounds used different versions of the app. Only P4 and P5 could test typed questions.
