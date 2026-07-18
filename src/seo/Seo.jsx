import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { seoFor, SITE_ORIGIN } from './seoConfig'

function upsertMeta(name, content) {
  let el = document.head.querySelector(`meta[name="${name}"]`)
  if (!content) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

// Placed once in App: keeps title / description / canonical / robots correct
// across client-side navigation. First paint is already correct — the build
// step (scripts/generate-route-html.js) bakes each route's full head, incl.
// the OG/Twitter/JSON-LD tags this component deliberately doesn't manage
// (social scrapers never execute JS, so runtime OG tags would be dead code).
export default function Seo() {
  const { pathname } = useLocation()

  useEffect(() => {
    const { path, entry, known } = seoFor(pathname)
    document.title = entry.title
    upsertMeta('description', entry.description)
    upsertMeta('robots', entry.robots)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (known && !entry.robots) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.setAttribute('rel', 'canonical')
        document.head.appendChild(canonical)
      }
      canonical.setAttribute('href', `${SITE_ORIGIN}${path === '/' ? '/' : path}`)
    } else {
      canonical?.remove()
    }
  }, [pathname])

  return null
}
