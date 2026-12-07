---
title: "Designing a Wdata table for a monthly load: columns, row grain and how to keep history"
description: "How to lay out a Wdata table loaded monthly: column types, row grain, load names, mapping history, add versus replace, and checks before a report reads it."
date: '2026-11-19'
project: lockfield
draft: false
crosspost:
  publication: Lockfield
  url: https://lockfield.co/insights/wdata-table-design-for-monthly-loads/
---

Your October close is done and the trial balance export is ready to load. Someone has to decide whether it replaces September in the Wdata table, sits beside it, or goes into a new table. That is easy when the table was designed for a monthly load.

This guide covers table design. For the basics, read [what Wdata is](https://lockfield.co/insights/what-is-workiva-wdata/). If the load runs through a Chain, see [designing a Chain your team can own](https://lockfield.co/insights/handing-off-a-workiva-chain/). Lockfield's [custom Workiva solutions](https://lockfield.co/services/custom/) work includes this kind of table design.

## Fix the columns before the first load

Wdata supports Text, Integer, Decimal, Boolean, Date and Timestamp columns. When you create a table from a file, Workiva suggests types from the first data row, so check every suggestion. An account code that looks numeric may be suggested as a number. Keep codes as Text, and test one code with a leading zero to confirm it survives the upload.

Changing a loaded column's ID or type, or deleting a column, means unimporting the table's datasets first. Unimporting removes each dataset's data from the table until you import it again, so do it outside your reporting window. Names and descriptions stay editable, and a table Owner can add columns, though a dimension table needs its past uploads removed first. Settle the columns before September goes in.

| Column | Type | What it holds |
| --- | --- | --- |
| entity | Text | Legal entity or business unit code |
| period | Text | Fixed period pattern, such as 2026-10 |
| account_id | Text | Account code kept as text |
| debit | Decimal | Debit amount in reporting currency |
| credit | Decimal | Credit amount in the same currency |
| currency | Text | Currency code for the amounts |

A period such as 2026-10 is not a full date. Store it as Text in one fixed pattern, or as integer year and month columns, which Workiva's column documentation suggests for months and years. A Date column works if your model uses a period-end date. Agree the convention before loading and use it in every file.

## Define the row grain, then name the load

Use a fact table for monthly history. Workiva describes fact tables as holding information that accumulates over time, such as general-ledger data, and dimension tables as holding relational information, such as mappings. Write the row grain in one sentence before the first load. Here it is one balance per period, entity, account and currency. Add columns if your export is finer, such as a cost centre.

Period and entity identify the load, not the row. A trial balance has many accounts for one period and entity, so a key on those two columns alone would treat them as duplicates. Workiva documents Key columns, including composite keys, for dimension tables, where a Key prevents duplicates when you add datasets. We found no documented uniqueness constraint for fact tables, so check the grain with a query. Put period and entity in every row.

Name each load the same way every month, with period and entity in the file name, such as `2026-10_UK01.csv`. The name is how you find one dataset in the table, and how the Load Data to Wdata Chain template decides which dataset to replace. How a query or linked report reads several datasets depends on how it is built, so confirm in a sandbox that prior periods come through as you expect.

## Keep mapping tables as tables, and decide what a change means for history

Account mappings, entity hierarchies and period calendars change on their own schedule. Keep each as its own Wdata table, usually a dimension table with a Key, and join it to the data table in a query on shared values.

Check join-column types first, because you can only join columns of the same data type. If `account_id` is Text in the data table and Integer in the mapping table, edit one of the column types from the query's Field properties panel. Keep the right-hand column of a Left join unique, such as a dimension table's key, so the join does not return duplicate rows.

Then decide what a mapping change does to history. Test in a sandbox whether a mapping edit changes how earlier periods read. That suits a wrong mapping. It does not suit an account reorganised from this period onward when last quarter's issued report has to stay as issued. For each change, decide whether it corrects all periods or applies from a named period. If prior reports must be reproducible, add a mapping version or effective-period columns, join on them, and retain the mapping used for each issued cycle. As our own governance suggestion, name one table Owner as the mapping owner and have your Controller approve retrospective changes.

## Choose add or replace on purpose

In the table's dataset view, Add Dataset with Upload File adds a new dataset. Replace, from the menu of a selected dataset, swaps its contents. The Chain template Load Data to Wdata offers the same two choices. Chains access depends on workspace roles and permissions, and the number of Chains connections depends on your subscription.

The template matches on the complete file name, which must include `.csv` or `.tsv`. Replace needs a name that matches the dataset you are replacing. If the names differ, the Chain adds a new file. Add New needs a name not already in the table, and fails if it is in use.

So a corrected October file saved as `2026-10_UK01_v2.csv` replaces nothing. It sits beside the original, and a query that sums the whole table includes every imported dataset, so October can be counted twice. Write down which name you used last time.

The pages we reviewed describe only append or replace, not an upsert where a matching key updates the earlier row. Do not plan around one. Test a small file in a sandbox and record what happened.

## Check the load, then hold the refresh until it passes

Workiva rejects some bad loads. An import can fail on malformed records, and Workiva support documents a "No matching columns" import error, which often occurs when a source column is removed or renamed. The failed dataset is held as staged, where you can view the import error. A broken file gets caught; a wrong one still loads. The pages we reviewed describe no built-in row-count or control-total comparison, so build the check as a query.

Group by period, entity and currency. Show the row count and the sums of debit and credit. Workiva documents `COUNT`, `SUM` and `GROUP BY`. Compare each line with the approved extract, and confirm in your query editor which other clauses it supports before you add a duplicate-row check on the grain columns.

Do not rely on a net total. A balanced trial balance nets to zero, and offsetting errors keep both the row count and the net. Compare debits and credits separately, list any grain combination that appears more than once, and spot-check material balances.

*Illustrative figures.* The October file for entity UK01 should have 412 rows, debits of 1,284,650.00 and credits of 1,284,650.00. The check query shows 824 rows, with debits and credits of 2,569,300.00 each. The net is zero both times, so only the count and the separate totals reveal the double load.

A query finds a problem. The pages we reviewed do not describe a query blocking a refresh, so confirm in your workspace before relying on one. Before loading, agree who holds downstream refreshes while the checks run. In a Chain, put validation and the failure path before the connected-sheet refresh, since Chains run ordered commands and include approval events. Without a Chain, the reporting owner holds the refresh until the reviewer approves. If another schedule or user can refresh during the hold, isolate the candidate load from the reporting path, and test the failure case once. How linked content picks up a new dataset depends on how the report is connected, so confirm it in your workspace.

Also list account IDs in the data table with no match in the mapping table, so a new unmapped account shows up before it goes missing from a published schedule. For the report itself, see [tie-out review for a Workiva report](https://lockfield.co/insights/tie-out-review-for-a-workiva-report/). If a report still shows last month's numbers, the [report not updating checklist](https://lockfield.co/resources/workiva-report-not-updating/) covers the usual causes.

Set table permissions to match the job. Viewers can view and download datasets and use the table in a query. Editors can change datasets. Owners can also change the name, description, columns and permissions. Give Editor to the people who load, and keep Owner with the reporting administrator.
