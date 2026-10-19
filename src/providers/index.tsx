import React from 'react'

import { LayoutSlots } from './LayoutSlots'
import { HeaderThemeProvider } from './HeaderTheme'
import { ThemeProvider } from './Theme'

export const Providers: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return (
    <ThemeProvider>
      <HeaderThemeProvider>
        <LayoutSlots>{children}</LayoutSlots>
      </HeaderThemeProvider>
    </ThemeProvider>
  )
}
