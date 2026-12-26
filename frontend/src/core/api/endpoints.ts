// Una función por endpoint de docs/api/endpoints-piloto.md.
// Los componentes no llaman a fetch directamente: usan estas funciones (vía hooks de TanStack Query).

import { ApiError, apiRequest, HEALTH_URL, readErrorMessage } from './client'
import type {
  ChatRequest,
  ChatResponse,
  DecisionPreviewResponse,
  DecisionPreviewRequest,
  DecisionRequest,
  DecisionResponse,
  HealthResponse,
  LeaderboardResponse,
  LeaderboardRequest,
  MissionClaimResponse,
  MissionsResponse,
  NextDayRequest,
  NextDayResponse,
  PlayerStateResponse,
  SavingsTransferRequest,
  SavingsTransferResponse,
  ShopBuyRequest,
  ShopBuyResponse,
  ShopItemsResponse,
} from '@/types/api'
import type { GameResultRequest, GameResultResponse } from '@/types/game'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '@/types/user'

export const authApi = {
  login: (body: LoginRequest) =>
    apiRequest<LoginResponse>('/auth/login', { method: 'POST', body, auth: false }),
  register: (body: RegisterRequest) =>
    apiRequest<RegisterResponse>('/auth/register', { method: 'POST', body, auth: false }),
}

export const pachaApi = {
  getState: (signal?: AbortSignal) => apiRequest<PlayerStateResponse>('/pacha/state', { signal }),
  nextDay: (expectedTick: number) =>
    apiRequest<NextDayResponse>('/pacha/next-day', {
      method: 'POST',
      body: { expected_tick: expectedTick } satisfies NextDayRequest,
    }),
  decide: (body: DecisionRequest) =>
    apiRequest<DecisionResponse>('/pacha/decisions', { method: 'POST', body }),
  preview: (body: DecisionPreviewRequest) =>
    apiRequest<DecisionPreviewResponse>('/pacha/decisions/preview', { method: 'POST', body }),
  transferSavings: (body: SavingsTransferRequest) =>
    apiRequest<SavingsTransferResponse>('/pacha/savings/transfer', { method: 'POST', body }),
}

export const shopApi = {
  getItems: () => apiRequest<ShopItemsResponse>('/shop/items'),
  buy: (body: ShopBuyRequest) => apiRequest<ShopBuyResponse>('/shop/buy', { method: 'POST', body }),
}

export const gamesApi = {
  submitResult: (body: GameResultRequest) =>
    apiRequest<GameResultResponse>('/games/results', { method: 'POST', body }),
}

export const leaderboardApi = {
  get: (params: LeaderboardRequest = {}) => {
    const query = new URLSearchParams({
      limit: String(params.limit ?? 20),
      sort: params.sort ?? 'score',
    })
    return apiRequest<LeaderboardResponse>(`/leaderboard?${query}`)
  },
}

export const chatbotApi = {
  send: (body: ChatRequest) =>
    apiRequest<ChatResponse>('/chatbot/message', { method: 'POST', body }),
}

export const missionsApi = {
  list: () => apiRequest<MissionsResponse>('/missions'),
  claim: (missionId: string) =>
    apiRequest<MissionClaimResponse>(`/missions/${encodeURIComponent(missionId)}/claim`, {
      method: 'POST',
    }),
}

/** /health está fuera de /api/v1 y no requiere token. Un 5xx (o un backend dormido en Render) lanza ApiError. */
export async function getHealth(): Promise<HealthResponse> {
  let response: Response
  try {
    response = await fetch(HEALTH_URL)
  } catch {
    throw new ApiError(0, readErrorMessage(0, null))
  }
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, readErrorMessage(response.status, payload))
  return payload as HealthResponse
}
