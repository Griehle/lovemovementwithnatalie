import React from 'react'

import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'

// Note: do not wrap the frontend in `payload-page-layout/client`'s LayoutClientProvider. That entry
// also exports the admin-only ColorPickerField, which drags the whole Payload admin UI (~1.5 MB of
// JavaScript) into every public page. Sliders fall back to plain image/link defaults without it.
export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <HeaderThemeProvider>{children}</HeaderThemeProvider>
    </ThemeProvider>
  )
}
