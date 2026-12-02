import { createContext, useContext } from 'react'
import type { Language } from '../types'

export const LanguageContext = createContext<Language>('en')
export const useLang = () => useContext(LanguageContext)
