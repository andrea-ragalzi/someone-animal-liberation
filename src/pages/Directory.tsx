import { useLang } from '../components/Context'
import { Markdown } from '../components/Editorial'
import { editorial } from '../data/chapters'
import { GroupFinder } from '../components/GroupFinder'
import { local } from '../types'

export function DirectoryPage() {
  const language = useLang()
  const { title, intro } = editorial[language].directory
  const [opening, approaches] = intro.split('\n\n')

  return <div className="directory">
    <header className="opening">
      <div className="wrap opening-inner"><h1>{title}</h1></div>
    </header>
    <div className="wrap directory-body">
      <div className="prose directory-intro"><Markdown>{opening}</Markdown></div>
      <details className="editorial-disclosure directory-approaches">
        <summary>{local(['How the groups differ', 'Come si distinguono i gruppi', 'En qué se diferencian los grupos'], language)}</summary>
        <div className="prose"><Markdown>{approaches}</Markdown></div>
      </details>
      <GroupFinder level={2} />
    </div>
  </div>
}
