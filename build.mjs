import { build } from 'esbuild'
import { readFileSync as read, writeFileSync } from 'node:fs'
const result = await build({
  entryPoints: ['src/app.jsx'],
  bundle: true,
  minify: true,
  write: false,
  target: 'es2022',
  legalComments: 'inline',
  loader: { '.svg': 'dataurl' },
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const font = ['latin', 'cyrillic']
  .map((set) => {
    const data = read(
      'node_modules/@fontsource-variable/onest/files/onest-' + set + '-wght-normal.woff2',
    ).toString('base64')
    return (
      '@font-face{font-family:Onest;font-weight:100 900;src:url(data:font/woff2;base64,' +
      data +
      ') format("woff2");' +
      (set === 'cyrillic' ? 'unicode-range:U+0400-052F,U+20BD,U+2116;' : '') +
      '}'
    )
  })
  .join('')
const licenses = ['react', 'react-dom', 'scheduler', 'lucide-react', '@fontsource-variable/onest']
  .map((p) => p + '\n' + read('node_modules/' + p + '/LICENSE', 'utf8'))
  .join('\n')
writeFileSync(
  'SplitEasy.html',
  `<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SplitEasy — Совместные расходы</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44'%3E%3Cg transform='rotate(-13 22 22)' stroke='%23181813' stroke-width='3'%3E%3Ccircle cx='22' cy='22' r='20' fill='%23ffda38'/%3E%3Cpath d='M16 14v7m11-7v7M11 25q9 15 22 0' fill='none' stroke-linecap='round'/%3E%3C/g%3E%3C/svg%3E">
<script>try{if(localStorage.getItem('se.theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>
<style>${font}${read('src/style.css', 'utf8')}</style></head>
<body><div id="root"></div><script>${result.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>
<!-- ${licenses.replaceAll('--', '- -')} --></body></html>`,
)
