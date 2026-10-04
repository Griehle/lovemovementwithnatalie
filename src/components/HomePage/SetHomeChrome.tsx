'use client'

import { useHeaderTheme } from '@/providers/HeaderTheme'
import { useEffect } from 'react'

export const SetHomeChrome = () => {
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('light')
    document.body.dataset.page = 'home'

    return () => {
      setHeaderTheme(null)
      delete document.body.dataset.page
    }
  }, [setHeaderTheme])

  return null
}
