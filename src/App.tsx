import { useState, useEffect , type SubmitEvent } from "react";
import { supabase } from "./supabaseClient";
import confetti from "canvas-confetti";
import './App.css'

type Note = { name: string; message: string; photo_url?: string | null }

export default function App(){
  const [name, SetName] = useState('')
  const [email, setEmail] = useState('')
  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if(note) {
      confetti({ particleCount: 140, spread: 80, origin: {y: 0.6 } })
    }
  }, [note])

  async function handleSubmit(e:SubmitEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase.rpc('get_note', {
      p_name: name,
      p_email: email
    })

    setLoading(false)

    if (error) return setError('Something went wrong.')
    if (!data?.length) return setError("I couldnt find your note")
    setNote(data[0])
  }
  if (note) {
    return (<>
      <main className="card">
        {note.photo_url && (
          <img className="photo" src={supabase.storage.from('Photos').getPublicUrl(note.photo_url.trim()).data.publicUrl} alt={note.name} />
        )}
        <h1>Dear {note.name},</h1>
        <p className="message">{note.message}</p>
        <p className="signature">With Love, Hot Mocha</p>
      </main>

      <a  className="reply" href={`https://wa.me/09155077921?text=${encodeURIComponent(
        `Hi, It's ${note.name}. I just opened my note,__`
      )}`} target="_blank" rel="noreferrer">FeedBack...</a>
      </>
    )
  }

  return(
    <main className="card">
      <h1>I have a note for you</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => SetName(e.target.value)} required/>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <button disabled={loading}>{loading ? 'Opening...' : 'Open my note'}</button>
      </form>
      {error && <p>{error}</p>}
    </main>
  )
}