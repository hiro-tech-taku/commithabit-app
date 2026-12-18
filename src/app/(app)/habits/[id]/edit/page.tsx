import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { EditHabitForm } from './EditHabitForm'

export default async function EditHabitPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: habit, error } = await supabase
    .from('habits')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (error || !habit) {
    redirect('/dashboard')
  }

  return <EditHabitForm habit={habit} />
}
