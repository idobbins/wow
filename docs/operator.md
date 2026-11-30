# What reaches the operator

The operator works in T3 Code and reads the record in Linear (wow 12). Nothing else carries a question or an answer: no answer files, no digest, no bot in between.

## In the thread

- **A decision** is asked in a question card that stands on its own: the question, the options and the recommendation. The card can't show files, so it links to none.
- **A secret** is asked for with T3's secure prompt, and goes straight into the store that will use it (wow 11). A key from a prompt can only be used by the thread that asked, so a secret for another machine is asked for from a thread on that machine.
- **Everything else** is the reply: what landed, what's running and what's waiting on whom, in numbers.

Ask only for the gates in wow 11. For anything reversible, make the call and offer a veto.

## Between threads

An ask the operator hasn't answered when the turn ends goes on the Linear issue it holds up:

1. Add the `needs-isaac` label.
2. Add one comment: the question, the options and the recommendation, as the card had them.

That label, filtered in Linear, is the whole list of what waits on the operator. When the answer comes, put the operator's words in a comment on the same issue, with who and when, and remove the label. An ask that holds up no issue yet gets an issue of its own, titled as the ask.

Never write a secret's value in an issue or a comment. An ask for a secret names what's needed and where it will live.

## What wakes the operator

Report a failure in production the moment it's seen (wow 11). Otherwise the operator reads threads and Linear when they choose to; nothing else interrupts them.
