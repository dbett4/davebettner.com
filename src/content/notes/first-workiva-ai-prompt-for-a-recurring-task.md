---
title: "A first Workiva AI task for a recurring report: inputs, instructions and a review test"
description: "Pick one recurring reporting task for Workiva AI, write its inputs and instruction, and set the test a reviewer runs before output enters the report."
date: '2026-11-14'
project: lockfield
draft: false
crosspost:
  publication: Lockfield
  url: https://lockfield.co/insights/first-workiva-ai-prompt-for-a-recurring-task/
---

You have been asked to try Workiva AI on something your team already does every period, and nobody has said which task. Pick it before you write a single prompt, because the choice decides whether the review is a short check or a rewrite.

This guide covers the steps before and after the prompt. For what Workiva AI does and how to prepare your workspace, read [Workiva AI: what it does and how to prepare](https://lockfield.co/insights/workiva-ai-guide/). For what to look for once output exists, read [Reviewing Workiva AI output before it reaches a report](https://lockfield.co/insights/reviewing-workiva-ai-output/). For help scoping a first task, see Lockfield's [Workiva AI service](https://lockfield.co/services/workiva-ai/).

## Pick a task that has a known good answer

A good first task repeats on a schedule, so you get a second and third run to compare. It starts from the same inputs each time, such as one table or one set of notes. The output is short, a paragraph or a few sentences. A reviewer can check every statement against a source in a few minutes, and a rejected draft costs a few minutes and puts no deadline at risk.

Variance commentary drafted from a table fits all of these. So does a summary of the test results a control owner has already recorded. Workiva's [AI FAQ](https://support.workiva.com/hc/en-us/articles/28814781172116-Workiva-AI-FAQ) lists Risk and Controls Intelligence for GRC work. Whether you can use Workiva AI at all depends on the signed Workiva AI Terms of Use and your Org Admin's workspace, user and model-provider settings, so confirm that with your administrator.

Leave out anything where the answer is a judgement. Whether a disclosure is required, how an estimate is described, and what a policy means are decisions for your Controller, control owner or counsel. Workiva AI can draft around them, but the decision stays with your team.

## Write the inputs down before the instruction

Workiva's documentation for [Workiva AI for documents](https://support.workiva.com/hc/en-us/articles/37495611606548-Use-Workiva-AI-s-intelligent-companion-in-documents) describes adding workspace files for reference, and [Intro to Workiva AI](https://support.workiva.com/hc/en-us/articles/19163862687764-Intro-to-Workiva-AI) says the AI can understand the context of your work. How much a given prompt picks up depends on what you attach, so confirm where it runs in your workspace. Either way, name the approved inputs on the task card and have the reviewer check which sources and periods the draft used. Do not rely on ambient context to choose the right source.

For each input, record four things: what it is, where it comes from, who owns it, and the as-of date. For variance commentary the list might be the variance table, the owner's notes on known causes, and last period's approved commentary for tone. If an input changes after the draft is generated, the draft is stale. The task card should say who tells the reviewer.

Keep the inputs small. Every extra input is another place for the draft to pick up a statement the reviewer has to trace.

## Write the instruction as a task card

Keep the task, inputs, approved instruction and review test together on a one-page card in your close documentation, not in the prompt box. Workiva's [prompt advisor](https://support.workiva.com/hc/en-us/articles/28927789354516-Use-the-Workiva-AI-Prompt-Library) offers ready-to-use prompts with bracketed gaps you fill in and customize, and [Agent Studio](https://www.workiva.com/platform/agent-studio) is described for building workflow agents. The prompt advisor depends on the AI Terms of Use and Org Admin settings; for Agent Studio, ask Workiva or your administrator. A ready-made prompt can start the instruction, but you still need the inputs, the constraints and the test.

1. **Task and reader.** One sentence stating what is being drafted, for which report section, and for whom.
2. **Inputs.** The list from the previous section, with owners and as-of dates.
3. **Instruction.** The text you paste into the prompt. Say what to write, how long, and which sources to use.
4. **Must not change.** The figures, wording and structure the output is not allowed to alter, detailed below.
5. **Review test.** The checks the reviewer runs and what counts as a pass.
6. **Owner.** The named person who runs the task and the named person who reviews it.

Here is an instruction for the variance example. *Illustrative figures, in USD thousands.*

> Using only the table and notes below, write two sentences for each line whose stated percentage change from Q2 2026 to Q3 2026 is greater than 5% in absolute value, including increases and decreases. Omit lines at exactly 5% or below. Use the percentages supplied; do not recalculate them. Copy amounts, signs, units and period labels exactly. State a cause only when the Q3 notes give one; otherwise write that the cause is not provided.
>
> Revenue: 4,200 vs 3,900 (+7.7%). Note: new contract started in month two.
> Cost of sales: 880 vs 1,000 (-12.0%). No note.
> Operating expenses: 1,150 vs 1,100 (+4.5%). No note.
> Other income: 210 vs 200 (+5.0%). No note.

The four lines are chosen to test the rule. Revenue should be written up with its cause. Cost of sales is a large decrease and should be written up with the cause marked as not provided. Operating expenses and other income sit under and exactly on the threshold and should be left out. If your policy treats exactly 5% as in scope, change the instruction to "at least 5%" and use that wording everywhere on the card. Run these cases as the card's first acceptance test.

## Decide what the output must not change

Workiva states that its AI does not alter your documents without your direct involvement and explicit approval in [Workiva's approach to AI](https://support.workiva.com/hc/en-us/articles/28747732094356-Workiva-s-approach-to-AI). That protects your existing text, but it does not tell you the new text is right. The [AI FAQ](https://support.workiva.com/hc/en-us/articles/28814781172116-Workiva-AI-FAQ) warns that output can be inaccurate, and we found no documented promise that figures in a response match your source. Treat "must not change" as something the reviewer tests.

Write it as a short list on the card: every figure matches the table to the digit, units and signs are as in the table, the heading and section structure are untouched, and no cause appears that is not in the notes.

For a first task, generate into an empty paragraph. Workiva's [quick edits](https://support.workiva.com/hc/en-us/articles/39741623316756-Use-quick-edits-for-documents) let you click the Workiva AI icon in the margin of an empty section and enter a prompt. Nothing already approved is being rewritten, so the only question is whether the new text passes.

## Run the review test before you insert

Quick edits show the response with Insert, Copy and Refine options, and Insert places the text at your cursor. The exact layout can differ as the interface changes. The test happens before you choose Insert, and the reviewer should be someone other than the person who wrote the prompt.

The reviewer compares every figure in the draft with the source table and finds each stated cause in the notes. A cause that is not there fails the draft. The reviewer also checks the length, the lines covered and the lines left out, and confirms the cursor is in the right section before inserting.

If the draft fails, use Refine or edit the instruction, then run the full test again. Do not patch a failed draft by hand and skip the test.

Passing the wording test does not keep the figures current. Workiva does not describe inserted AI text as linked, so check whether each figure in it is linked to a source. After the wording passes, use your report's approved source links for recurring figures instead of leaving AI-copied numbers as typed text. If your team keeps a typed figure on purpose, record it as an exception and include it in every later source-change review. [A tie-out review](https://lockfield.co/insights/tie-out-review-for-a-workiva-report/) covers the numbers elsewhere in the report, and the section then goes through your normal review.

Run the first cycle alongside your manual draft. When the two agree on figures and causes for a full close, the task card is ready for the next period. Keep the reviewer's result with the card in your own close file.

## Check access and settings before the first cycle

Workiva AI is available to customers who have signed the Workiva AI Terms of Use, as described in [Intro to Workiva AI](https://support.workiva.com/hc/en-us/articles/19163862687764-Intro-to-Workiva-AI). Org Admins can restrict AI to specific workspaces and users, or turn it off for the whole organization. See [Manage Workiva AI enablement](https://support.workiva.com/hc/en-us/articles/23156178962708-Manage-Workiva-AI-enablement-and-provider-selection-for-the-organization). Workiva's FAQ says users cannot generate responses from documents they are not authorized to access. Check that both the person running the task and the reviewer can see the sections involved.

Workiva also states that customer data is not used to train large language models. The same FAQ advises against entering sensitive customer data, so whether a given input may go into a prompt is a decision for your data owner and your reporting administrator. Get that approval for each input on the card before the first run.
