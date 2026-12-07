---
title: "Agent Studio, the Workiva agent builder"
description: "How Workiva Agent Studio builds custom agents, how it differs from built-in Workiva AI workflows, and what to confirm before starting a pilot."
date: '2026-12-03'
project: lockfield
draft: false
crosspost:
  publication: Lockfield
  url: https://lockfield.co/insights/workiva-agent-studio/
---

## Where does Agent Studio fit in Workiva AI?

A controller might ask Workiva AI to summarize one set of approved variance notes. That can be a chat. If a guided workflow supplied by Workiva already covers the job, such as benchmarking disclosures against peers, launch it from **Start a workflow**. Workiva says the options depend on the solutions available in your workspace and where you are in the platform.

Agent Studio is for work your team wants to define and repeat. In Workiva's example, a preparer starts from the **Flash Report** template or describes the report in plain language. Studio asks where the output should live, produces a workflow outline, and lets the builder refine the steps through chat or on a visual canvas. See [Workiva AI workflows](https://support.workiva.com/hc/en-us/articles/50808565707028-Workiva-AI-workflows) and [Workiva's Flash Report example](https://www.workiva.com/blog/build-your-own-agents-introducing-workiva-agent-studio).

## What does the builder give you?

Workiva describes predefined actions such as reading a document, pulling data, searching files, and writing content. Its [Agent Studio product page](https://www.workiva.com/platform/agent-studio) also describes grounding in curated Knowledge and rules for human input and approval. A reporting team can start with its workbook, current-period notes, and a designated draft location, then inspect which sources each step reads and when the reviewer steps in.

Keep the calculation in the existing reconciled workbook or data model. Give the agent the checked amounts, approved explanations, and source references it needs to prepare a draft. If the job is to load a monthly file, refresh a connection, or apply a fixed rule to every row, first map that work to repeatable automation such as [Workiva Chains](https://lockfield.co/insights/handing-off-a-workiva-chain/). The same reporting process can use both.

## How do you confirm access and choose the first job?

Start with the workspace where you want to test. Ask your organization admin to confirm that Workiva AI is enabled there, then confirm with your Workiva contact whether your organization has Agent Studio access and who can build and run agents. Open the builder with a representative preparer account and check which starter templates, actions, and review options appear. Confirm access, licensing, and permitted use before promising a rollout. See [Workiva AI enablement](https://support.workiva.com/hc/en-us/articles/23156178962708-Manage-Workiva-AI-enablement-and-provider-selection-for-the-organization) and the [Agent Studio product page](https://www.workiva.com/platform/agent-studio).

Choose one monthly report with an existing owner, a recent approved copy, and a reviewer who knows what should block it. Use those materials to write the first [Flash Report agent](https://lockfield.co/insights/workiva-agent-studio-flash-report/). Give the reviewer a clean run and one case where last month's data still ties after a failed refresh. Those two runs tell you whether the workflow can produce a draft and whether it can stop when the report is stale.
