import { downloadWorkbook } from '../netlify/cheat-sheet/workbook'
import { reuseAuthorized } from '../netlify/cheat-sheet/store'

if (!reuseAuthorized()) throw new Error('Vegan Cheat Sheet import is disabled')
console.log(JSON.stringify(await downloadWorkbook(), null, 2))
