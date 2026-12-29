const labels = {
  supplier: ['supplier','vendor'], number: ['invoice','invoice number','invoice no.','invoice #'],
  date: ['invoice date'], due: ['due date'], po: ['po','purchase order'],
  subtotal: ['subtotal'], tax: ['tax','sales tax'], freight: ['shipping','freight'],
  total: ['total','invoice total','grand total']
}

function cents(s) {
  const m = /^(?:USD\s*|\$)?(\d{1,12}|\d{1,3}(?:,\d{3}){1,3})(?:\.(\d{2}))?$/i.exec(s)
  return m ? Number(m[1].replaceAll(',',''))*100 + Number(m[2] || 0) : null
}

function parseInvoice(text) {
  const fields = {}, warnings = [], seen = new Set()
  for (const line of text.split(/\r?\n/)) {
    const split = line.indexOf(':')
    if (split < 0) continue
    const label = line.slice(0,split).trim().toLowerCase()
    const key = Object.keys(labels).find(k => labels[k].includes(label))
    if (!key) continue
    if (seen.has(key)) {
      delete fields[key]
      warnings.push('Ambiguous field: '+key)
      continue
    }
    seen.add(key)
    let value = line.slice(split+1).trim()
    if (['subtotal','tax','freight','total'].includes(key)) value = cents(value)
    if (['date','due'].includes(key) && (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0,10)!==value)) value=null
    if (value===null || value==='') warnings.push('Invalid field: '+key)
    else fields[key]=value
  }
  for (const k of ['supplier','number','date','total']) {
    if (!seen.has(k)) warnings.push('Missing field: '+k)
  }
  if (fields.due && fields.date && fields.due < fields.date) warnings.push('Due date precedes invoice date')
  let totalsMatch = null
  if (fields.subtotal!=null && fields.total!=null &&
      ['tax','freight'].every(k=>!seen.has(k)||fields[k]!=null)) {
    totalsMatch = fields.subtotal+(fields.tax??0)+(fields.freight??0)===fields.total
    if (!totalsMatch) warnings.push('Total differs from subtotal plus tax and freight')
  }
  return {fields, totalsMatch, warnings}
}
module.exports = {parseInvoice}
if (require.main===module) {
  try {
    const result=parseInvoice(require('node:fs').readFileSync(process.argv[2] || 0,'utf8'))
    console.log(JSON.stringify(result,null,2))
    if(result.warnings.length) process.exitCode=1
  } catch(e) { console.error(e.message); process.exitCode=2 }
}
