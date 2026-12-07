---
title: "Build a monthly flash report in Workiva Agent Studio"
description: "Set up a first Workiva Agent Studio flash report with approved spreadsheet inputs, a reusable prompt, and a finance review before release."
date: '2026-12-03'
project: lockfield
draft: false
crosspost:
  publication: Lockfield
  url: https://lockfield.co/insights/workiva-agent-studio-flash-report/
---

## Give the agent three named inputs

Use synthetic files in your first run. Start with a spreadsheet that shows the period, currency, actuals, budget, and precomputed variances. Add an approved notes sheet with a period, metric, source reference, and approval status for each explanation. The third input is a record of the source checks, including the data version, refresh status, and open exceptions. Your preparer can attach that record by hand during the pilot.

For an illustrative June report, use operating costs of $920,000 against an $880,000 budget. The spreadsheet should show $40,000 over budget. Give the agent an approved June note stating that a software renewal budgeted for July was recorded in June. A draft can cite that note as context. Assigning the full $40,000 to the renewal would require separate supporting evidence.

## Give Agent Studio a specific job

In [Workiva's published Flash Report example](https://www.workiva.com/blog/build-your-own-agents-introducing-workiva-agent-studio), you can select the **Flash Report** starter or describe the job in plain language. Studio proposes goals and steps that the builder can review and edit. The following instructions are a starting point for a manual pilot in a workspace with builder access.

> Prepare a draft monthly flash report for the period I select. Use the designated Flash Inputs sheet, Approved Drivers sheet, and verification record for that period and data version.
>
> Check that the verification record covers the selected inputs. If it shows a failed check, return the blocker and the source reference, then stop. If evidence is missing or belongs to another version, return the missing item and stop.
>
> When the checks pass, copy the actuals, budget, and precomputed variance for each material metric. Keep the units and cell references with the figures. Explain each variance only to the extent supported by a current-period approved note. Cite the note. Mark unsupported explanations "Follow-up required."
>
> Return a draft for finance review. The reviewer checks the figures, resolves follow-ups, and records the approval.

## Inspect the canvas before running it

Open the proposed steps. Confirm which files each step can read, how the workflow handles missing evidence, and where the draft goes. Workiva advertises review rules and predefined actions on the [Agent Studio product page](https://www.workiva.com/platform/agent-studio), so verify what those options do with a synthetic draft in your own workspace. Begin with output in the agent session or a dedicated test draft. If the workflow cannot enforce the stop condition, have the preparer check the verification record before starting the drafting step.

Run the first draft with the person who normally prepares the report. Then test a missing approved note and a failed destination refresh. In the first case, the reviewer should see a follow-up beside the verified figure. In the second, the workflow should report the refresh exception and end before drafting. Use the [verification guide](https://lockfield.co/insights/workiva-agent-studio-verification/) to record what passed, who reviewed it, and whether it saved time across the whole cycle.

If your workspace has Workiva AI chat while builder access is pending, you can test the draft instructions with referenced synthetic files and a manual review. That exercise checks the prompt and the inputs. Record Agent Studio behavior when you can run the workflow in the builder. See [referencing files in Workiva AI chat](https://support.workiva.com/hc/en-us/articles/28927643953172-Reference-specific-files-in-chat-with-Workiva-AI).
