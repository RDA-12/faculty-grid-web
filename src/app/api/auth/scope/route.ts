import {
  DashboardScopeSchema,
  isScopeAllowedForRoles,
} from '@/lib/common/dashboard-scope'
import { getLogger } from '@/lib/common/logger'
import { parseZodError } from '@/lib/common/types'
import { getSessionData, setSessionScope } from '@/lib/common/user-session'
import type { User } from '@/lib/users/user.types'
import axios from 'axios'
import { NextResponse } from 'next/server'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

export async function PUT(request: Request) {
  const logger = getLogger('ScopeRouteHandler')

  logger.debug('start getting current user session')
  const session = await getSessionData()
  if (!session.accessToken) {
    logger.debug('access token not found')
    return NextResponse.json(
      {
        title: 'Tidak terautentikasi',
        detail: 'Silakan login kembali.',
      },
      { status: 401 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    logger.debug('failed to parse request json')
    return NextResponse.json(
      {
        title: 'Permintaan tidak valid',
        detail: 'Format request tidak valid.',
      },
      { status: 400 },
    )
  }

  const parseResult = DashboardScopeSchema.safeParse(body)
  if (!parseResult.success) {
    logger.debug('scope validation failed', {
      issues: parseResult.error.issues,
    })
    return NextResponse.json(
      {
        title: 'Ruang lingkup tidak valid',
        detail: 'Periksa kembali ruang lingkup yang dipilih.',
        ...parseZodError(parseResult.error),
      },
      { status: 400 },
    )
  }

  logger.debug('verify requested scope against current user roles')
  const userResponse = await axios.get<unknown>(`${backendApiUrl}/users/me`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
    validateStatus: () => true,
  })

  if (userResponse.status < 200 || userResponse.status >= 300) {
    logger.debug('failed to fetch current user', {
      status: userResponse.status,
    })
    return NextResponse.json(userResponse.data, {
      status: userResponse.status,
    })
  }

  const user = (userResponse.data as { data?: User } | undefined)?.data
  if (!isScopeAllowedForRoles(parseResult.data, user?.roles ?? [])) {
    logger.debug('requested scope is not allowed for user roles', {
      requestedScope: parseResult.data,
      roles: user?.roles,
    })
    return NextResponse.json(
      {
        title: 'Akses ditolak',
        detail: 'Anda tidak memiliki akses ke ruang lingkup yang dipilih.',
      },
      { status: 403 },
    )
  }

  await setSessionScope(parseResult.data)
  logger.debug('session scope updated', { scope: parseResult.data })
  return NextResponse.json({ data: parseResult.data }, { status: 200 })
}
