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

const lastStepKey = 'someone-act-last-step'
const visitedKey = 'someone-act-visited'

/**
 * Guide progress lives only in this browser and only after the reader asks for it ("Remember my progress").
 * It records familiarity with the guide (the last step opened and steps already read), never a score.
 * Storage is shared by every edition, so switching language keeps the same step and progress.
 */
function enhanceOnboarding(root: HTMLElement, signal: AbortSignal) {
  const step = root.querySelector<HTMLElement>('[data-onboarding-step]')
  const overview = root.querySelector<HTMLDetailsElement>('[data-step-overview]')
  if (overview && window.matchMedia('(min-width: 64rem)').matches) overview.open = true

  try {
    const readVisited = (): string[] => {
      try { return JSON.parse(localStorage.getItem(visitedKey) ?? '[]') } catch { return [] }
    }
    const showVisited = () => {
      const visited = readVisited()
      for (const item of root.querySelectorAll<HTMLElement>('[data-step-item]')) {
        const read = visited.includes(item.dataset.stepItem!)
        item.classList.toggle('is-visited', read)
        item.querySelector<HTMLElement>('[data-step-visited]')!.hidden = !read
      }
    }

    if (step) {
      const id = step.dataset.onboardingStep!
      const button = root.querySelector<HTMLButtonElement>('[data-save-step]')!
      const status = root.querySelector<HTMLElement>('[data-step-save-status]')!
      const remember = () => {
        try {
          localStorage.setItem(lastStepKey, id)
          localStorage.setItem(visitedKey, JSON.stringify([...new Set([...readVisited(), id])]))
          status.textContent = status.dataset.label!
          // Keep the focus target in place after deliberate activation, now showing the saved state.
          button.hidden = document.activeElement !== button
          button.textContent = button.dataset.saved!
          button.setAttribute('aria-disabled', 'true')
          showVisited()
        } catch { button.hidden = true }
      }
      if (localStorage.getItem(lastStepKey)) remember()
      else button.hidden = false
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') !== 'true') remember()
      }, { signal })
      return
    }

    showVisited()
    for (const controls of root.querySelectorAll<HTMLElement>('[data-resume-controls]')) {
      const resume = controls.querySelector<HTMLAnchorElement>('[data-resume]')!
      const steps: Record<string, [string, string]> = JSON.parse(controls.dataset.steps!)
      const actions = controls.parentElement!
      const start = actions.querySelector<HTMLAnchorElement>(':scope > a.button')!
      const update = () => {
        const saved = steps[localStorage.getItem(lastStepKey) ?? '']
        controls.hidden = !saved
        // A returning reader's next action is to continue: it becomes the primary button, before "Start".
        resume.classList.toggle('button', Boolean(saved))
        resume.classList.toggle('primary', Boolean(saved))
        resume.classList.toggle('act-link', !saved)
        start.classList.toggle('primary', !saved)
        start.classList.toggle('act-secondary', Boolean(saved))
        if (saved) actions.prepend(controls)
        else actions.prepend(start)
        if (!saved) return
        resume.setAttribute('href', saved[0])
        resume.textContent = resume.dataset.template!.replace('{step}', saved[1])
      }
      update()
      window.addEventListener('pageshow', event => {
        if (event.persisted) { update(); showVisited() }
      }, { signal })
      controls.querySelector('[data-forget]')?.addEventListener('click', () => {
        try {
          localStorage.removeItem(lastStepKey)
          localStorage.removeItem(visitedKey)
        } catch { /* The guide remains available. */ }
        update()
        showVisited()
        start.focus()
      }, { signal })
    }
  } catch { /* Browsers without storage can still open every step. */ }
}
