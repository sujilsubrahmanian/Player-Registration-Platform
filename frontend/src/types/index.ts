export type UserRole = 'admin' | 'organizer'
export type PaymentStatus = 'not_required' | 'pending' | 'paid'

export interface Profile {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface FieldConfig {
  photo: boolean
  role: boolean
  payment: boolean
  email: boolean
  jersey_number: boolean
  [key: string]: boolean
}

export interface Tournament {
  id: string
  organizer_id: string
  team_name: string
  sport: string
  tournament_name: string | null
  season: string | null
  team_logo_url: string | null
  registration_fee: number
  qr_code_url: string | null
  is_open: boolean
  field_config: FieldConfig
  role_options: string[]
  created_at: string
}

export interface Player {
  id: string
  tournament_id: string
  player_no: number | null
  full_name: string
  phone: string
  email: string | null
  player_role: string | null
  photo_url: string | null
  extra_fields: Record<string, unknown>
  payment_status: PaymentStatus
  payment_proof_url: string | null
  added_by_organizer: boolean
  is_sold: boolean
  sold_price: number | null
  sold_to_team: string | null
  created_at: string
}
