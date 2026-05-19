const BASE_URL = 'http://localhost:3000/api'

// GET /api/matches?status= — fetch matches filtered by status (waiting, in-progress, completed)
export async function getMatches(status) {
  const response = await fetch(`${BASE_URL}/matches?status=${status}`)
  const data = await response.json()
  return { data }
}

// GET /api/matches?playerId= — fetch all matches for a specific player
export async function getPlayerMatches(playerId) {
  const response = await fetch(`${BASE_URL}/matches?playerId=${playerId}`)
  const data = await response.json()
  return { data }
}

// GET /api/matches/:id — fetch a single match by id
export async function getMatch(id) {
  const response = await fetch(`${BASE_URL}/matches/${id}`)
  const data = await response.json()
  return { data }
}

// POST /api/matches — create a new match (requires auth headers)
export async function createMatch(rounds, rules, timeControl, allowAnonymous, desiredElo) {
  const userId = localStorage.getItem('userId')
  const role = localStorage.getItem('role')

  const response = await fetch(`${BASE_URL}/matches`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-user-type': role || 'anonymous'
    },
    body: JSON.stringify({ rounds, rules, timeControl, allowAnonymous, desiredElo })
  })
  const data = await response.json()
  return { data }
}

// POST /api/matches/:id/join — join an existing match as player 2
export async function joinMatch(id) {
  const userId = localStorage.getItem('userId')
  const role = localStorage.getItem('role')

  const response = await fetch(`${BASE_URL}/matches/${id}/join`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId,
      'x-user-type': role || 'anonymous'
    }
  })
  const data = await response.json()
  return { data }
}
