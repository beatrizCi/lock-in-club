import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { readStorage, writeStorage } from '../lib/storage'
import en from './en.json'
import ptBR from './pt-BR.json'

export const LANGUAGES = ['en', 'pt-BR'] as const
export type Language = (typeof LANGUAGES)[number]

// Each language is always written in its own words, so these are not translated.
export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', 'pt-BR': 'Português (Brasil)' }

// Compile-time check: a key missing from pt-BR.json fails the type check.
const resources = {
  en: { translation: en },
  'pt-BR': { translation: ptBR satisfies typeof en },
}

const LANG_KEY = 'lockinclub.language'

function initialLanguage(): Language {
  const saved = readStorage(LANG_KEY)
  if (saved === 'en' || saved === 'pt-BR') return saved
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt-BR' : 'en'
}

i18n.on('languageChanged', (lang) => {
  document.documentElement.lang = lang
  writeStorage(LANG_KEY, lang)
})

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes text.
})

export default i18n
