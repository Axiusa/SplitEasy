export function sample() {
  return {
    title: 'Поездка за город',
    people: ['Миша', 'Аня', 'Ваня'].map((name, id) => ({ id, name })),
    costs: [
      { id: 0, label: 'Домик', payer: 0, cents: 300000, split: [0, 1, 2] },
      { id: 1, label: 'Продукты', payer: 1, cents: 150000, split: [0, 1, 2] },
    ],
  }
}

export function parseMoney(value) {
  const clean = value.trim().replace(/\s+/g, ' ')
  if (!/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d{1,2})?$/.test(clean)) return null
  const [whole, part = ''] = clean.replaceAll(' ', '').split(/[.,]/)
  const n = Number(whole) * 100 + Number(part.padEnd(2, '0'))
  return n > 0 && n <= 99999999999 ? n : null
}

export function rub(n) {
  const k = Math.abs(n) % 100
  return (
    (n < 0 ? '−' : '') +
    Math.floor(Math.abs(n) / 100).toLocaleString('ru-RU') +
    (k ? ',' + String(k).padStart(2, '0') : '') +
    '\u00a0₽'
  )
}

export function calculate({ people, costs }) {
  const rows = people.map((p) => ({ ...p, paid: 0, share: 0, net: 0 }))
  const byId = new Map(rows.map((r) => [r.id, r]))
  const raw = []
  let total = 0
  for (const { payer, cents, split, label } of costs) {
    if (
      !Number.isSafeInteger(cents) ||
      cents <= 0 ||
      !split.length ||
      new Set(split).size !== split.length
    )
      throw Error('Некорректная запись')
    total += cents
    if (!Number.isSafeInteger(total)) throw Error('Превышен лимит суммы')
    byId.get(payer).paid += cents
    // Остаток достаётся первым по порядку в списке участников расхода.
    split.forEach((id, index) => {
      const part = Math.floor(cents / split.length) + Number(index < cents % split.length)
      byId.get(id).share += part
      if (id !== payer && part) raw.push({ from: id, to: payer, cents: part, label })
    })
  }
  for (const row of rows) row.net = row.paid - row.share
  // Не связываем переводами независимые группы. В каждой группе из N человек
  // жадное погашение закроет все долги не более чем за N − 1 перевод.
  const neighbors = new Map(rows.map((p) => [p.id, new Set()]))
  for (const { from, to } of raw) {
    neighbors.get(from).add(to)
    neighbors.get(to).add(from)
  }
  const visited = new Set()
  const simple = []
  for (const person of rows) {
    if (visited.has(person.id)) continue
    const balances = []
    const queue = [person.id]
    while (queue.length) {
      const id = queue.pop()
      if (visited.has(id)) continue
      visited.add(id)
      balances.push({ id, net: byId.get(id).net })
      for (const neighbor of neighbors.get(id)) queue.push(neighbor)
    }
    while (true) {
      balances.sort((a, b) => a.net - b.net || a.id - b.id)
      const debtor = balances[0],
        creditor = balances.at(-1)
      if (!debtor || debtor.net === 0) break
      const cents = Math.min(-debtor.net, creditor.net)
      debtor.net += cents
      creditor.net -= cents
      simple.push({ from: debtor.id, to: creditor.id, cents })
    }
  }
  return { total, rows, raw, simple }
}
