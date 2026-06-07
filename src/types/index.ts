import { Database } from '@/types/database.types'

// Waitlist Types
export type WaitlistEntry = Database['public']['Tables']['waitlist_entries']['Row']
export type SalesInquiry = Database['public']['Tables']['sales_inquiries']['Row']
export type SupportTicket = Database['public']['Tables']['support_tickets']['Row']
export type Feedback = Database['public']['Tables']['feedback']['Row']
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Product = Database['public']['Tables']['products']['Row']
export type Order = Database['public']['Tables']['orders']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
