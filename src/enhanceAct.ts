export function enhanceActPage() {
  const root = document.querySelector<HTMLElement>('[data-act-page]')
  if (!root) return
  const listeners = new AbortController()
  const directory = root.querySelector<HTMLElement>('[data-act-directory]')

  enhanceOnboarding(root, listeners.signal)

  const followFragment = () => {
    const target = document.getElementById(location.hash.slice(1))
    if (!target || !root.contains(target)) return
    const destination = target.dataset.destination ?? (target.matches('[data-step-link]') && target instanceof HTMLAnchorElement ? target.href : undefined)
    if (destination) {
      window.location.replace(destination)
      return
    }
    const details = target.closest('details')
    if (details) details.open = true
    void document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (listeners.signal.aborted || location.hash !== '#' + target.id) return
      const { top } = target.getBoundingClientRect()
      if (top < 0 || top > window.innerHeight * .75) target.scrollIntoView()
    }))
  }
  if (directory) {
    void import('./enhanceActDirectory').then(({ enhanceActDirectory }) => {
      if (listeners.signal.aborted) return
      enhanceActDirectory(directory, listeners)
      followFragment()
    }).catch(error => console.error(error))
  } else followFragment()
  window.addEventListener('hashchange', followFragment, { signal: listeners.signal })
  return () => listeners.abort()
}

function enhanceOnboarding(root: HTMLElement, signal: AbortSignal) {
  const storageKey = 'someone-act-last-step'
  const step = root.querySelector<HTMLElement>('[data-onboarding-step]')
  const overview = root.querySelector<HTMLDetailsElement>('[data-step-overview]')
  if (overview && window.matchMedia('(min-width: 64rem)').matches) overview.open = true

  try {
    const saved = localStorage.getItem(storageKey)
    if (step) {
      const button = root.querySelector<HTMLButtonElement>('[data-save-step]')!
      const status = root.querySelector<HTMLElement>('[data-step-save-status]')!
      const save = () => {
        if (button.getAttribute('aria-disabled') === 'true') return
        try {
          localStorage.setItem(storageKey, step.dataset.onboardingStep!)
          status.textContent = status.dataset.label!
          // Keep the focus target in place after deliberate activation.
          button.hidden = document.activeElement !== button
          button.setAttribute('aria-disabled', 'true')
        } catch { button.hidden = true }
      }
      if (saved) save()
      else button.hidden = false
      button.addEventListener('click', save, { signal })
      return
    }

    const resumeControls = root.querySelector<HTMLElement>('[data-resume-controls]')
    if (!resumeControls) return
    const resume = resumeControls.querySelector<HTMLAnchorElement>('[data-resume]')!
    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-step-link]'))
    const updateResume = () => {
      const savedStep = localStorage.getItem(storageKey)
      const savedLink = links.find(link => link.dataset.stepLink === savedStep)
      resumeControls.hidden = !savedLink
      if (savedLink) resume.setAttribute('href', savedLink.getAttribute('href')!)
    }
    updateResume()
    window.addEventListener('pageshow', event => {
      if (event.persisted) updateResume()
    }, { signal })
    resumeControls.querySelector('[data-forget]')?.addEventListener('click', () => {
      try { localStorage.removeItem(storageKey) } catch { /* The guide remains available. */ }
      resumeControls.hidden = true
      root.querySelector<HTMLElement>('.act-onboarding-actions > a')?.focus()
    }, { signal })
  } catch { /* Browsers without storage can still open every step. */ }
}
