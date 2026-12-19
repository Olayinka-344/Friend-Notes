import { useState, type SubmitEvent } from "react";
import { supabase } from "./supabaseClient";
import './App.css'

type Note = { name: string; message: string; photo_url?: string | null }

export default function App(){
  const [name, SetName] = useState('')
  const [email, setEmail] = useState('')
  const [note, setNote] = useState<Note | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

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
    return (
      <main className="card">
        {note.photo_url && (
          <img className="photo" src={supabase.storage.from('Photos').getPublicUrl(note.photo_url.trim()).data.publicUrl} alt={note.name} />
        )}
        <h1>Dear {note.name},</h1>
        <p className="message">{note.message}</p>
      </main>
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