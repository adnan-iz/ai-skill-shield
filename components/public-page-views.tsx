'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { corePaths } from '@/lib/discovery'

export default function PublicPageViews() {
  const pathname = usePathname()
  useEffect(() => {
    // Never pass a scan ID, pasted URL, query string or repository name to GA.
    const path = pathname.startsWith('/trust/github/') ? '/trust/github' : pathname
    if (path !== '/trust/github' && !corePaths.includes(path)) return
    const analytics = window as Window & { gtag?: (...args: unknown[]) => void }
    analytics.gtag?.('event', 'page_view', {
      page_location: window.location.origin + path,
      page_title: path === '/trust/github' ? 'Public security report' : document.title,
      page_referrer: document.referrer.split('/').slice(0, 3).join('/'),
    })
  }, [pathname])
  return null
}
