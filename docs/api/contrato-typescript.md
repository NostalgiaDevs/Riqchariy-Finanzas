# S1.BE.04 — Contrato TypeScript del piloto

Estado: preparado para revisión conjunta; aprobación humana de BE y FE pendiente.
La compilación verifica compatibilidad con los consumidores actuales, pero no
sustituye la aprobación del equipo ni valida las respuestas JSON en ejecución.

## Fuentes y nombres públicos

Se contrastaron `endpoints-piloto.md`, los schemas de autenticación, los routers
activos y `backend/app/modules/pacha/adapters.py`. Para endpoints implementados,
los tipos reflejan el JSON que devuelve el backend. El DTO `PlayerEconomy`
representa ese JSON con `savings` y `job` agrupados, no los campos internos del
agregado Python ni del ORM.

| Archivo en `frontend/src/types/` | Contrato |
|---|---|
| `economy.ts` | `PlayerEconomy`, `Loan`, `Savings`, `Job`, `DaySummary`, `NextDayResponse`, `EventCard`, `EventChoice` |
| `api.ts` | Requests/responses de endpoints, reexportaciones de auth/juegos, `ApiEndpoints`, errores |
| `game.ts` | `GameResult`, unión discriminada por `game_id`, y datos de los cinco juegos |
| `user.ts` | `User`, login, registro y autenticación por email de compatibilidad |

`PlayerState`, `SessionUser` y `GameResultRequest` se conservan como alias de
`PlayerEconomy`, `User` y `GameResult`, respectivamente. No son contratos distintos.
`api.ts` permite importar los DTO de petición/respuesta desde un punto común.

## Disponibilidad

Las rutas son relativas a `/api/v1`, salvo la variante raíz de health.

| Endpoints | Estado |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Implementados; ambos incluyen `expires_in` |
| `POST /auth/email/register`, `POST /auth/email/login`, `GET /auth/email/me` | Implementados, compatibilidad; no usados por el flujo de alias |
| `GET /pacha/state`, `POST /pacha/next-day` | Implementados |
| `GET /health`, también `GET /health` en la raíz | Implementados; solo `status` y `version` |
| Decisiones, preview y transferencias de ahorro | Contrato previsto; rutas aún no implementadas |
| Tienda, resultados de juegos, leaderboard, chatbot y misiones | Contrato previsto; routers aún vacíos |

`ApiEndpoints` relaciona cada método/ruta con su request y response. `request`
es el cuerpo JSON para POST, los query params para leaderboard o el parámetro
de ruta `id` para reclamar misiones. `undefined` indica ausencia de petición;
no se debe enviar un cuerpo en los GET ni en el POST de reclamar misión.

## Convenciones verificadas

- Claves JSON en `snake_case`; identificadores como strings y fechas como ISO 8601.
- Montos como números JSON en intis, con céntimos cuando corresponda. El backend
  calcula con Decimal; el frontend presenta el resultado y no simula la economía.
- `version` y `unpaid_expenses` son obligatorios en el estado. En `DaySummary`,
  `unpaid_expenses` corresponde solo al día; en el estado es el total acumulado.
- `expected_tick` es obligatorio al avanzar el día. Un 409 requiere recargar
  el estado; no reintentar automáticamente el avance.
- `goal_item`, `friction_warning`, el warning de preview y los detalles de cuotas
  admiten `null` según sus tipos; esto no equivale a omitir el campo.
- `Loan.product` se serializa como `banco`, `tienda` o `prestamista`.
- Los rangos de score, estrés, porcentajes y ticks deben validarse en el servidor;
  TypeScript `number` no impone esas restricciones en ejecución.

## Propuestas que requieren confirmación conjunta

Los siguientes contratos preservan los consumidores actuales del frontend y no
se presentan como respuestas verificadas de endpoints existentes:

| `game_id` | Campos de `data` |
|---|---|
| `kiosco` | `score`, `items_sold`, `time_seconds`, `perfect` (documentados en el piloto) |
| `la_trampa` | `score`, `correct_count`, `total_cases` |
| `invierte_o_pierde` | `final_value`, `diversification_score`, `fell_for_scam` |
| `mercado_rapido` | `profit`, `accuracy_pct`, `investigated_before_buying_pct` |
| `qori_quiz` | `score`, `correct_count`, `weakest_topic` |

`GameResult` impide mezclar el ID de un juego con los datos de otro. Los cuatro
payloads posteriores a kiosco siguen siendo propuestas hasta la revisión de BE/FE.
También deben confirmar la entrega de `EventCard`/`EventChoice` (el estado solo
entrega IDs) y las listas de IDs `completed_this_week` y `claimable` de misiones.

## Registro de revisión

| Responsable | Confirmación | Nombre / fecha / referencia |
|---|---|---|
| BE | Pendiente de confirmación humana | — |
| FE | Pendiente de revisión y aprobación | — |

Para aprobar, revisar los cuatro archivos, resolver las propuestas anteriores y
registrar ambas confirmaciones en este documento o enlazar la revisión del PR.
No se ha solicitado aprobación por mensajería externa. Una vez acordado, cualquier
cambio de contrato debe actualizar tipos, documentación y consumidores juntos.

Validación local: `cd frontend`, `npm run typecheck`, `npm run lint` y `npm test`.
