import { useState, useRef, useEffect } from 'react'
import { X, Trash2, UserRoundPlus } from 'lucide-react'
import { rub, parseMoney, sample } from './math.mjs'

const nextId = (items) => items.reduce((id, p) => Math.max(id, p.id + 1), 0)
const clean = (s) => s.trim().replace(/\s+/g, ' ')

export function Dialog({ data, dialog, open, commit }) {
  const { type, cost, text } = dialog
  const fresh = type === 'new',
    editing = type === 'cost' && !!cost
  const [people, setPeople] = useState(
    fresh
      ? [
          { id: 0, name: '' },
          { id: 1, name: '' },
        ]
      : data.people,
  )
  const [title, setTitle] = useState(fresh ? '' : data.title)
  const [label, setLabel] = useState(cost?.label || '')
  const [amount, setAmount] = useState(cost ? String(cost.cents / 100).replace('.', ',') : '')
  const [payer, setPayer] = useState(cost?.payer ?? people[0].id)
  const [split, setSplit] = useState(cost?.split || people.map((p) => p.id))
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const ref = useRef(null)
  const cents = parseMoney(amount)
  const close = () => open(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    el.querySelector('input,textarea')?.focus()
    return () => el.close()
  }, [])
  const heads = {
    people: 'Участники',
    title: 'Название расчёта',
    new: 'Новый расчёт',
    cost: editing ? 'Изменить расход' : 'Добавить расход',
    reset: 'Вернуть пример?',
    remove: 'Удалить расчёт?',
    copy: 'Скопируй расчёт',
  }
  const actions = {
    new: 'Создать расчёт',
    cost: editing ? 'Сохранить' : 'Добавить расход',
    reset: 'Вернуть пример',
    remove: 'Удалить',
  }
  function submit(e) {
    e.preventDefault()
    if (type === 'reset') return commit(sample(), 'Пример восстановлен')
    if (type === 'remove') return commit(null, 'Расчёт удалён')
    if (type === 'cost') {
      if (deleting)
        return commit(
          { ...data, costs: data.costs.filter((c) => c.id !== cost.id) },
          'Расход удалён',
        )
      if (!clean(label)) return setError('Укажи название расхода.')
      if (!cents)
        return setError(
          'Введи сумму от 0,01 до 999 999 999,99 ₽. После запятой допустимы две цифры.',
        )
      if (!split.length) return setError('Выбери хотя бы одного участника.')
      const updated = {
        id: cost?.id ?? nextId(data.costs),
        label: clean(label),
        cents,
        payer,
        split: people.map((p) => p.id).filter((id) => split.includes(id)),
      }
      const costs = editing
        ? data.costs.map((c) => (c.id === cost.id ? updated : c))
        : [...data.costs, updated]
      if (!Number.isSafeInteger(costs.reduce((sum, c) => sum + c.cents, 0)))
        return setError('Общая сумма слишком велика.')
      return commit({ ...data, costs }, editing ? 'Изменения сохранены' : 'Расход добавлен')
    }
    if (!clean(title)) return setError('Укажи название расчёта.')
    if (type === 'title') return commit({ ...data, title: clean(title) }, 'Название изменено')
    const normalized = people.map((p) => ({ ...p, name: clean(p.name) }))
    if (normalized.some((p) => !p.name))
      return setError('Заполни все имена или удали лишнюю строку.')
    if (new Set(normalized.map((p) => p.name.toLowerCase())).size !== people.length)
      return setError('Имена должны различаться.')
    return commit(
      { title: clean(title), people: normalized, costs: fresh ? [] : data.costs },
      fresh ? 'Новый расчёт создан' : 'Участники сохранены',
    )
  }
  const all = split.length === people.length
  const locked = (id) => !fresh && data.costs.some((c) => c.payer === id || c.split.includes(id))
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalHeading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <form onSubmit={submit} onChange={() => setError('')}>
        <div className="head">
          <h2 id="modalHeading">{deleting ? 'Удалить расход?' : heads[type]}</h2>
          <button className="icon" type="button" aria-label="Закрыть" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {type === 'copy' && (
          <>
            <p>Браузер ограничил доступ к буферу обмена. Выдели и скопируй текст вручную.</p>
            <textarea readOnly value={text} onFocus={(e) => e.target.select()} />
          </>
        )}
        {type === 'reset' && (
          <p>
            Откроется «Поездка за город» с исходными расходами. Все твои расчёты останутся в списке.
          </p>
        )}
        {deleting && (
          <p>
            «{cost.label}» на сумму {rub(cost.cents)} исчезнет из расчёта. Балансы обновятся.
          </p>
        )}
        {type === 'remove' && (
          <p>
            Расчёт «{data.title}» и все его расходы будут удалены. Отменить это действие нельзя.
          </p>
        )}
        {(fresh || type === 'title') && (
          <label>
            Название расчёта
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={54}
              placeholder="Например, выходные в Казани"
            />
          </label>
        )}
        {(type === 'people' || fresh) && (
          <>
            {type === 'people' && data.costs.length > 0 && (
              <p>
                Новые участники не входят в старые расходы автоматически. Чтобы убрать человека из
                расчёта, сначала исключи его из связанных расходов.
              </p>
            )}
            <strong>Имена участников</strong>
            {people.map((p, i) => (
              <div className="editPerson" key={p.id}>
                <input
                  aria-label={'Участник ' + (i + 1)}
                  value={p.name}
                  placeholder={'Участник ' + (i + 1)}
                  maxLength={24}
                  onChange={(e) =>
                    setPeople(
                      people.map((row) => (row === p ? { ...row, name: e.target.value } : row)),
                    )
                  }
                />
                <button
                  type="button"
                  className="icon danger"
                  disabled={people.length <= 2 || locked(p.id)}
                  title={
                    locked(p.id)
                      ? 'Участвует в расходах'
                      : people.length <= 2
                        ? 'Нужно хотя бы два участника'
                        : 'Удалить участника'
                  }
                  aria-label={'Удалить участника ' + (i + 1)}
                  onClick={() => {
                    setPeople(people.filter((row) => row !== p))
                    setError('')
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            <button
              className="link"
              type="button"
              onClick={() => {
                setPeople([...people, { id: nextId(people), name: '' }])
                requestAnimationFrame(() =>
                  Array.from(ref.current?.querySelectorAll('.editPerson input') || [])
                    .at(-1)
                    ?.focus(),
                )
              }}
            >
              <UserRoundPlus />
              Добавить участника
            </button>
          </>
        )}
        {type === 'cost' && !deleting && (
          <>
            <label>
              Название расхода
              <input
                maxLength={64}
                placeholder="Например, такси"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
            </label>
            <label>
              Сумма, ₽
              <input
                inputMode="decimal"
                maxLength={18}
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label>
              Кто заплатил
              <select value={payer} onChange={(e) => setPayer(Number(e.target.value))}>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="head">
              <strong>Между кем делим</strong>
              <button
                className="link"
                type="button"
                onClick={() => {
                  setError('')
                  setSplit(all ? [] : people.map((p) => p.id))
                }}
              >
                {all ? 'Снять все' : 'Выбрать всех'}
              </button>
            </div>
            <div className="checks">
              {people.map((p) => (
                <label key={p.id}>
                  <input
                    type="checkbox"
                    checked={split.includes(p.id)}
                    onChange={(e) =>
                      setSplit(
                        e.target.checked ? [...split, p.id] : split.filter((id) => id !== p.id),
                      )
                    }
                  />
                  {p.name}
                </label>
              ))}
            </div>
            {cents && !!split.length && (
              <p>
                На человека {rub(Math.floor(cents / split.length))}
                {cents % split.length
                  ? '. Остаток (' +
                    (cents % split.length) +
                    ' коп.) распределим по копейке с начала списка.'
                  : ''}
              </p>
            )}
          </>
        )}
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        {type !== 'copy' && (
          <div className="actions">
            {editing && !deleting && (
              <button
                className="icon danger"
                type="button"
                aria-label="Удалить расход"
                title="Удалить расход"
                onClick={() => {
                  setError('')
                  setDeleting(true)
                }}
              >
                <Trash2 />
              </button>
            )}
            <button
              type="button"
              className="outline"
              onClick={deleting ? () => setDeleting(false) : close}
            >
              Отмена
            </button>
            <button className={deleting || type === 'remove' ? 'red' : 'primary'} type="submit">
              {deleting ? 'Удалить' : actions[type] || 'Сохранить'}
            </button>
          </div>
        )}
      </form>
    </dialog>
  )
}
