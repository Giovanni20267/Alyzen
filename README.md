# Alyzen Invoice Parser

Extract invoice header fields and check USD totals locally. No dependencies, network calls or API keys. Experimental, for human review.

## Try it
From the extracted folder with Node.js 20 or later run

    node parser.cjs example.txt
    node --test test.cjs

Replace example.txt with your UTF-8 text file or pipe text to standard input. The example returns total 129750 cents, totalsMatch true and no warnings. Exit codes are 0 for no warnings, 1 for review and 2 for read errors.

## Integration

    const {parseInvoice} = require('./parser.cjs')
    const report = parseInvoice(invoiceText)

Use one label and value per line separated by a colon as in example.txt. Supplier, invoice number, invoice date and total are required. Dates use YYYY-MM-DD. Amounts are unsigned USD with either zero or two decimal places. Returned amounts are integer cents. Duplicate fields are omitted. Unknown lines are ignored.

The check compares subtotal plus tax and freight to total, treating absent tax and freight as zero. A null result means no comparison was possible. A match cannot verify authenticity or approve payment. Review against the original. No OCR, PDFs, discounts, line items or currency conversion.

## Contributing
Use fictional examples only. Include a regression test with each format change. Never upload real invoices or confidential data.
