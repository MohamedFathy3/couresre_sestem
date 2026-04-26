import { NextResponse } from 'next/server'

const BACKEND_URL = 'https://westhors.dentin.cloud/api'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    

    // أولاً: الحصول على CSRF token
    const csrfResponse = await fetch(`${BACKEND_URL}/sanctum/csrf-cookie`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
      },
    })


    // ثم: إرسال طلب تسجيل الدخول
    const loginResponse = await fetch(`${BACKEND_URL}/teachers/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    })


    if (!loginResponse.ok) {
      const errorText = await loginResponse.text()
      console.error('❌ Backend login failed:', {
        status: loginResponse.status,
        statusText: loginResponse.statusText,
        error: errorText
      })
      
      return NextResponse.json(
        { error: 'Login failed' },
        { status: loginResponse.status }
      )
    }

    const data = await loginResponse.json()

    // نسخ cookies من الـ backend response
    const setCookieHeader = loginResponse.headers.get('set-cookie')
    const headers = new Headers()

    if (setCookieHeader) {
      headers.set('Set-Cookie', setCookieHeader)
    }

    return NextResponse.json(data, { headers })

  } catch (error) {
    console.error('🔥 Login API route error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}