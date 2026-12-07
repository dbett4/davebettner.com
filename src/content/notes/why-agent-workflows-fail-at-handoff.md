---
title: "Why agent workflows fail at handoff"
description: "What the next owner needs to know about source revisions, open decisions, delivery, and writes with a lost response."
date: '2026-11-28'
project: homebase
draft: false
---

An agent can draft a monthly report from the files in front of it. The next person has a harder job. They have to work out whether those were the right files, which decisions are still open, and what they can send or change. If the agent's session is the only place to find those answers, the next person has to reconstruct the work before they can use it.

That is one reason Homebase puts work, agent assignments, and review next to the business records they depend on. I am building it to help owners follow a commitment through review and delivery. The current workspace has those records. Agent execution and external integrations are still in development. [Homebase case study](/work/homebase/)

## Check which source reached the report

Take the example in Lockfield's verification guide. A report shows $1,240,000 in revenue and $920,000 in operating costs. The $320,000 in operating profit ties. The destination refresh can still have failed, leaving the reviewer with a perfectly consistent report built from older data. An unpublished source edit can leave a similar gap between what the preparer sees and what reached the report.

Record the source version and destination refresh with the draft. If an input changes after review, keep the earlier decision attached to the version the reviewer saw. The next owner can then identify which checks need to run again. [Workiva Agent Studio verification guide](/notes/workiva-agent-studio-verification/)

## Name the person who can make the decision

A reviewer can confirm a variance amount even when the only explanation on hand comes from a prior-period draft. Keep the verified amount and record the open question beside it. Name the owner who can approve a current explanation and say which work has to wait for their answer.

The same problem comes up in service work when the next person needs to know what a client agreed to. Keep the decision, its source, and the next action with the work record. A later session should be able to pick up the question without asking the client to settle it again. [Building Homebase around a promise](/notes/homebase-promises/)

## Record delivery as its own event

In the content package example I use for Homebase, preparation gets the files ready. Review approves a specific version. A send record shows what went out, and the recipient's ability to use it is its own check. Each event answers a different question for the person following up.

There is an analogous check inside a reporting pipeline. Lockfield's Chain handoff guide uses an example where the source extract has 1,200 rows and the destination query finds 1,150. The load can reach the next command even though the report would be incomplete. The Chain should check the destination, stop before the refresh on a mismatch, and notify the owner. [Workiva Chain handoff guide](/notes/handing-off-a-workiva-chain/)

## Read the destination before retrying a write

In my inventory walkthrough, the expected saved value is 110 units after receiving 30 and shipping 20 from an opening stock of 100. The application can save the change and lose the response. The next session should read the saved value and revision before deciding whether to retry. A real integration may also need the original request identifier or a transaction record to identify the particular write. [A successful write still needs a readback](/notes/readback-before-retry/)

I want the handoff to carry the record the next person will need to act. For a draft, that means its inputs, the version that passed review, and the decision still owed. For a sent deliverable or an uncertain write, it means evidence from the destination and the action that evidence permits.
