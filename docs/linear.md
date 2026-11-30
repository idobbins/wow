# The work record

Work is recorded in Linear (wow 13), read and written through the MCP server T3 gives each project. This page says which workspace a repo uses, what the structure is, and the few writes an issue needs. It follows the [Linear Method](https://linear.app/method); where this page and the Method disagree, the operator decides which one changes.

## Control planes

Two workspaces, one for work and one for everything else. A repo's `AGENTS.md` names its row.

| Workspace | Team | Repos | MCP server | Machine it's set up on |
| --- | --- | --- | --- | --- |
| `fundlaunch` | `FL` | fundlaunch-ai, prometheus | `linear-fundlaunch` | fleet |
| `fundlaunch` | `POD` | openpod | `linear-fundlaunch` | fleet |
| `idobbins` | `I7` | every personal repo | `linear-idobbins` | pop-os |

- A workspace's server is given only to that workspace's projects, so an agent in a Fund Launch repo can't see personal issues, and the reverse.
- A key is stored once per machine, by T3, from its secure prompt (wow 11). A machine without the server doesn't touch Linear: its agents are delegates, and a delegate gets its issue in its brief.
- The `fundlaunch` workspace also holds an older team, kept as a frozen archive. Nothing is read from it or added to it, and none of its labels, templates, documents or rules apply.

The line in a repo's `AGENTS.md`:

```md
Work record: Linear workspace `fundlaunch`, team `FL`, label `repo/fundlaunch-ai` (wow 13).
```

## Structure

The operator approves every team, initiative, project, milestone and label before it exists (wow 11). Propose them as a list with a recommendation.

| Linear | What it is here | Who makes it |
| --- | --- | --- |
| Initiative | A direction: what matters over months. Few. | Operator approves |
| Project | 1 to 3 weeks of issues toward one outcome, with a short brief (why, what, how) and one owner. | Operator approves |
| Milestone | A stage of a project too big to scope down. | Operator approves |
| Cycle | One week. The committed set. | Runs by itself |
| Issue | One task with a clear outcome, small enough to land in a day. | Anyone |
| Sub-issue | A piece of an issue that turned out to be more than one task. | Anyone |

States, as Linear ships them: Backlog, Todo, In Progress, In Review, Done, Canceled, Duplicate. Todo means ready. In Review means the work is on main and waits for the operator to look, not that it waits to land.

Labels, and no others without a yes:

| Label | When |
| --- | --- |
| `repo/<name>` | Always, one per issue, where a team holds more than one repo. |
| `Bug`, `Feature` | When it's one of them. |
| `needs-isaac` | The issue waits on one of the operator's gates (wow 12). |

Everything else has a field already: priority for urgency, a project for the area, a blocked-by link for a wait, a link and a quote for where feedback came from.

## An issue

- **Title:** the task, short enough to scan in a list. Not a user story.
- **Description:** optional, and only what the work needs: the outcome (wow 4), the files when known, and the check that will be red first (wow 3).
- **Feedback:** quote the person directly and link the conversation. When filing for someone else, describe the problem and let whoever builds it rewrite it as a task.
- **Decisions:** the operator's words in a comment, with who and when (wow 12).

## The writes an issue needs

1. **Start:** set the state to In Progress and link the issue to its thread in T3. Look for both before starting an issue: either means it's taken.
2. **Land:** when its commit is on main, set the state to Done and add one comment with the commit and the proof's command and output (wow 3).

A wait on another issue is a blocked-by link, added when it's found. A wait on the operator is the `needs-isaac` label. Nothing else is written as work proceeds: no status notes, no progress comments.

## Reading it

Ask for what's ready in one filtered query: the team, the current cycle, the state Todo, and the repo's label, with each issue's blocked-by links. An issue is ready when none of what blocks it is still open. Read once per plan, and again when an issue lands or fails, an answer arrives, or work comes in. Never poll.

Linear's limit is counted per person, across every machine and every key that person has, so keep the calls to the lead thread (wow 8).

## Speed

The speed issue (wow 13) takes its numbers from the repo's history, since pushes aren't in git: a commit's author date is when the work was ready, and its committer date on main is when it landed. Ready to main is the gap between them, at p50 and p90 by nearest rank. The share of commits that touch only records, budgets or rules is the overhead; it should stay near zero now that the record is outside the repo.

## History

Before Linear, each repo kept its work in `.wow/dag.jsonl`, with the operator's open items in `.wow/needs-isaac.jsonl`. Those files are frozen where they still exist, and their nodes were imported as issues that keep the old node id in their text, so a commit that says "node 1874" can still be found.
