import { PropsWithChildren } from 'react'
import './Layout.css'

type Props = PropsWithChildren<{
  title?: string
  subtitle?: string
}>

export function Layout({ title, subtitle, children }: Props) {
  return (
    <div className="layout">
      <header className="layout__header">
        <div>
          {title ? <h1>{title}</h1> : null}
          {subtitle && <p className="layout__muted">{subtitle}</p>}
        </div>
      </header>
      <main className="layout__main">{children}</main>
    </div>
  )
}

