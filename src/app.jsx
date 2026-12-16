import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Plus,
  Pencil,
  FolderOpen,
  ArrowLeft,
  ChevronDown,
  ArrowRight,
  Check,
  Copy,
  ReceiptText,
  ShoppingBasket,
  House,
  Car,
  Utensils,
  CircleHelp,
  CheckCheck,
  Sun,
  Moon,
  UsersRound,
  UserRoundPlus,
} from 'lucide-react'
import { calculate, rub, sample } from './math.mjs'
import { Dialog } from './dialogs.jsx'
import { Avatar, Mark } from './Faces.jsx'
import Runner from './Runner.jsx'

import { Library, readLibrary, storageKey, libraryUpdate } from './library.jsx'
function plural(n, one, few, many) {
  return n % 100 >= 11 && n % 100 <= 14
    ? many
    : n % 10 === 1
      ? one
      : n % 10 >= 2 && n % 10 <= 4
        ? few
        : many
}
function Category({ label }) {
  const [Icon, kind] = /дом|отель|жиль|дач|аренд|квартир/i.test(label)
    ? [House, 'home']
    : /продукт|магазин|покуп/i.test(label)
      ? [ShoppingBasket, 'food']
      : /такси|дорог|бензин|авто/i.test(label)
        ? [Car, 'ride']
        : /ед[ау]|кафе|ужин|обед|пицц/i.test(label)
          ? [Utensils, 'food']
          : [ReceiptText, 'misc']
  return (
    <span className={'category ' + kind}>
      {kind === 'home' ? (
        <svg
          viewBox="0 0 42 42"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
          fill="#fffdf3"
          aria-hidden="true"
        >
          <path d="M27 7h6v12h-6zM7 20 21 7l14 13v16H7Z" />
          <path d="M3 19 21 4l18 15-3 4L21 11 6 23Z" fill="#fb794c" />
          <path d="M13 25h8v11h-8z" fill="#171814" />
          <path d="M26 23h5v6h-5z" fill="#ffdb39" />
        </svg>
      ) : kind === 'food' ? (
        <svg
          viewBox="0 0 42 42"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="#fffdf3"
          aria-hidden="true"
        >
          <path d="M5 18h32l-4 18H9Z" />
          <path d="M3 15h36v6H3Z" fill="#ffdb39" />
          <path d="m11 17 7-12m13 12L24 5M14 26l1 5m6-5v5m7-5-1 5" />
        </svg>
      ) : (
        <Icon size={24} />
      )}
    </span>
  )
}
function App() {
  const [lib, setLib] = useState(readLibrary)
  const [listing, setListing] = useState(() => location.hash === '#list')
  const inList = listing || !lib.items.length
  const data = lib.items.find((item) => item.id === lib.active) ?? lib.items[0] ?? sample()
  const [saved, setSaved] = useState(true)
  const [dialog, open] = useState(null)
  const [simplified, setSimple] = useState(true)
  const [toast, setToast] = useState('')
  const timer = useRef()
  const { title, people, costs } = data
  const { total, rows, raw, simple } = calculate(data)
  const find = (id) => people.find((p) => p.id === id)
  const n = people.length,
    equal = rows.every((r) => r.share === rows[0].share)
  const list = simplified ? simple : raw
  useEffect(() => {
    try {
      const json = JSON.stringify(lib)
      if (localStorage.getItem(storageKey) !== json) localStorage.setItem(storageKey, json)
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [lib])
  useEffect(() => {
    const onHash = () => setListing(location.hash === '#list')
    const sync = (e) => {
      if (e.key === storageKey && e.newValue) {
        const updated = readLibrary()
        setLib(updated)
        open(null)
      }
    }
    window.addEventListener('hashchange', onHash)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('storage', sync)
    }
  }, [])
  function navigate(showList) {
    clearTimeout(exitTimer.current)
    setToast('')
    setLeaving(false)
    setListing(showList)
    location.hash = showList ? 'list' : ''
    window.scrollTo(0, 0)
  }
  function select(id) {
    setLib({ ...lib, active: id })
    setMotion(false)
    setSimple(true)
    navigate(false)
  }
  function tell(message) {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 2400)
  }
  function commit(next, message) {
    setMotion(false)
    setLib(libraryUpdate(lib, dialog.type, next, dialog.item?.id ?? data.id))
    if (dialog.type === 'new' || dialog.type === 'reset') navigate(false)
    open(null)
    setSimple(true)
    tell(message)
  }
  async function copy() {
    const text = [
      title,
      'Всего — ' + rub(total),
      simplified ? 'После упрощения' : 'По расходам',
      ...list.map(
        (t) =>
          find(t.from).name +
          ' → ' +
          find(t.to).name +
          ' — ' +
          rub(t.cents) +
          (t.label ? ' (' + t.label + ')' : ''),
      ),
    ].join('\n')
    try {
      await navigator.clipboard.writeText(text)
      tell('Расчёт скопирован')
    } catch {
      open({ type: 'copy', text })
    }
  }

  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem('se.theme') === 'dark'
    } catch {
      return false
    }
  })
  const [motion, setMotion] = useState(false)
  const transferBox = useRef(null)
  const lastHeight = useRef(0)
  const [leaving, setLeaving] = useState(false)
  const exitTimer = useRef()
  useEffect(
    () => () => {
      clearTimeout(exitTimer.current)
      clearTimeout(timer.current)
    },
    [],
  )
  useLayoutEffect(() => {
    const el = transferBox.current
    if (lastHeight.current && el) {
      const delta = lastHeight.current - el.offsetHeight
      if (Math.abs(delta) < 520) {
        const sheet = el.closest('.sheet')
        const fill = sheet.querySelector('.fill')
        if (delta > 0)
          fill.animate([{ transform: 'scaleY(' + (delta + 1) + ')' }, { transform: 'scaleY(1)' }], {
            duration: 280,
            easing: 'cubic-bezier(.22,1,.36,1)',
          })
        for (const selector of ['.tear', '.balance']) {
          el.closest('.sheet')
            .querySelector(selector)
            .animate(
              [{ transform: 'translateY(' + delta + 'px)' }, { transform: 'translateY(0px)' }],
              { duration: 280, easing: 'cubic-bezier(.22,1,.36,1)' },
            )
        }
      }
    }
    lastHeight.current = 0
  }, [simplified])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try {
      localStorage.setItem('se.theme', dark ? 'dark' : 'light')
    } catch {}
  }, [dark])
  function showMode(s, e) {
    clearTimeout(exitTimer.current)
    setLeaving(false)
    if (s === simplified) return
    const play = e.detail > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const switchNow = () => {
      if (play) lastHeight.current = transferBox.current.offsetHeight
      setMotion(play)
      setLeaving(false)
      setSimple(s)
    }
    if (play && s && raw.length > simple.length && raw.length <= 8) {
      setLeaving(true)
      exitTimer.current = setTimeout(switchNow, 145)
    } else switchNow()
  }
  const editUsers = () => open({ type: 'people' })
  return (
    <>
      <header>
        <div className="wrap bar">
          <Mark />
          <nav>
            {lib.items.length > 0 && (
              <button className="allBills" onClick={() => navigate(!inList)}>
                {inList ? (
                  <>
                    <ArrowLeft size={17} />К расчёту
                  </>
                ) : (
                  <>
                    <FolderOpen size={18} />
                    <span>Мои расчёты</span>
                    <small>{lib.items.length}</small>
                  </>
                )}
              </button>
            )}
            <button
              className="outline"
              title="Новый расчёт"
              aria-label="Новый расчёт"
              onClick={() => open({ type: 'new' })}
            >
              <Plus size={19} />
              <span>Новый расчёт</span>
            </button>
            <button
              className="theme icon"
              title={dark ? 'Светлая тема' : 'Тёмная тема'}
              aria-label={dark ? 'Светлая тема' : 'Тёмная тема'}
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap">
        {!saved && (
          <p role="alert" className="error">
            Не удалось сохранить расчёты. После закрытия вкладки изменения могут пропасть.
          </p>
        )}
        {inList ? (
          <Library {...{ lib, select, open, saved }} />
        ) : (
          <div key={data.id}>
            <div className="titlebar">
              <h1>
                {title}
                <button
                  className="icon rename"
                  aria-label="Изменить название"
                  title="Изменить название"
                  onClick={() => open({ type: 'title' })}
                >
                  <Pencil size={20} />
                </button>
              </h1>
              <button
                className="group"
                aria-label="Изменить участников"
                title="Изменить участников"
                onClick={editUsers}
              >
                <span className="stack">
                  {people.slice(0, 4).map((p) => (
                    <Avatar p={p} key={p.id} />
                  ))}
                </span>
                <span>
                  {n} {plural(n, 'участник', 'участника', 'участников')}
                </span>
                <ChevronDown size={16} />
              </button>
            </div>
            <div className="grid">
              <div className="log">
                <section
                  className={'summary' + (rub(total).length > 10 ? ' big' : '')}
                  style={{ '--digits': rub(total).length }}
                >
                  <div className="stats">
                    <div className="totalLabel">Всего потратили</div>
                    <strong>{rub(total)}</strong>
                    <div className="share">
                      <UsersRound size={20} />
                      <span>
                        <b>{rub(Math.round(total / n))}</b> {equal ? 'на человека' : 'в среднем'}
                      </span>
                    </div>
                  </div>
                  <Runner />
                </section>
                <section className="expenses">
                  <div className="head">
                    <h2>
                      Расходы <small>{costs.length}</small>
                    </h2>
                    <button className="primary" onClick={() => open({ type: 'cost' })}>
                      <Plus size={19} />
                      <span>
                        Добавить<span className="wide"> расход</span>
                      </span>
                    </button>
                  </div>
                  {costs.map((c) => (
                    <button
                      key={c.id}
                      className="expense"
                      title="Изменить или удалить расход"
                      onClick={() => open({ type: 'cost', cost: c })}
                    >
                      <Category label={c.label} />
                      <span className="costText">
                        {c.label}
                        <span className="payer">
                          <Avatar p={find(c.payer)} />
                          {find(c.payer).name}
                          <i>·</i>
                          {c.split.length === n
                            ? 'на всех'
                            : 'делят ' + c.split.map((id) => find(id).name).join(', ')}
                        </span>
                      </span>
                      <b>{rub(c.cents)}</b>
                      <span className="more">
                        <Pencil size={16} />
                      </span>
                    </button>
                  ))}
                  {!costs.length && (
                    <div className="empty">
                      <ReceiptText size={30} />
                      Добавь первый расход, чтобы разделить сумму.
                    </div>
                  )}
                </section>
                <div className="local">
                  <CheckCheck size={18} />
                  {saved ? 'Сохранено в этом браузере' : 'Сохранение недоступно'}
                </div>
              </div>
              <section className="ticket">
                <div className="sheet">
                  <div className="top">
                    <div className="head">
                      <h2>Кто кому должен</h2>
                      <button
                        className="icon copy"
                        title="Скопировать расчёт"
                        aria-label="Скопировать расчёт"
                        onClick={copy}
                      >
                        <Copy size={19} />
                      </button>
                    </div>
                    <div
                      className="tabs"
                      data-simple={simplified || leaving}
                      role="group"
                      aria-label="Вариант расчёта"
                    >
                      {[false, true].map((s) => (
                        <button
                          key={String(s)}
                          aria-pressed={s === simplified}
                          onClick={(e) => showMode(s, e)}
                        >
                          {s ? 'Упрощённо' : 'По расходам'}{' '}
                          <small>{(s ? simple : raw).length}</small>
                        </button>
                      ))}
                    </div>
                    <div
                      ref={transferBox}
                      className={'transfers' + (leaving ? ' fold' : '')}
                      aria-live="polite"
                    >
                      <div key={String(simplified)} className={motion ? 'change' : ''}>
                        {list.length === 1 && simplified ? (
                          <div className="flow">
                            <div>
                              <Avatar p={find(list[0].from)} />
                              {find(list[0].from).name}
                            </div>
                            <div className="arrow">
                              {rub(list[0].cents)}
                              <svg
                                viewBox="0 0 160 24"
                                preserveAspectRatio="none"
                                fill="none"
                                aria-label="переводит"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path className="dash" d="M3 12H154" strokeDasharray="5 6" />
                                <path d="m144 4 12 8-12 8" />
                              </svg>
                            </div>
                            <div>
                              <Avatar p={find(list[0].to)} />
                              {find(list[0].to).name}
                            </div>
                          </div>
                        ) : (
                          list.map((t, i) => (
                            <div
                              className="line"
                              key={i}
                              style={{
                                '--i': Math.min(i, 5),
                                '--pull': (list.length - 1 - 2 * i) * 45 + '%',
                              }}
                            >
                              <Avatar p={find(t.from)} />
                              <div className="debt">
                                <div className="route">
                                  {find(t.from).name} <ArrowRight size={15} /> {find(t.to).name}
                                </div>
                                {t.label && <span>{t.label}</span>}
                              </div>
                              <b>{rub(t.cents)}</b>
                            </div>
                          ))
                        )}
                        {!list.length && (
                          <div className="empty">
                            <CheckCheck size={30} />
                            {costs.length ? 'Все в расчёте' : 'Здесь появятся переводы'}
                          </div>
                        )}
                        {raw.length > simple.length && simplified && (
                          <div className="savings">
                            <span>
                              <Check size={15} strokeWidth={3} />
                            </span>
                            {simple.length === 0
                              ? 'Без переводов'
                              : simple.length +
                                ' ' +
                                plural(simple.length, 'перевод', 'перевода', 'переводов')}{' '}
                            вместо {raw.length}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="fill" />
                  <div className="tear" />
                  <div className="balance">
                    <div className="head">
                      <h3>Баланс участников</h3>
                      <button
                        className="icon"
                        title="Редактировать список"
                        aria-label="Редактировать список"
                        onClick={editUsers}
                      >
                        <UserRoundPlus size={18} />
                      </button>
                    </div>
                    <div className="tableBox">
                      <table>
                        <thead>
                          <tr>
                            <th>Участник</th>
                            <th>Оплата</th>
                            <th>Доля</th>
                            <th>Баланс</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((p) => (
                            <tr key={p.id}>
                              <th scope="row">
                                <div>
                                  <Avatar p={p} />
                                  {p.name}
                                </div>
                              </th>
                              <td>{rub(p.paid)}</td>
                              <td>{rub(p.share)}</td>
                              <td className={p.net > 0 ? 'plus' : p.net < 0 ? 'minus' : 'zero'}>
                                {p.net > 0 ? '+' : ''}
                                {rub(p.net)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <details>
                      <summary>
                        <CircleHelp />
                        Как это считается?
                        <ChevronDown />
                      </summary>
                      <p>
                        Делим каждый расход между выбранными людьми. Долю плательщика переводить не
                        нужно. Остальные доли видны во вкладке «По расходам».
                      </p>
                      <p>
                        Из суммы оплаты каждого вычитаем его долю. Плюс означает, что человеку
                        должны вернуть деньги, минус — что он должен доплатить.
                      </p>
                      {rows
                        .filter((r) => !r.net && r.paid)
                        .map((r) => (
                          <p key={r.id}>
                            {r.name} — оплата и доля совпадают ({rub(r.paid)}). Перевод не нужен.
                          </p>
                        ))}
                      <p>
                        После взаимозачёта должники платят напрямую тем, кто внёс больше своей доли.
                        Остаток при делении распределяем по копейке с начала списка.
                      </p>
                    </details>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
      {dialog && <Dialog data={dialog.item ?? data} {...{ dialog, open, commit }} />}
      {toast && (
        <div role="status" className="toast">
          <Check size={19} />
          {toast}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
