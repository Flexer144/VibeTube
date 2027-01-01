import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Search, Heart, ArrowLeft, Play, Send } from 'lucide-react'
import './demo.css'

const clips = [
  { id: 'spiral', title: 'Орбита', genre: 'Спираль' },
  { id: 'circular', title: 'Северное сияние', genre: 'Круг' },
  { id: 'square', title: 'Солнечная призма', genre: 'Квадрат' },
]

export function Demo() {
  const [query, search] = useState('')
  const [active, select] = useState<typeof clips[number]>()
  const [liked, like] = useState<string[]>([])
  const [subscribed, subscribe] = useState(false)
  const [comments, post] = useState<Record<string, string[]>>({})
  const [text, edit] = useState('')
  const visible = clips.filter(c => (c.title+' '+c.genre).toLowerCase().includes(query.trim().toLowerCase()))
  return <main className="demo">
    <header><strong>VIBE<span>TUBE</span></strong>
      <label><Search size={18}/><input aria-label="Поиск" type="search" placeholder="Найти видео" value={query}
        onChange={e => {search(e.target.value); select(undefined); edit('')}}/></label>
      <a href="/login">Войти</a>
    </header>
    <section>
      <p className="notice">Демо · Изменения видны только вам и исчезнут при обновлении страницы.</p>
      {active ? <>
        <button onClick={()=>{select(undefined); edit('')}}><ArrowLeft size={16}/>К видео</button>
        <video controls playsInline src={'/demo/'+active.id+'.webm'} poster={'/demo/'+active.id+'.jpg'}/>
        <h1>{active.title}</h1>
        <div className="row">VibeTube Studio
          <button aria-pressed={subscribed} onClick={()=>subscribe(!subscribed)}>{subscribed?'Вы подписаны':'Подписаться'}</button>
          <button aria-pressed={liked.includes(active.id)} onClick={()=>like(liked.includes(active.id)
            ? liked.filter(id=>id!==active.id) : [...liked, active.id])}><Heart size={16}/>Нравится</button>
        </div>
        <form onSubmit={e=>{ e.preventDefault()
          if (!text.trim()) return
          post({...comments,[active.id]:[text.trim(), ...comments[active.id]??[]]})
          edit('')
        }}>
          <input aria-label="Комментарий" placeholder="Введите комментарий..." value={text} maxLength={500} onChange={e=>edit(e.target.value)}/>
          <button aria-label="Отправить" disabled={!text.trim()}><Send size={18}/></button>
        </form>
        {(comments[active.id]??[]).map((comment,i)=><p key={i}>{comment}</p>)}
      </> : <>
        <h1>Цвет в движении</h1>
        <div className="clips">{visible.map(clip=><button key={clip.id} onClick={()=>select(clip)}>
          <img alt="" src={'/demo/'+clip.id+'.jpg'}/>
          <b><Play size={16}/>{clip.title}</b><small>{clip.genre} · 0:08</small>
        </button>)}</div>
        {!visible.length && <p>Ничего не найдено</p>}
      </>}
    </section>
  </main>
}
createRoot(document.getElementById('root')!).render(<Demo/>)
