import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const { packages } = JSON.parse(read('package-lock.json'))
const notices = []
for (const [dir, pkg] of Object.entries(packages)) {
  if (!dir || pkg.dev || !existsSync(dir)) continue
  const files = readdirSync(dir).filter(name => /^(licen[sc]e|notice)(\.|$)/i.test(name))
  const name = dir.split('node_modules/').pop()
  if (!files.length && name !== 'threejs-components') throw Error('Missing license for ' + name)
  const terms = files.map(file => read(dir + '/' + file)).join('\n')
  notices.push(name + ' ' + pkg.version + ' (' + pkg.license + ')\n' +
    (terms || 'Package metadata declares ISC. No standalone license file was supplied.'))
}
notices.push('Three.js r180 (bundled in threejs-components)\n' + read('scripts/three-LICENSE.txt'))
writeFileSync('dist/THIRD_PARTY_NOTICES.txt', notices.join('\n\n---\n\n'))
