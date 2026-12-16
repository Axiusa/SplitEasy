import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sample, calculate, parseMoney, rub } from './src/math.mjs'

test('Поездка за город', () => {
  const { total, rows, raw, simple } = calculate(sample())
  assert.equal(total, 450000)
  assert.deepEqual(
    rows.map((p) => p.share),
    [150000, 150000, 150000],
  )
  assert.deepEqual(
    rows.map((p) => p.net),
    [150000, 0, -150000],
  )
  assert.deepEqual(
    raw.map((t) => [t.from, t.to, t.cents]),
    [
      [1, 0, 100000],
      [2, 0, 100000],
      [0, 1, 50000],
      [2, 1, 50000],
    ],
  )
  assert.deepEqual(simple, [{ from: 2, to: 0, cents: 150000 }])
})
test('Рубли и копейки', () => {
  for (const bad of [
    '',
    ' ',
    '1.000',
    '1.2.3',
    '1,',
    '0',
    '-0.01',
    '1e6',
    '2 руб',
    '1 00',
    '1000000000',
  ])
    assert.equal(parseMoney(bad), null)
  for (const good of [1, 9, 10, 101, 110, 99999, 1000000, 99999999999])
    assert.equal(parseMoney(rub(good).replace('₽', '')), good)
  assert.equal(parseMoney(' 3 000,5 '), 300050)
  assert.equal(parseMoney('0.01'), 1)
})
test('Остаток и плательщик вне группы', () => {
  const data = sample()
  data.costs = [{ payer: 2, split: [0, 1], cents: 101 }]
  assert.deepEqual(
    calculate(data).rows.map((r) => r.net),
    [-51, -50, 101],
  )
  data.costs = [{ payer: 1, split: [0, 1, 2], cents: 1 }]
  assert.deepEqual(calculate(data).simple, [{ from: 0, to: 1, cents: 1 }])
})
test('Полный взаимозачёт и пустой расчёт', () => {
  const data = sample()
  data.costs = [0, 1, 2].map((payer) => ({ payer, split: [0, 1, 2], cents: 300 }))
  assert.equal(calculate(data).simple.length, 0)
  data.costs = []
  assert.equal(calculate(data).total, 0)
  assert.deepEqual(calculate(data).simple, [])
})
test('2000 наборов. Переводы полностью закрывают долги', () => {
  let seed = 42
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647
    return seed % n
  }
  for (let i = 0; i < 2000; i++) {
    const people = Array.from({ length: rand(12) + 2 }, (_, id) => ({ id }))
    const costs = Array.from({ length: rand(21) }, () => {
      const split = people.filter(() => rand(2)).map((p) => p.id)
      return {
        payer: rand(people.length),
        split: split.length ? split : [0],
        cents: rand(100000000) + 1,
      }
    })
    const { total, rows, raw, simple } = calculate({ people, costs })
    assert.equal(
      total,
      rows.reduce((s, p) => s + p.share, 0),
    )
    assert(simple.length <= raw.length)
    for (const transfers of [raw, simple]) {
      const balances = rows.map((p) => p.net)
      for (const t of transfers) {
        assert(Number.isSafeInteger(t.cents) && t.cents > 0)
        balances[t.from] += t.cents
        balances[t.to] -= t.cents
      }
      assert(balances.every((n) => n === 0))
    }
  }
})
