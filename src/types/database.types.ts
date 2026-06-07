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
          first_name: string | null
          last_name: string | null
          role: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id: string
          first_name?: string | null
          last_name?: string | null
          role?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          first_name?: string | null
          last_name?: string | null
          role?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      waitlist_entries: {
        Row: {
          id: string
          email: string
          first_name: string | null
          last_name: string | null
          company: string | null
          role: string | null
          created_at: string | null
          full_name: string | null
          phone_number: string | null
          company_address: string | null
          country: string | null
          estimated_users: string | null
          package: string | null
          thal_addon: boolean | null
          how_learned: string | null
          subject: string | null
          message: string | null
        }
        Insert: {
          id?: string
          email: string
          first_name?: string | null
          last_name?: string | null
          company?: string | null
          role?: string | null
          created_at?: string | null
          full_name?: string | null
          phone_number?: string | null
          company_address?: string | null
          country?: string | null
          estimated_users?: string | null
          package?: string | null
          thal_addon?: boolean | null
          how_learned?: string | null
          subject?: string | null
          message?: string | null
        }
        Update: {
          id?: string
          email?: string
          first_name?: string | null
          last_name?: string | null
          company?: string | null
          role?: string | null
          created_at?: string | null
          full_name?: string | null
          phone_number?: string | null
          company_address?: string | null
          country?: string | null
          estimated_users?: string | null
          package?: string | null
          thal_addon?: boolean | null
          how_learned?: string | null
          subject?: string | null
          message?: string | null
        }
      }
      sales_inquiries: {
        Row: {
          id: string
          first_name: string
          last_name: string
          email: string
          company: string | null
          team_size: string | null
          message: string | null
          contacted: boolean | null
          created_at: string | null
        }
        Insert: {
          id?: string
          first_name: string
          last_name: string
          email: string
          company?: string | null
          team_size?: string | null
          message?: string | null
          contacted?: boolean | null
          created_at?: string | null
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          email?: string
          company?: string | null
          team_size?: string | null
          message?: string | null
          contacted?: boolean | null
          created_at?: string | null
        }
      }
      support_tickets: {
        Row: {
          id: string
          email: string
          issue_type: string | null
          subject: string | null
          details: string | null
          status: string | null
          attachments: string[] | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          email: string
          issue_type?: string | null
          subject?: string | null
          details?: string | null
          status?: string | null
          attachments?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          email?: string
          issue_type?: string | null
          subject?: string | null
          details?: string | null
          status?: string | null
          attachments?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      feedback: {
        Row: {
          id: string
          email: string | null
          feedback_type: string | null
          feedback: string
          reviewed: boolean | null
          attachments: string[] | null
          created_at: string | null
        }
        Insert: {
          id?: string
          email?: string | null
          feedback_type?: string | null
          feedback: string
          reviewed?: boolean | null
          attachments?: string[] | null
          created_at?: string | null
        }
        Update: {
          id?: string
          email?: string | null
          feedback_type?: string | null
          feedback?: string
          reviewed?: boolean | null
          attachments?: string[] | null
          created_at?: string | null
        }
      }
      subscriptions: {
        Row: {
          id: string
          email: string
          plan: string
          status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          email: string
          plan: string
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          email?: string
          plan?: string
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          description: string | null
          created_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          created_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          created_at?: string | null
        }
      }
      products: {
        Row: {
          id: string
          name: string
          description: string | null
          price: number
          category_id: string | null
          stock: number | null
          images: string[] | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          price: number
          category_id?: string | null
          stock?: number | null
          images?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          price?: number
          category_id?: string | null
          stock?: number | null
          images?: string[] | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          total_amount: number
          status: string | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          total_amount: number
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          total_amount?: number
          status?: string | null
          created_at?: string | null
          updated_at?: string | null
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          price: number
          created_at: string | null
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          price: number
          created_at?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          price?: number
          created_at?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
