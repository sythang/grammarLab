export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          locale: string
          created_at: string
          display_name: string | null
          opt_out_leaderboard: boolean
        }
        Insert: {
          id: string
          locale?: string
          created_at?: string
          display_name?: string | null
          opt_out_leaderboard?: boolean
        }
        Update: {
          id?: string
          locale?: string
          created_at?: string
          display_name?: string | null
          opt_out_leaderboard?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      quiz_sessions: {
        Row: {
          id: string
          user_id: string
          quiz_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quiz_json: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quiz_json?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_sessions_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      results: {
        Row: {
          id: string
          quiz_session_id: string
          score: number
          breakdown_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          quiz_session_id: string
          score: number
          breakdown_json: Json
          created_at?: string
        }
        Update: {
          id?: string
          quiz_session_id?: string
          score?: number
          breakdown_json?: Json
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "results_quiz_session_id_fkey"
            columns: ["quiz_session_id"]
            referencedRelation: "quiz_sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      mistake_events: {
        Row: {
          id: string
          user_id: string
          qid: string
          concept_tag: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          qid: string
          concept_tag: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          qid?: string
          concept_tag?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mistake_events_user_id_fkey"
            columns: ["user_id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      tenses: {
        Row: {
          id: string
          json_content: Json
          updated_at: string
        }
        Insert: {
          id: string
          json_content: Json
          updated_at?: string
        }
        Update: {
          id?: string
          json_content?: Json
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  auth: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
        }
      }
    }
  }
}
