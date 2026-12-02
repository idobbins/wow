# What reaches the operator

The operator works in T3 Code and reads the record in Linear (wow 12). Nothing else carries a question or an answer: no answer files, no digest, no bot in between.

## In the thread

- **A decision** is asked in a question card that stands on its own: the question, the options and the recommendation. The card can't show files, so it links to none. Card every decision the turn leaves open before it ends, without being asked: its own, and the operator's Needs input issues a call would move. Up to four questions to a card, the most unblocking first; a list of decisions in the reply is a missed card.
- **A secret** is asked for with T3's secure prompt, and goes straight into the store that will use it (wow 11). A key from a prompt can only be used by the thread that asked, so a secret for another machine is asked for from a thread on that machine.
- **Everything else** is the reply: what landed, what's running and what's waiting on whom, in numbers.

Ask only for the gates in wow 11. For anything reversible, make the call and offer a veto.

## Between threads

An ask the operator hasn't answered when the turn ends becomes a Linear issue of its own:

1. Title it as the ask, set it to Needs input, assign it to the operator, and put the options and the recommendation in its description, as the card had them.
2. Mark the work it holds up as blocked by it ([dependencies](../README.md#dependencies)).

The operator's assigned issues are the whole list of what waits on them. When the answer comes, put the operator's words in a comment on the ask, with who and when, and close it; the work it blocked is free.

Never write a secret's value in an issue or a comment. An ask for a secret names what's needed and where it will live.

## What wakes the operator

Report a failure in production the moment it's seen (wow 11). Otherwise the operator reads threads and Linear when they choose to; nothing else interrupts them.
