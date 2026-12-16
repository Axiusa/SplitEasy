import { useState } from 'react'
import { Pencil, Trash2, ArrowRight, RotateCcw, Search, ReceiptText } from 'lucide-react'
import { Avatar } from './Faces.jsx'
import { sample, calculate, rub } from './math.mjs'

export const storageKey = 'splitEasy.library.v2'

function valid(data) {
  if (
    !data?.people?.length ||
    !data.people.every((p) => typeof p.name === 'string') ||
    typeof data.title !== 'string' ||
    !data.costs.every((c) => typeof c.label === 'string')
  )
    return false
  calculate(data)
  return true
}

export function readLibrary() {
  try {
    const lib = JSON.parse(localStorage.getItem(storageKey))
    if (lib && Array.isArray(lib.items) && lib.items.every(valid)) return lib
    const old = JSON.parse(localStorage.getItem('splitEasy.local.v1'))
    if (valid(old)) return { active: 1, items: [{ ...old, id: 1 }] }
  } catch {}
  return { active: 1, items: [{ ...sample(), id: 1 }] }
}

export function libraryUpdate(lib, action, next, id) {
  if (action === 'remove') {
    const items = lib.items.filter((item) => item.id !== id)
    return { items, active: id === lib.active ? (items[0]?.id ?? null) : lib.active }
  }
  if (action === 'reset') {
    const existing = lib.items.find(
      ({ id, ...data }) => JSON.stringify(data) === JSON.stringify(next),
    )
    if (existing) return { ...lib, active: existing.id }
  }
  if (action === 'new' || action === 'reset') {
    const newId = lib.items.reduce((n, item) => Math.max(n, item.id + 1), 1)
    return { active: newId, items: [{ ...next, id: newId }, ...lib.items] }
  }
  return { ...lib, items: lib.items.map((item) => (item.id === id ? { ...next, id } : item)) }
}

function count(n) {
  return (
    n +
    ' ' +
    (n % 100 >= 11 && n % 100 <= 14
      ? 'расходов'
      : n % 10 === 1
        ? 'расход'
        : n % 10 >= 2 && n % 10 <= 4
          ? 'расхода'
          : 'расходов')
  )
}

export function Library({ lib, select, open, saved }) {
  const [query, setQuery] = useState('')
  const filtered = lib.items.filter((item) =>
    [item.title, ...item.people.map((p) => p.name)].some((t) =>
      t.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  )
  return (
    <section className="library">
      <div className="titlebar">
        <h1>Мои расчёты</h1>
        <button className="restore" onClick={() => open({ type: 'reset' })}>
          <RotateCcw size={17} />
          Вернуть пример
        </button>
      </div>
      {(lib.items.length > 4 || query) && (
        <label className="lookup">
          <Search size={19} />
          <input
            aria-label="Поиск расчётов"
            type="search"
            placeholder="По названию или участнику"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      )}
      <div className="records">
        {filtered.map((item) => {
          const { title, people, costs, id } = item
          return (
            <article className="record" key={id}>
              <button
                className="choose"
                onClick={() => select(id)}
                aria-label={'Открыть расчёт «' + title + '»'}
              >
                <span className="stack">
                  {people.slice(0, 3).map((p) => (
                    <Avatar p={p} key={p.id} />
                  ))}
                </span>
                <span className="recordInfo">
                  <strong>
                    {title}
                    {lib.active === id && <em>Текущий</em>}
                  </strong>
                  <span>{people.map((p) => p.name).join(', ')}</span>
                </span>
                <span className="recordSum">
                  <b>{rub(costs.reduce((sum, c) => sum + c.cents, 0))}</b>
                  <span>{count(costs.length)}</span>
                </span>
                <ArrowRight className="go" size={21} />
              </button>
              <div className="tools">
                <button
                  className="icon"
                  title="Переименовать"
                  aria-label={'Переименовать «' + title + '»'}
                  onClick={() => open({ type: 'title', item })}
                >
                  <Pencil size={17} />
                </button>
                <button
                  className="icon danger"
                  title="Удалить расчёт"
                  aria-label={'Удалить расчёт «' + title + '»'}
                  onClick={() => open({ type: 'remove', item })}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          )
        })}
        {!filtered.length && (
          <div className="empty">
            <ReceiptText size={34} />
            {lib.items.length ? 'По запросу ничего не найдено' : 'Здесь пока нет расчётов'}
            {!lib.items.length && (
              <button className="primary" onClick={() => open({ type: 'new' })}>
                Создать первый расчёт
              </button>
            )}
          </div>
        )}
      </div>
      {saved && <p className="note">Расчёты хранятся только в этом браузере.</p>}
    </section>
  )
}
