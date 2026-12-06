// Copies public/resume.pdf to public/Eujin C. - Resume.pdf, the name visitors see when
// they save or download it. Only resume.pdf is kept in git; replace that file
// to update your résumé. Runs before every dev and build.
import fs from 'node:fs'

const from = 'public/resume.pdf'
const to = 'public/Eujin C. - Resume.pdf'
if (fs.existsSync(from)) fs.copyFileSync(from, to)
else console.warn('resume: public/resume.pdf not found')
