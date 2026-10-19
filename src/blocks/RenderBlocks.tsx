import React from 'react'
import { RenderBlocks as LayoutRenderBlocks, type LayoutBlock } from 'payload-page-layout/rsc'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { CMSLink } from '@/components/Link'
import RichText from '@/components/RichText'

// The layout renderer hands every block its render slots (functions). Those cannot cross into
// client components such as the form, so host blocks only receive their own data.
const hostBlock = <P extends object>(Block: React.ComponentType<P>): React.FC<Record<string, unknown>> => {
  const Wrapped: React.FC<Record<string, unknown>> = (props) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { renderLink, renderRichText, blockComponents, nested, enableGutter, ...rest } = props
    return <Block {...(rest as P)} />
  }
  return Wrapped
}

const blockComponents = {
  archive: hostBlock(ArchiveBlock as React.ComponentType<object>),
  cta: hostBlock(CallToActionBlock as React.ComponentType<object>),
  formBlock: hostBlock(FormBlock as React.ComponentType<object>),
  mediaBlock: hostBlock(MediaBlock as React.ComponentType<object>),
}

export const RenderBlocks: React.FC<{
  blocks: Page['layout'][0][]
}> = ({ blocks }) => (
  <LayoutRenderBlocks
    blocks={blocks as unknown as LayoutBlock[]}
    blockComponents={blockComponents}
    renderLink={CMSLink}
    renderRichText={RichText}
  />
)
