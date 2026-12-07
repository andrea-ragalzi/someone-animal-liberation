import { useEffect } from 'react'
import { Share2 } from 'lucide-react'
import { href } from '../data/navigation'
import { t } from '../i18n/messages'
import { useLang } from './Context'

export function PageShare({ path }: { path: string }) {
  const language = useLang()
  useEffect(() => {
    void import('../enhancePageShare').then(({ pageSharing }) => pageSharing())
  }, [])
  return <button type="button" className="act-link page-share" hidden
    data-page-share={href(language, path)}
    data-success={t(language, 'linkCopied')}
    data-error={t(language, 'shareUnavailable')}>
    <Share2 size={16} aria-hidden /> {t(language, 'shareLink')}
  </button>
}
