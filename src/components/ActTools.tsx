import { href } from '../data/navigation'
import { useLang } from './Context'
import { groceries, meals, recipes, recipeKinds, swaps } from '../data/act/food'
import { local, type Localized } from '../types'

const credits = {
  pasta: ['© Alice Wiegand (via Wikimedia Commons)', 'by-sa', '4.0'],
  burrito: ['Mx. Granger', 'zero', '1.0'],
  burger: ['Sujalajus', 'by-sa', '3.0'],
  cake: ['Veganbaking.net', 'by-sa', '2.0'],
  pizza: ['Peter Van den Bossche', 'by-sa', '2.0'],
  chana: ['Simon Law', 'by-sa', '2.0'],
  falafel: ['Sharvarism', 'by-sa', '4.0'],
  oats: ['Vegan Feast Catering', 'by', '2.0'],
  gazpacho: ['Vegan Warrior', 'by-sa', '3.0'],
} as const

export function MealGallery() {
  const language = useLang()
  return <div className="act-gallery">
    {meals.map(([id, file, title, copy]) => {
      const [author, rights, version] = credits[id]
      return <figure className="act-meal" key={id}>
        <img src={import.meta.env.BASE_URL + 'images/act/' + id + '.webp'} alt="" loading="lazy"
          decoding="async" width="840" height="560" />
        <figcaption>
          <h3>{local(title, language)}</h3>
          <p>{local(copy, language)}</p>
          <small className="act-credit">
            <a href={'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file)}>{author}</a>
            {' · '}<a href={`https://creativecommons.org/${rights === 'zero' ? 'publicdomain' : 'licenses'}/${rights}/${version}/`}>{rights === 'zero' ? 'CC0' : 'CC ' + rights.toUpperCase()} {version}</a>
            {' · '}{local(['Resized and displayed cropped','Ridimensionata e mostrata ritagliata','Redimensionada y mostrada con recorte'], language)}
          </small>
        </figcaption>
      </figure>
    })}
  </div>
}

export function SwapGuide() {
  const language = useLang()
  return <dl className="act-swaps">
    {swaps.map(([from, to]) => <div key={from[0]}><dt>{local(from, language)}</dt><dd>{local(to, language)}</dd></div>)}
  </dl>
}

export function GroceryList() {
  const language = useLang()
  return <details className="editorial-disclosure act-checklist">
    <summary>{local(['Optional shopping checklist','Lista della spesa da spuntare','Lista de la compra interactiva'], language)}</summary>
    <ul className="act-check-items">
      {Object.entries(groceries).map(([id, item]) => <li key={id}>
        <label><input type="checkbox" data-grocery={id} />{local(item, language)}</label>
        {id === 'b12' && <a href={href(language, 'act/nutrition#vitamin-b12')}>{local(['B12 guide','Guida alla B12','Guía sobre la B12'], language)}</a>}
      </li>)}
    </ul>
    <button className="act-clear" type="button" data-grocery-clear hidden>{local(['Clear checklist','Azzera la lista','Borrar selección'], language)}</button>
  </details>
}

const methods = {
  minimal: ['Little or no cooking','Poca o nessuna cottura','Poca o ninguna cocción'],
  pot: ['One pot or pan','Una pentola o padella','Una olla o sartén'],
} satisfies Record<string, Localized>

const budgets = {
  staples: ['Low-cost staples','Ingredienti economici','Básicos económicos'],
  convenience: ['Ready to heat','Pronti da scaldare','Listos para calentar'],
} satisfies Record<string, Localized>

export function RecipeFinder() {
  const language = useLang()
  const labels = (value: Localized) => local(value, language)
  const filter = (name: string, label: Localized, options: Record<string, Localized>) => <label>
    {labels(label)}
    <select name={name}>
      <option value="">{labels(['Any','Qualsiasi','Cualquiera'])}</option>
      {Object.entries(options).map(([value, name]) => <option value={value} key={value}>{labels(name)}</option>)}
    </select>
  </label>

  return <div data-act-recipes>
    <div className="act-recipe-controls" data-act-controls hidden>
      <label>{labels(['Ingredient','Ingrediente','Ingrediente'])}
        <input type="search" name="ingredient" placeholder={labels(['e.g. chickpeas','es. ceci','p. ej. garbanzos'])} />
      </label>
      {filter('minutes', ['Maximum time','Tempo massimo','Tiempo máximo'], {
        5: ['5 min','5 min','5 min'], 10: ['10 min','10 min','10 min'], 15: ['15 min','15 min','15 min'],
      })}
      {filter('kind', ['Meal','Pasto','Comida'], recipeKinds)}
      {filter('budget', ['Budget','Spesa','Presupuesto'], budgets)}
      {filter('method', ['Method','Preparazione','Preparación'], methods)}
    </div>
    <p role="status" data-act-status data-count={labels(['{n} of {total} meals','{n} piatti su {total}','{n} de {total} platos'])}
      data-empty={labels(['No meals match. Try changing a filter.','Nessun piatto corrisponde. Prova a cambiare un filtro.','No hay platos que coincidan. Prueba otro filtro.'])} />
    <ul className="act-recipe-grid">
      {recipes.map(({ minutes, kinds, method, budget, title, steps }) => <li className="act-recipe"
        key={title[0]} data-minutes={minutes} data-kinds={kinds.join(' ')} data-method={method} data-budget={budget}>
        <p className="act-recipe-time">{minutes} min · {labels(methods[method])}</p>
        <h3>{labels(title)}</h3>
        <p>{labels(steps)}</p>
      </li>)}
    </ul>
  </div>
}
