---
title: "How to verify a Workiva Agent Studio report"
description: "Test a Workiva Agent Studio report against stale refreshes, unpublished links, missing evidence, and unsupported explanations before you rely on it."
date: '2026-12-03'
project: lockfield
draft: false
crosspost:
  publication: Lockfield
  url: https://lockfield.co/insights/workiva-agent-studio-verification/
---

## What does a tied report prove?

Suppose the visible report shows $1,240,000 in revenue and $920,000 in operating costs. Reported operating profit ties to $320,000. If the source refresh completed but the destination failed, the report can still show internally consistent figures from the wrong data version. Hold the draft until you can show that the intended source reached the report.

Workiva's [Tie-out Assistant](https://support.workiva.com/hc/en-us/articles/50700507481364-Use-Tie-out-Assistant) performs AI-assisted matching of related figures within a document. That can help a reviewer find inconsistencies. A release decision also needs the connection status, source versions, and any unpublished links that affect the figures.

## Give the reviewer cases with known answers

- **Complete evidence.** If the figures reconcile and the refresh and source checks pass, prepare a draft for finance review.
- **Failed destination refresh.** If the visible totals tie, hold the draft anyway and identify the failed destination.
- **Unpublished source edit.** Hold the draft and identify the affected link.
- **Missing refresh record.** Mark the evidence incomplete and identify who can provide it.
- **Only a prior-period draft note.** If the figures pass, show the verified amount and flag the explanation for follow-up.

We ran eight synthetic cases through the local [Lockfield for Workiva v1.2](https://lockfield.co/workiva-plugin/) report readiness verifier. It returned the expected technical verdict on all eight, including a hold for the failed destination refresh and an incomplete result for missing lineage evidence. The verifier evaluated the supplied snapshot. Run these conditions in your Workiva workspace to check how Agent Studio obtains the evidence, handles inaccessible files, and stops the draft. The commentary case needs a separate reader check because the verifier tests the figures and supporting evidence.

## Compare the native workflow with independent checks

Run both versions against the same monthly pack. Give the native Workiva workflow the sources and any verified worksheet controls the preparer already uses. For the combined version, also provide a check record from your approved process or Lockfield's local verifier. Include the period, source version, verdict, blockers, and missing evidence. Attaching that record to the run is enough for the first pilot.

Count missed blockers, unnecessary holds, unsupported explanations, and minutes spent preparing and reviewing the draft. Stop any version that clears a known blocker, includes an unsupported material explanation, or writes outside the approved draft destination. When more than one setup passes, choose the one your finance team can run and maintain with the least work.

Keep the input references, check output, run result, and reviewer decision together for the cycle. The finance approver decides when the report can go out. See [how to build the flash report draft](https://lockfield.co/insights/workiva-agent-studio-flash-report/) for a prompt that uses this evidence.
