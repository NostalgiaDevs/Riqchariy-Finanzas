// Contrato: docs/api/endpoints-piloto.md (rama develop)
// Tipos de request/response de cada endpoint que no están en user.ts, economy.ts o game.ts.

import type { JarId, League, NextDayResponse, PlayerEconomy } from './economy'
import type { GameResultRequest, GameResultResponse } from './game'
import type {
  EmailAuthResponse,
  EmailLoginRequest,
  EmailRegisterRequest,
  EmailUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from './user'

// Punto de entrada común de los DTO, sin duplicar sus definiciones.
export type { NextDayResponse } from './economy'
export type { GameResultRequest, GameResultResponse } from './game'
export type {
  EmailAuthResponse,
  EmailLoginRequest,
  EmailRegisterRequest,
  EmailUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from './user'

export type PlayerStateResponse = PlayerEconomy

export interface NextDayRequest {
  /** Entero >= 0. Un estado desactualizado produce HTTP 409. */
  expected_tick: number
}

// ── Decisiones ──

export interface DecisionRequest {
  event_id: string
  choice_id: string
}

export interface DecisionResponse {
  outcome: string
  effects: {
    wallet_change: number
    stress_change: number
    score_change: number
    flags_added: string[]
    teaches: string[]
  }
  new_state: PlayerEconomy
}

export type DecisionPreviewRequest = DecisionRequest

export type RiskLevel = 'low' | 'medium' | 'high'

export interface DecisionPreviewResponse {
  preview: {
    wallet_after: number
    stress_after: number
    warning: string | null
    risk_level: RiskLevel
  }
}

// ── Ahorro ──

export interface SavingsTransferRequest {
  from: 'wallet' | JarId
  to: 'wallet' | JarId
  amount: number
}

export interface SavingsTransferResponse {
  success: boolean
  wallet: number
  jar_balance: number
  friction_warning: string | null
}

// ── Tienda ──

export interface ShopItem {
  id: string
  name: string
  price: number
  icon: string
  description: string
  installment_available: boolean
  installment_detail: {
    per_month: number
    months: number
    total: number
  } | null
  can_afford: boolean
}

export interface ShopItemsResponse {
  rotation_week: number
  items: ShopItem[]
}

export type PaymentMethod = 'contado' | 'cuotas'

export interface ShopBuyRequest {
  item_id: string
  payment_method: PaymentMethod
}

export interface ShopBuyResponse {
  success: boolean
  item: string
  cost: number
  payment_method: PaymentMethod
  new_wallet: number
  stress_change: number
}

// ── Leaderboard ──

export interface LeaderboardRequest {
  limit?: number
  sort?: 'score'
}

export interface LeaderboardEntry {
  rank: number
  alias: string
  score: number
  league: League
  league_icon: string
}

export interface LeaderboardResponse {
  classroom: string
  rankings: LeaderboardEntry[]
  my_rank: number
  total_players: number
}

// ── Chatbot ──

export interface ChatRequest {
  message: string
}

export interface ChatResponse {
  response: string
  concepts_referenced: string[]
  sources: string[]
}

// ── Misiones ──

export interface Mission {
  id: string
  name: string
  description: string
  icon: string
  progress: { current: number; target: number }
  reward: number
  expires_tick: number
}

export interface MissionsResponse {
  active: Mission[]
  /** PROVISIONAL: el contrato muestra arrays vacíos; se asume lista de IDs. */
  completed_this_week: string[]
  /** PROVISIONAL: se asume lista de IDs. */
  claimable: string[]
}

export interface MissionClaimResponse {
  mission_id: string
  reward: number
  new_wallet: number
  message: string
}

/** Parámetro de ruta; este endpoint no recibe un cuerpo JSON. */
export interface MissionClaimRequest {
  id: string
}

// ── Health ──

export interface HealthResponse {
  status: 'ok'
  version: string
}

// ── Errores ──

/** Formato de error de FastAPI: detail es un string o la lista de errores de validación (422). */
export interface ApiErrorBody {
  detail?: string | { msg: string; loc?: (string | number)[] }[]
  message?: string
}

/**
 * Contrato del piloto. Rutas relativas a /api/v1, salvo GET /health que
 * también existe en la raíz. `undefined` significa que no hay body/query.
 * `request` representa body en POST, query en leaderboard y path en claim.
 * La disponibilidad de cada ruta se documenta en docs/api/contrato-typescript.md.
 */
export interface ApiEndpoints {
  'POST /auth/register': { request: RegisterRequest; response: RegisterResponse }
  'POST /auth/login': { request: LoginRequest; response: LoginResponse }
  'POST /auth/email/register': { request: EmailRegisterRequest; response: EmailAuthResponse }
  'POST /auth/email/login': { request: EmailLoginRequest; response: EmailAuthResponse }
  'GET /auth/email/me': { request: undefined; response: EmailUser }
  'GET /pacha/state': { request: undefined; response: PlayerStateResponse }
  'POST /pacha/next-day': { request: NextDayRequest; response: NextDayResponse }
  'POST /pacha/decisions': { request: DecisionRequest; response: DecisionResponse }
  'POST /pacha/decisions/preview': {
    request: DecisionPreviewRequest
    response: DecisionPreviewResponse
  }
  'POST /pacha/savings/transfer': {
    request: SavingsTransferRequest
    response: SavingsTransferResponse
  }
  'GET /shop/items': { request: undefined; response: ShopItemsResponse }
  'POST /shop/buy': { request: ShopBuyRequest; response: ShopBuyResponse }
  'POST /games/results': { request: GameResultRequest; response: GameResultResponse }
  'GET /leaderboard': { request: LeaderboardRequest; response: LeaderboardResponse }
  'POST /chatbot/message': { request: ChatRequest; response: ChatResponse }
  'GET /missions': { request: undefined; response: MissionsResponse }
  'POST /missions/{id}/claim': { request: MissionClaimRequest; response: MissionClaimResponse }
  'GET /health': { request: undefined; response: HealthResponse }
}
