import { getLogger } from '@/lib/common/logger'
import { parseZodError } from '@/lib/common/types'
import { setSession, type UserToken } from '@/lib/common/user-session'
import { LoginSchema } from '@/lib/auth/auth.schema'
import axios from 'axios'
import { NextResponse } from 'next/server'

const backendApiUrl = process.env.BACKEND_API_URL ?? 'http://localhost:8000'

type LoginBackendSuccessResponse = {
  data: UserToken
}

export async function POST(request: Request) {
  const logger = getLogger('LoginRouteHandler')

  let body: unknown
  try {
    body = await request.json()
  } catch {
    logger.debug('failed to parse request json')
    return NextResponse.json(
      {
        title: 'Form tidak valid',
        detail: 'Format request tidak valid.',
      },
      { status: 400 },
    )
  }

  const parseResult = LoginSchema.safeParse(body)
  if (!parseResult.success) {
    logger.debug('login validation failed', {
      issues: parseResult.error.issues,
    })
    return NextResponse.json(
      {
        title: 'Form tidak valid',
        detail: 'Periksa kembali email dan password Anda.',
        ...parseZodError(parseResult.error),
      },
      { status: 400 },
    )
  }

  logger.debug('start login to backend', { email: parseResult.data.email })
  const response = await axios.post<unknown>(
    `${backendApiUrl}/auth/login`,
    parseResult.data,
    {
      validateStatus: () => true,
    },
  )
  logger.debug('login finished', { status: response.status })

  if (response.status >= 200 && response.status < 300) {
    const userToken = (response.data as LoginBackendSuccessResponse).data
    logger.debug('login success. start saving session')
    await setSession(userToken)
    logger.debug('session saved')
    return NextResponse.json({ data: true }, { status: 200 })
  }

  logger.debug('login failed. return json response', {
    status: response.status,
  })
  return NextResponse.json(response.data, { status: response.status })
}
