export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      assignments: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          subproject_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          subproject_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          subproject_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_subproject_id_fkey"
            columns: ["subproject_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          assigned_worker_id: string | null
          created_at: string
          id: string
          name: string
          pipeline_id: string
          updated_at: string
        }
        Insert: {
          assigned_worker_id?: string | null
          created_at?: string
          id?: string
          name: string
          pipeline_id: string
          updated_at?: string
        }
        Update: {
          assigned_worker_id?: string | null
          created_at?: string
          id?: string
          name?: string
          pipeline_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_assigned_worker_id_fkey"
            columns: ["assigned_worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categories_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      client_verification_codes: {
        Row: {
          client_email: string
          created_at: string
          expires_at: string
          id: string
          project_id: string
          verification_code: string
          verified_at: string | null
        }
        Insert: {
          client_email: string
          created_at?: string
          expires_at: string
          id?: string
          project_id: string
          verification_code: string
          verified_at?: string | null
        }
        Update: {
          client_email?: string
          created_at?: string
          expires_at?: string
          id?: string
          project_id?: string
          verification_code?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_verification_codes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      comments: {
        Row: {
          author: string
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          scope_item_id: string
          seconded_by: string[] | null
          text: string
        }
        Insert: {
          author?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          scope_item_id: string
          seconded_by?: string[] | null
          text: string
        }
        Update: {
          author?: string
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          scope_item_id?: string
          seconded_by?: string[] | null
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_scope_item_id_fkey"
            columns: ["scope_item_id"]
            isOneToOne: false
            referencedRelation: "scope_items"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_types: {
        Row: {
          created_at: string
          created_by: string
          id: string
          name: string
          project_id: string
        }
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          name: string
          project_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_types_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      delegations: {
        Row: {
          completed_at: string | null
          created_at: string
          delegated_at: string
          delegated_by: string
          id: string
          notes: string | null
          scope_item_id: string
          status: string
          updated_at: string
          worker_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          delegated_at?: string
          delegated_by: string
          id?: string
          notes?: string | null
          scope_item_id: string
          status?: string
          updated_at?: string
          worker_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          delegated_at?: string
          delegated_by?: string
          id?: string
          notes?: string | null
          scope_item_id?: string
          status?: string
          updated_at?: string
          worker_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "delegations_scope_item_id_fkey"
            columns: ["scope_item_id"]
            isOneToOne: false
            referencedRelation: "scope_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delegations_worker_id_fkey"
            columns: ["worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          due_date: string
          id: string
          invoice_number: string
          notes: string | null
          paid_at: string | null
          project_id: string
          status: string
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          due_date: string
          id?: string
          invoice_number: string
          notes?: string | null
          paid_at?: string | null
          project_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          due_date?: string
          id?: string
          invoice_number?: string
          notes?: string | null
          paid_at?: string | null
          project_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          metadata: Json | null
          project_id: string
          read: boolean
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          metadata?: Json | null
          project_id: string
          read?: boolean
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          metadata?: Json | null
          project_id?: string
          read?: boolean
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          description: string | null
          folder_id: string | null
          freelancer_id: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          folder_id?: string | null
          freelancer_id: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          folder_id?: string | null
          freelancer_id?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "project_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          payment_status: string
          plan_type: string
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          payment_status?: string
          plan_type?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          payment_status?: string
          plan_type?: string
        }
        Relationships: []
      }
      project_folders: {
        Row: {
          created_at: string
          freelancer_id: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          freelancer_id: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          freelancer_id?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_webhooks: {
        Row: {
          created_at: string
          created_by: string
          email_address: string | null
          enabled: boolean
          events: string[]
          id: string
          project_id: string
          slack_channel: string | null
          updated_at: string
          webhook_type: string
          webhook_url: string | null
        }
        Insert: {
          created_at?: string
          created_by: string
          email_address?: string | null
          enabled?: boolean
          events?: string[]
          id?: string
          project_id: string
          slack_channel?: string | null
          updated_at?: string
          webhook_type: string
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          email_address?: string | null
          enabled?: boolean
          events?: string[]
          id?: string
          project_id?: string
          slack_channel?: string | null
          updated_at?: string
          webhook_type?: string
          webhook_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_webhooks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          assignment_type_id: string | null
          category: string | null
          client_email: string
          client_name: string | null
          client_user_id: string | null
          completed: boolean | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          folder_id: string | null
          freelancer_id: string
          id: string
          parent_project_id: string | null
          project_type: Database["public"]["Enums"]["project_type"]
          shareable_url: string
          title: string
          updated_at: string
        }
        Insert: {
          assignment_type_id?: string | null
          category?: string | null
          client_email: string
          client_name?: string | null
          client_user_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          folder_id?: string | null
          freelancer_id: string
          id?: string
          parent_project_id?: string | null
          project_type?: Database["public"]["Enums"]["project_type"]
          shareable_url: string
          title: string
          updated_at?: string
        }
        Update: {
          assignment_type_id?: string | null
          category?: string | null
          client_email?: string
          client_name?: string | null
          client_user_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          folder_id?: string | null
          freelancer_id?: string
          id?: string
          parent_project_id?: string | null
          project_type?: Database["public"]["Enums"]["project_type"]
          shareable_url?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_assignment_type_id_fkey"
            columns: ["assignment_type_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "project_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_freelancer_id_fkey"
            columns: ["freelancer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_pipeline_id_fkey"
            columns: ["parent_project_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      scope_items: {
        Row: {
          accepted: boolean | null
          accepted_at: string | null
          accepted_by: string | null
          assigned_worker_id: string | null
          assignment_id: string | null
          category_id: string | null
          content: string
          created_at: string
          created_by_role: string | null
          custom_type_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          freelancer_decision: string | null
          id: string
          project_id: string
          proposed_by: string | null
          type: string
          updated_at: string
          visible_to_client: boolean | null
          worker_rejected_at: string | null
          worker_status: Database["public"]["Enums"]["worker_status"] | null
        }
        Insert: {
          accepted?: boolean | null
          accepted_at?: string | null
          accepted_by?: string | null
          assigned_worker_id?: string | null
          assignment_id?: string | null
          category_id?: string | null
          content: string
          created_at?: string
          created_by_role?: string | null
          custom_type_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          freelancer_decision?: string | null
          id?: string
          project_id: string
          proposed_by?: string | null
          type: string
          updated_at?: string
          visible_to_client?: boolean | null
          worker_rejected_at?: string | null
          worker_status?: Database["public"]["Enums"]["worker_status"] | null
        }
        Update: {
          accepted?: boolean | null
          accepted_at?: string | null
          accepted_by?: string | null
          assigned_worker_id?: string | null
          assignment_id?: string | null
          category_id?: string | null
          content?: string
          created_at?: string
          created_by_role?: string | null
          custom_type_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          freelancer_decision?: string | null
          id?: string
          project_id?: string
          proposed_by?: string | null
          type?: string
          updated_at?: string
          visible_to_client?: boolean | null
          worker_rejected_at?: string | null
          worker_status?: Database["public"]["Enums"]["worker_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "scope_items_assigned_worker_id_fkey"
            columns: ["assigned_worker_id"]
            isOneToOne: false
            referencedRelation: "workers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scope_items_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scope_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scope_items_custom_type_id_fkey"
            columns: ["custom_type_id"]
            isOneToOne: false
            referencedRelation: "custom_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scope_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workers: {
        Row: {
          created_at: string
          custom_type_id: string | null
          deleted_at: string | null
          deleted_by: string | null
          email: string
          freelancer_id: string
          hourly_rate: number | null
          id: string
          name: string
          role: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          custom_type_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          email: string
          freelancer_id: string
          hourly_rate?: number | null
          id?: string
          name: string
          role?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          custom_type_id?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          email?: string
          freelancer_id?: string
          hourly_rate?: number | null
          id?: string
          name?: string
          role?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workers_custom_type_id_fkey"
            columns: ["custom_type_id"]
            isOneToOne: false
            referencedRelation: "custom_types"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_expired_verification_codes: { Args: never; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "freelancer" | "client"
      project_type:
        | "standard"
        | "client_project"
        | "worker_project"
        | "pipeline"
        | "client_subproject"
        | "worker_subproject"
      worker_status: "pending" | "accepted" | "rejected" | "removed"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["freelancer", "client"],
      project_type: [
        "standard",
        "client_project",
        "worker_project",
        "pipeline",
        "client_subproject",
        "worker_subproject",
      ],
      worker_status: ["pending", "accepted", "rejected", "removed"],
    },
  },
} as const
