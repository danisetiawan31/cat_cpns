
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "admins": {
                  Row: {
                    "created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"questions": {
                  Row: {
                    "answer_key": string,"body": string,"created_at": string,"difficulty": string,"explanation": string | null,"id": string,"image_url": string | null,"options": NonNullable<Json>,"source_code": string | null,"source_detail": string | null,"status": string,"test_type_code": string,"topic_code": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answer_key": string,"body": string,"created_at"?: string,"difficulty": string,"explanation"?: string | null,"id"?: string,"image_url"?: string | null,"options": NonNullable<Json>,"source_code"?: string | null,"source_detail"?: string | null,"status"?: string,"test_type_code": string,"topic_code": string,"updated_at"?: string
                  }
                  Update: {
                    "answer_key"?: string,"body"?: string,"created_at"?: string,"difficulty"?: string,"explanation"?: string | null,"id"?: string,"image_url"?: string | null,"options"?: NonNullable<Json>,"source_code"?: string | null,"source_detail"?: string | null,"status"?: string,"test_type_code"?: string,"topic_code"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "questions_source_code_fkey"
      columns: ["source_code"]
isOneToOne: false
      referencedRelation: "sources"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "questions_test_type_code_topic_code_fkey"
      columns: ["test_type_code","topic_code"]
isOneToOne: false
      referencedRelation: "topics"
      referencedColumns: ["test_type_code","code"]
    }
                  ]
                },"sections": {
                  Row: {
                    "code": string,"name": string,"passing_score": number,"position": number,"question_count": number,"scoring": string,"test_type_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"name": string,"passing_score": number,"position": number,"question_count": number,"scoring"?: string,"test_type_code": string
                  }
                  Update: {
                    "code"?: string,"name"?: string,"passing_score"?: number,"position"?: number,"question_count"?: number,"scoring"?: string,"test_type_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "sections_test_type_code_fkey"
      columns: ["test_type_code"]
isOneToOne: false
      referencedRelation: "test_types"
      referencedColumns: ["code"]
    }
                  ]
                },"sources": {
                  Row: {
                    "code": string,"name": string,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"name": string,"url": string
                  }
                  Update: {
                    "code"?: string,"name"?: string,"url"?: string
                  }
                  Relationships: [
                    
                  ]
                },"test_types": {
                  Row: {
                    "code": string,"correct_score": number,"duration_minutes": number,"name": string,"question_count": number,"wrong_score": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"correct_score": number,"duration_minutes": number,"name": string,"question_count": number,"wrong_score"?: number
                  }
                  Update: {
                    "code"?: string,"correct_score"?: number,"duration_minutes"?: number,"name"?: string,"question_count"?: number,"wrong_score"?: number
                  }
                  Relationships: [
                    
                  ]
                },"topics": {
                  Row: {
                    "category": string,"code": string,"name": string,"section_code": string | null,"test_type_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category": string,"code": string,"name": string,"section_code"?: string | null,"test_type_code": string
                  }
                  Update: {
                    "category"?: string,"code"?: string,"name"?: string,"section_code"?: string | null,"test_type_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "topics_section_fkey"
      columns: ["test_type_code","section_code"]
isOneToOne: false
      referencedRelation: "sections"
      referencedColumns: ["test_type_code","code"]
    },{
      foreignKeyName: "topics_test_type_code_fkey"
      columns: ["test_type_code"]
isOneToOne: false
      referencedRelation: "test_types"
      referencedColumns: ["code"]
    }
                  ]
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
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
