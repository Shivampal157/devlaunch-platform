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
      users: {
        Row: {
          id: string
          email: string
          name: string | null
          username: string | null
          github_username: string | null
          avatar_url: string | null
          bio: string | null
          college: string | null
          location: string | null
          plan: 'free' | 'pro' | 'admin'
          github_url: string | null
          linkedin_url: string | null
          twitter_url: string | null
          website_url: string | null
          resume_exports_used: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name?: string | null
          username?: string | null
          github_username?: string | null
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          location?: string | null
          plan?: 'free' | 'pro' | 'admin'
          github_url?: string | null
          linkedin_url?: string | null
          twitter_url?: string | null
          website_url?: string | null
          resume_exports_used?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string | null
          username?: string | null
          github_username?: string | null
          avatar_url?: string | null
          bio?: string | null
          college?: string | null
          location?: string | null
          plan?: 'free' | 'pro' | 'admin'
          github_url?: string | null
          linkedin_url?: string | null
          twitter_url?: string | null
          website_url?: string | null
          resume_exports_used?: number
          updated_at?: string
        }
      }
      internships: {
        Row: {
          id: string
          company: string
          company_logo: string | null
          role: string
          location: string | null
          is_remote: boolean
          stipend_min: number | null
          stipend_max: number | null
          duration: string | null
          apply_url: string
          deadline: string | null
          tags: string[] | null
          description: string | null
          requirements: string[] | null
          is_verified: boolean
          is_active: boolean
          views: number
          source: string | null
          posted_by: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company: string
          company_logo?: string | null
          role: string
          location?: string | null
          is_remote?: boolean
          stipend_min?: number | null
          stipend_max?: number | null
          duration?: string | null
          apply_url: string
          deadline?: string | null
          tags?: string[] | null
          description?: string | null
          requirements?: string[] | null
          is_verified?: boolean
          is_active?: boolean
          views?: number
          source?: string | null
          posted_by?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['internships']['Insert']>
      }
      hackathons: {
        Row: {
          id: string
          name: string
          organizer: string | null
          image_url: string | null
          mode: 'online' | 'offline' | 'hybrid' | null
          location: string | null
          prize_pool: string | null
          deadline: string | null
          start_date: string | null
          end_date: string | null
          domain_tags: string[] | null
          team_size_min: number
          team_size_max: number
          register_url: string | null
          description: string | null
          is_featured: boolean
          is_active: boolean
          views: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          organizer?: string | null
          image_url?: string | null
          mode?: 'online' | 'offline' | 'hybrid' | null
          location?: string | null
          prize_pool?: string | null
          deadline?: string | null
          start_date?: string | null
          end_date?: string | null
          domain_tags?: string[] | null
          team_size_min?: number
          team_size_max?: number
          register_url?: string | null
          description?: string | null
          is_featured?: boolean
          is_active?: boolean
          views?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['hackathons']['Insert']>
      }
      oss_programs: {
        Row: {
          id: string
          name: string
          short_name: string | null
          logo_url: string | null
          org_name: string | null
          website: string | null
          year: number | null
          timeline_start: string | null
          timeline_end: string | null
          stipend_usd: number | null
          difficulty: 'beginner' | 'intermediate' | 'advanced' | null
          description: string | null
          tips: string[] | null
          apply_url: string | null
          tags: string[] | null
          is_accepting: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          short_name?: string | null
          logo_url?: string | null
          org_name?: string | null
          website?: string | null
          year?: number | null
          timeline_start?: string | null
          timeline_end?: string | null
          stipend_usd?: number | null
          difficulty?: 'beginner' | 'intermediate' | 'advanced' | null
          description?: string | null
          tips?: string[] | null
          apply_url?: string | null
          tags?: string[] | null
          is_accepting?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['oss_programs']['Insert']>
      }
      resumes: {
        Row: {
          id: string
          user_id: string
          title: string
          template_id: string
          content: Json
          pdf_url: string | null
          ats_score: number | null
          is_default: boolean
          last_updated: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          template_id?: string
          content?: Json
          pdf_url?: string | null
          ats_score?: number | null
          is_default?: boolean
          last_updated?: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['resumes']['Insert']>
      }
      ats_scans: {
        Row: {
          id: string
          user_id: string
          resume_id: string | null
          jd_text: string | null
          total_score: number | null
          keyword_score: number | null
          format_score: number | null
          section_score: number | null
          action_verb_score: number | null
          matched_keywords: string[] | null
          missing_keywords: string[] | null
          suggestions: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          resume_id?: string | null
          jd_text?: string | null
          total_score?: number | null
          keyword_score?: number | null
          format_score?: number | null
          section_score?: number | null
          action_verb_score?: number | null
          matched_keywords?: string[] | null
          missing_keywords?: string[] | null
          suggestions?: Json | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['ats_scans']['Insert']>
      }
      portfolios: {
        Row: {
          id: string
          user_id: string
          username: string
          bio: string | null
          theme: string
          headline: string | null
          projects: Json
          skills: string[] | null
          github_stats: Json | null
          social_links: Json | null
          is_published: boolean
          views: number
          custom_domain: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          username: string
          bio?: string | null
          theme?: string
          headline?: string | null
          projects?: Json
          skills?: string[] | null
          github_stats?: Json | null
          social_links?: Json | null
          is_published?: boolean
          views?: number
          custom_domain?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['portfolios']['Insert']>
      }
      notes: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string | null
          tags: string[] | null
          subject: string | null
          is_public: boolean
          views: number
          forks: number
          forked_from: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content?: string | null
          tags?: string[] | null
          subject?: string | null
          is_public?: boolean
          views?: number
          forks?: number
          forked_from?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['notes']['Insert']>
      }
      roadmap_progress: {
        Row: {
          id: string
          user_id: string
          roadmap_id: string
          completed_nodes: string[]
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          roadmap_id: string
          completed_nodes?: string[]
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['roadmap_progress']['Insert']>
      }
      saved_items: {
        Row: {
          id: string
          user_id: string
          item_type: 'internship' | 'hackathon' | 'oss_program' | 'note'
          item_id: string
          saved_at: string
        }
        Insert: {
          id?: string
          user_id: string
          item_type: 'internship' | 'hackathon' | 'oss_program' | 'note'
          item_id: string
          saved_at?: string
        }
        Update: Partial<Database['public']['Tables']['saved_items']['Insert']>
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          plan: string
          status: string
          current_period_end: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          plan?: string
          status?: string
          current_period_end?: string | null
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['subscriptions']['Insert']>
      }
      team_requests: {
        Row: {
          id: string
          user_id: string | null
          name: string
          skills: string[] | null
          hackathon_interest: string | null
          contact: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          skills?: string[] | null
          hackathon_interest?: string | null
          contact: string
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['team_requests']['Insert']>
      }
      blogs: {
        Row: {
          id: string
          title: string
          slug: string
          content: string | null
          excerpt: string | null
          author_id: string | null
          tags: string[] | null
          published: boolean
          views: number
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          content?: string | null
          excerpt?: string | null
          author_id?: string | null
          tags?: string[] | null
          published?: boolean
          views?: number
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['blogs']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type User = Database['public']['Tables']['users']['Row']
export type Internship = Database['public']['Tables']['internships']['Row']
export type Hackathon = Database['public']['Tables']['hackathons']['Row']
export type OSSProgram = Database['public']['Tables']['oss_programs']['Row']
export type Resume = Database['public']['Tables']['resumes']['Row']
export type ATSScan = Database['public']['Tables']['ats_scans']['Row']
export type Portfolio = Database['public']['Tables']['portfolios']['Row']
export type Note = Database['public']['Tables']['notes']['Row']
export type RoadmapProgress = Database['public']['Tables']['roadmap_progress']['Row']
export type SavedItem = Database['public']['Tables']['saved_items']['Row']
export type Subscription = Database['public']['Tables']['subscriptions']['Row']
export type TeamRequest = Database['public']['Tables']['team_requests']['Row']
export type Blog = Database['public']['Tables']['blogs']['Row']
