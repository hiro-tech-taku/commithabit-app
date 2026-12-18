export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string | null
          bio: string | null
          avatar_url: string | null
          slack_webhook_url: string | null
          slack_notify_time: string | null
          slack_enabled: boolean
          profile_visibility: 'private' | 'public'
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          display_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          slack_webhook_url?: string | null
          slack_notify_time?: string | null
          slack_enabled?: boolean
          profile_visibility?: 'private' | 'public'
          created_at?: string
          updated_at?: string
        }
        Update: {
          username?: string
          display_name?: string | null
          bio?: string | null
          avatar_url?: string | null
          slack_webhook_url?: string | null
          slack_notify_time?: string | null
          slack_enabled?: boolean
          profile_visibility?: 'private' | 'public'
          updated_at?: string
        }
        Relationships: []
      }
      habits: {
        Row: {
          id: string
          user_id: string
          name: string
          category: 'coding' | 'reading' | 'exercise' | 'other'
          frequency: 'daily' | 'weekdays' | '3per_week'
          memo: string | null
          is_active: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category: 'coding' | 'reading' | 'exercise' | 'other'
          frequency: 'daily' | 'weekdays' | '3per_week'
          memo?: string | null
          is_active?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          name?: string
          category?: 'coding' | 'reading' | 'exercise' | 'other'
          frequency?: 'daily' | 'weekdays' | '3per_week'
          memo?: string | null
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          id: string
          habit_id: string
          user_id: string
          logged_date: string
          created_at: string
        }
        Insert: {
          id?: string
          habit_id: string
          user_id: string
          logged_date: string
          created_at?: string
        }
        Update: never
        Relationships: []
      }
      profile_settings: {
        Row: {
          user_id: string
          is_public: boolean
          updated_at: string
        }
        Insert: {
          user_id: string
          is_public?: boolean
          updated_at?: string
        }
        Update: {
          is_public?: boolean
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}

// 便利な型エイリアス
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Habit = Database['public']['Tables']['habits']['Row']
export type HabitLog = Database['public']['Tables']['habit_logs']['Row']
export type HabitCategory = Habit['category']
export type HabitFrequency = Habit['frequency']
