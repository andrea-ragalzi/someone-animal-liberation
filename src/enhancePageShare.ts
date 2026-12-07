import { announce } from './enhance'

export function pageSharing() {
  const button = document.querySelector<HTMLButtonElement>('[data-page-share]')
  if (!button || (!navigator.share && !navigator.clipboard)) return
  const url = new URL(button.dataset.pageShare!, location.origin).href
  if (!button.hidden) return
  button.hidden = false
  const label = button.lastChild!
  const original = label.textContent
  let reset: number
  button.addEventListener('click', async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        announce(button.dataset.success!)
        label.textContent = button.dataset.success!
        window.clearTimeout(reset)
        reset = window.setTimeout(() => { label.textContent = original }, 1800)
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) announce(button.dataset.error!)
    }
  })
}
