import { PropsWithChildren } from 'react'
import './Alert.css'

type Variant = 'info' | 'error' | 'success'

type Props = PropsWithChildren<{
  variant?: Variant
}>

export function Alert({ variant = 'info', children }: Props) {
  return <div className={`alert alert--${variant}`}>{children}</div>
}

