---
title: "Preview before apply in Krowbar"
description: "How Krowbar ties dry-run readiness to a draft, keeps the record of each Workiva change, and gives review its own decision."
date: '2026-12-04'
project: krowbar
draft: false
---

When I stage an edit to a Workiva spreadsheet in Krowbar, I get a local draft with the proposed change and the expected result. I can inspect that draft before I touch the workbook. If I edit it after a dry run, I have to run the check again. That small inconvenience gives the reviewer a clear answer to a question that matters at apply time. Which version of the change did we check?

## Check the draft that will run

Krowbar stores the draft in SQLite and uses `wk apply --dry-run` to check readiness. For a governed reporting draft, preflight also checks the targets and file revisions, active reservations, registry coverage, prerequisites, and the kinds of expected results the workflow requires.

Editing a draft or changing its binding clears readiness. Starting a fresh dry run clears it too. Restoring the old text gives you the same words, but there may be a different binding or source revision behind them. Krowbar requires a ready result for the current draft version before it lets `wk apply` run.

## Keep the receipt with what ran

Krowbar sends native writes through `wk`. The managed reporting workflow operates within its configured sandbox scope and binds the inputs to the owning attempt. A durable writer lock keeps those applies from overlapping across service processes and restarts. To settle the attempt, Krowbar checks that the executor stopped, compares the receipt with the inputs, and reads fresh file revision observations. An uncertain outcome keeps the work reserved until someone reconciles it against Workiva.

Krowbar locks an applied draft so the inputs still match the receipt someone will read later. If you need a different change, duplicate the draft and check the new one. To reverse a verified step, use the update drawer. It runs `wk undo <journal>` for that step and keeps the undo in the journal history.

## Give the reviewer a separate decision

A Workiva receipt answers what happened during a write. A reviewer also needs to decide whether the result meets the work item's requirements. For an item with completion checks, Krowbar requires those checks to pass, its prerequisites to have current acceptance, and its required decisions to be answered. A different recorded session reviews and accepts the evidence. An edit to the requirements or evidence invalidates the acceptance that depended on it.

The same separation applies to software work. The owner of an active attempt can launch one operator-configured worker route at a time. By default, the worker runs in a bubblewrap sandbox. It can write to its isolated Git worktree and any paths the operator has listed. Its provider traffic goes through a proxy limited to the hosts declared for that route. Krowbar records the result and runs the configured checks. Promotion and acceptance stay with the operator.

The working console is private to the tailnet. Reviewer names are operator-supplied labels on that trusted network. You can try review and undo with fictional reporting data in the [public Krowbar demo](https://krowbar.app/).
