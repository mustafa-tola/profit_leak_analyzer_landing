# Marginovia Freight Demo — Slice 1 Fixture

## Purpose

This folder is the frozen synthetic fixture for slice 1 of the freight-forwarding demo. It contains three fixed-schema CSV files and an independently calculated expected-output manifest. It is for deterministic engine and acceptance-test comparison only.

All counterparties and references are fictional. All amounts are PKR, tax-exclusive, and stored as plain PKR decimals in the CSVs. The manifest stores money as signed integer paisa strings (PKR multiplied by 100). No credits, refunds, tax, FX, advances, multi-job invoices, or multi-invoice payments are represented.

The manifest records the expected results for these files and is the comparison target for the freight implementation.

## Cutoff and run status

Analysis cutoff: `2026-11-29`.

Expected status: `PARTIAL_DATA`. The reasons are a quarantined customer mismatch, an ambiguous supplier invoice group with its referencing payments, an unknown baseline, an unknown due date, and incomplete cost coverage. Future-dated exclusion and exact-repeat suppression alone do not imply partial data.

## File set

| File | Logical data rows | Header |
|---|---:|---|
| `sample/jobs.csv` | 12 | `job_id,customer_id,job_date,direction,transport_mode,status,expected_revenue,expected_cost,revenue_complete,cost_complete,origin,destination` |
| `sample/customer_transactions.csv` | 29 | `record_id,job_id,customer_id,transaction_type,document_ref,related_invoice_ref,transaction_date,due_date,amount,charge_ref` |
| `sample/supplier_transactions.csv` | 55 | `record_id,job_id,supplier_id,transaction_type,document_ref,related_invoice_ref,transaction_date,due_date,amount,cost_category,reimbursable,charge_ref,approved_recovery_amount` |
| `sample/expected-output.json` | — | Independent golden manifest |

Total source data rows: **96** (headers excluded).

## Row-count reconciliation

| File | Accepted | Rejected | Duplicate suppressed | Future excluded | Total |
|---|---:|---:|---:|---:|---:|
| jobs.csv | 12 | 0 | 0 | 0 | 12 |
| customer_transactions.csv | 27 | 1 | 0 | 1 | 29 |
| supplier_transactions.csv | 49 | 4 | 1 | 1 | 55 |
| **Total** | **88** | **5** | **1** | **2** | **96** |

Accepted invoice counts are 14 customer invoices and 26 supplier invoices. The manifest includes every accepted invoice.

## Verified balance totals

| Measure | Paisa |
|---|---:|
| Customer invoice outstanding | `25000000` |
| Customer payment excess | `2000000` |
| Supplier invoice outstanding | `6700000` |
| Supplier payment excess | `0` |

## Findings export monetary units

In `freight_findings.csv`, the embedded `evidence_json` field serializes each
`amountPaisa` as an exact integer paisa string. For example, PKR 250,000.00
is `"25000000"`. Earlier exports placed PKR decimal strings in this field
(for example, `"250000.00"`). Consumers of those earlier files must account
for that unit difference. CSV columns explicitly labelled `_PKR`, including
`exposure_PKR`, still use two-decimal PKR strings. The CSV headers and
analysis schema version retain their existing values.

## Per-job scenario table

Amounts below are PKR. Paisa values are in the manifest.

| Job | Scenario | Expected revenue | Expected cost | Recorded revenue | Recorded cost | Recorded GP | Receivables | Payables | Comparable |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|
| FF-001 | Underbilling and excess cost | 250,000 | 200,000 | 235,000 | 217,000 | 18,000 | 35,000 | 27,000 | Yes |
| FF-002 | Normal profitable, settled | 180,000 | 120,000 | 180,000 | 120,000 | 60,000 | 0 | 0 | Yes |
| FF-003 | Negative margin | 120,000 | 90,000 | 90,000 | 150,000 | -60,000 | 0 | 0 | Yes |
| FF-004 | Fully reconciled; no finding | 100,000 | 70,000 | 100,000 | 70,000 | 30,000 | 0 | 0 | Yes |
| FF-005 | Supplier cost increase | 140,000 | 100,000 | 140,000 | 118,000 | 22,000 | 0 | 0 | Yes |
| FF-006 | Partial customer payment | 90,000 | 60,000 | 100,000 | 60,000 | 40,000 | 30,000 | 0 | Yes |
| FF-007 | Approved unbilled reimbursement | 80,000 | 60,000 | 60,000 | 60,000 | 0 | 0 | 0 | Yes |
| FF-008 | Overdue and due-today receivables | 110,000 | 80,000 | 110,000 | 80,000 | 30,000 | 110,000 | 0 | Yes |
| FF-009 | Duplicate supplier invoice candidate | 130,000 | 90,000 | 130,000 | 40,000 | 90,000 | 0 | 0 | No |
| FF-010 | Outstanding supplier payable | 160,000 | 110,000 | 160,000 | 110,000 | 50,000 | 0 | 40,000 | Yes |
| FF-011 | Missing baseline and due date | Unknown | Unknown | 75,000 | 50,000 | 25,000 | 75,000 | 0 | No |
| FF-012 | Open job with incomplete costs | 95,000 | 70,000 | 95,000 | 80,000 | 15,000 | 0 | 0 | No |

## Row-level breakdown: jobs.csv

| Row | Job | Disposition |
|---:|---|---|
| 2 | FF-001 | Accepted |
| 3 | FF-002 | Accepted |
| 4 | FF-003 | Accepted |
| 5 | FF-004 | Accepted |
| 6 | FF-005 | Accepted |
| 7 | FF-006 | Accepted |
| 8 | FF-007 | Accepted |
| 9 | FF-008 | Accepted |
| 10 | FF-009 | Accepted; incomplete cost coverage diagnostic |
| 11 | FF-010 | Accepted |
| 12 | FF-011 | Accepted; unknown baseline diagnostic |
| 13 | FF-012 | Accepted; incomplete cost coverage diagnostic |

## Row-level breakdown: customer_transactions.csv

| Row | Record | Disposition |
|---:|---|---|
| 2 | C-001-INV | Accepted invoice |
| 3 | C-001-REC | Accepted receipt |
| 4 | C-002-INV | Accepted invoice |
| 5 | C-002-REC | Accepted receipt |
| 6 | C-003-INV | Accepted invoice |
| 7 | C-003-REC | Accepted receipt |
| 8 | C-004-INV | Accepted invoice |
| 9 | C-004-REC | Accepted receipt |
| 10 | C-005-INV | Accepted invoice |
| 11 | C-005-REC-A | Accepted receipt |
| 12 | C-005-REC-B | Accepted receipt; excess-payment diagnostic |
| 13 | C-006-INV | Accepted invoice |
| 14 | C-006-REC-A | Accepted receipt |
| 15 | C-006-REC-B | Accepted receipt |
| 16 | C-007-INV-A | Accepted invoice |
| 17 | C-007-INV-B | Accepted invoice; `REC-007` reimbursement link |
| 18 | C-007-REC-A | Accepted receipt |
| 19 | C-007-REC-B | Accepted receipt |
| 20 | C-008-INV-A | Accepted invoice; overdue |
| 21 | C-008-INV-B | Accepted invoice; due today |
| 22 | C-009-INV | Accepted invoice |
| 23 | C-009-REC | Accepted receipt |
| 24 | C-010-INV | Accepted invoice |
| 25 | C-010-REC | Accepted receipt |
| 26 | C-011-INV | Accepted invoice; unknown due date |
| 27 | C-012-INV | Accepted invoice |
| 28 | C-012-REC | Accepted receipt |
| 29 | C-BAD-REF | Rejected; customer mismatch |
| 30 | C-FUT-REC | Excluded; future date |

## Row-level breakdown: supplier_transactions.csv

| Row | Record | Disposition |
|---:|---|---|
| 2 | S-001-A | Accepted invoice |
| 3 | S-001-B | Accepted invoice |
| 4 | S-001-C | Accepted invoice; partially paid |
| 5 | S-001-D | Accepted invoice; unpaid |
| 6 | S-001-E | Accepted invoice; unpaid |
| 7 | P-001-A | Accepted payment |
| 8 | P-001-B | Accepted payment |
| 9 | P-001-C | Accepted payment |
| 10 | S-002-A | Accepted invoice |
| 11 | S-002-B | Accepted invoice |
| 12 | P-002-A | Accepted payment |
| 13 | P-002-B | Accepted payment |
| 14 | S-003-A | Accepted invoice |
| 15 | S-003-B | Accepted invoice |
| 16 | P-003-A | Accepted payment |
| 17 | P-003-B | Accepted payment |
| 18 | S-004-A | Accepted invoice; paisa rounding case |
| 19 | S-004-B | Accepted invoice; paisa rounding case |
| 20 | P-004-A | Accepted payment |
| 21 | P-004-B | Accepted payment |
| 22 | S-004-A | Duplicate suppressed; exact repeat of row 18 |
| 23 | S-005-A | Accepted invoice |
| 24 | S-005-B | Accepted invoice |
| 25 | P-005-A | Accepted payment |
| 26 | P-005-B | Accepted payment |
| 27 | S-006-A | Accepted invoice |
| 28 | S-006-B | Accepted invoice |
| 29 | P-006-A | Accepted payment |
| 30 | P-006-B | Accepted payment |
| 31 | S-007-A | Accepted invoice |
| 32 | S-007-B | Accepted reimbursable invoice; `REC-007` link |
| 33 | P-007-A | Accepted payment |
| 34 | P-007-B | Accepted payment |
| 35 | S-008-A | Accepted invoice |
| 36 | S-008-B | Accepted invoice |
| 37 | P-008-A | Accepted payment |
| 38 | P-008-B | Accepted payment |
| 39 | S-009-CLEAN | Accepted invoice |
| 40 | S-009-DUP-A | Rejected; ambiguous invoice candidate |
| 41 | S-009-DUP-B | Rejected; ambiguous invoice candidate |
| 42 | P-009-CLEAN | Accepted payment |
| 43 | P-009-DUP-A | Rejected; references ambiguous invoice |
| 44 | P-009-DUP-B | Rejected; references ambiguous invoice |
| 45 | S-010-A | Accepted invoice |
| 46 | S-010-B | Accepted invoice; unpaid |
| 47 | P-010-A | Accepted payment |
| 48 | S-011-A | Accepted invoice |
| 49 | S-011-B | Accepted invoice |
| 50 | P-011-A | Accepted payment |
| 51 | P-011-B | Accepted payment |
| 52 | S-012-A | Accepted invoice |
| 53 | S-012-B | Accepted invoice |
| 54 | P-012-A | Accepted payment |
| 55 | P-012-B | Accepted payment |
| 56 | S-FUT | Excluded; future date |

## Fingerprint grammar

1. Exclude headers. Include all data rows before suppression or exclusion.
2. Trim every field and keep header order.
3. Use file order: `jobs.csv`, `customer_transactions.csv`, `supplier_transactions.csv`.
4. Build each row string as `[fileName, ...fields].join(U+001F)`.
5. Sort rows by code-unit order within each file.
6. Build the preimage as `[schemaVersion, ruleVersion, cutoff, sourceDataRowCount, ...sortedRows].join('\n')`.
7. Hash the UTF-8 bytes with FNV-1a 64: offset `0xcbf29ce484222325n`, prime `0x100000001b3n`, 64-bit mask.
8. Output `fnv1a64:<16 lowercase hex>`.

Test vector: `hello` hashes to `a430d84680aabd0b`.

Computed fingerprint: `fnv1a64:486cb30005d16ca1`.

## Acceptance-control coverage

| Source | Cases |
|---|---|
| Fixture | AT-02, AT-05, AT-06, AT-07, AT-08, AT-09, AT-10, AT-11, AT-12 blank-baseline half, AT-13, AT-14, AT-15, AT-16, AT-17, AT-18, AT-22, AT-23 |
| plannedMutationTests | AT-03, AT-04, AT-12 known-zero half, AT-20, AT-21 |
| Later slices | AT-01, AT-19, AT-24 |

The fixture supplies positive controls and the in-data edge cases, including a leading `=` origin for export-safety review. The plannedMutationTests cases are not represented in the delivered sample. Later slices cover industry/regression, authenticated server access, and UI presentation/accessibility controls.
