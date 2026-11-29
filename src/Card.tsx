import type { Ref } from 'react'
import { elements, type ElementKey } from './lib/elements'

export function Card({ element, cardRef, label = 'TU ELEMENTO' }: { element: ElementKey; cardRef?: Ref<HTMLElement>; label?: string }) {
  const { hanja, ko, name, text } = elements[element]
  return (
    <div className="card-frame">
      <article className={`element-card tone-${element}`} ref={cardRef} aria-label={`Carta de ${name}`}>
        <div className="card-border">
          <p className="card-label">{label}</p>
          <span className="card-hanja cjk" lang="zh-Hant">{hanja}</span>
          <span className="card-hangul cjk" lang="ko">{ko}</span>
          <h2>{name}</h2>
          <div className="card-rule" aria-hidden="true" />
          <p className="card-copy">{text}</p>
          <footer>MI SAJU</footer>
        </div>
      </article>
    </div>
  )
}
