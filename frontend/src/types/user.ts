// Contrato: docs/api/endpoints-piloto.md (rama develop) · sección Auth
// Los alumnos usan un alias: el piloto no guarda datos personales reales.

export interface RegisterRequest {
  alias: string
  password: string
  classroom_code: string
}

/** Registro y login devuelven el mismo AuthResponse del backend. */
export type RegisterResponse = LoginResponse

export interface LoginRequest {
  alias: string
  password: string
}

export interface LoginResponse extends User {
  token: string
  /** Segundos hasta que el JWT expira (86400 = 24h). */
  expires_in: number
}

/** Lo que el frontend guarda del usuario logueado. */
export interface User {
  player_id: string
  alias: string
}

/** Alias compatible con el almacén de sesión. */
export type SessionUser = User

/** Contrato de compatibilidad /auth/email/*; el piloto usa alias. */
export interface EmailUser {
  id: string
  email: string | null
  name: string
  classroom_code: string | null
  /** Fecha ISO 8601. */
  created_at: string
}

export interface EmailLoginRequest {
  email: string
  password: string
}

export interface EmailRegisterRequest extends EmailLoginRequest {
  name: string
  classroom_code?: string | null
}

export interface EmailAuthResponse {
  token: string
  user: EmailUser
}
