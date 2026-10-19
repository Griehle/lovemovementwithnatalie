/**
 * Recreates the content pages from lovemovementwithnatalie.com in the page builder.
 *
 * Re-runnable: pages are upserted by slug and media by filename.
 *
 *   bun run payload run scripts/seed-live-pages.ts
 *
 * Point DATABASE_URL (and BLOB_READ_WRITE_TOKEN, if media should go to Blob) at the target
 * environment first. Copy is taken verbatim from the live site; see docs/live-pages-notes.md
 * for the inconsistencies that should be fixed in the admin afterwards.
 */
import { getPayload } from 'payload'

import config from '@payload-config'

const payload = await getPayload({ config })

/* ----------------------------- Lexical helpers ----------------------------- */

type Node = Record<string, unknown>

const text = (value: string, bold = false): Node => ({
  type: 'text',
  version: 1,
  text: value,
  format: bold ? 1 : 0,
  detail: 0,
  mode: 'normal',
  style: '',
})

const base = { version: 1, format: '', indent: 0, direction: 'ltr' as const }

const p = (value: string | Node[], align = ''): Node => ({
  type: 'paragraph',
  ...base,
  format: align,
  textFormat: 0,
  textStyle: '',
  children: typeof value === 'string' ? [text(value)] : value,
})

const h = (tag: 'h1' | 'h2' | 'h3' | 'h4', value: string, align = ''): Node => ({
  type: 'heading',
  tag,
  ...base,
  format: align,
  children: [text(value)],
})

const ul = (items: string[]): Node => ({
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  ...base,
  children: items.map((item, i) => ({
    type: 'listitem',
    value: i + 1,
    ...base,
    children: [text(item)],
  })),
})

const quote = (value: string): Node => ({
  type: 'quote',
  ...base,
  children: [text(value)],
})

const lexical = (...children: Node[]) => ({
  root: { type: 'root', ...base, children },
})

/* ------------------------------- Media upload ------------------------------ */

const CDN = 'https://images.squarespace-cdn.com/content/v1'
const A = `${CDN}/69e7e219a783a86e69209b8f`
const B = `${CDN}/5ec321c2af33de48734cc929`

const mimeByExt: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
}

const mediaCache = new Map<string, number>()

async function media(url: string, alt = ''): Promise<number> {
  const cached = mediaCache.get(url)
  if (cached) return cached

  const raw = decodeURIComponent(url.split('/').pop() ?? 'image').replace(/\+/g, ' ')
  const ext = (raw.split('.').pop() ?? 'png').toLowerCase().replace(/[^a-z]/g, '')
  const stem = raw
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
  // Squarespace folder hashes keep two different "imgg-demo-*" style names apart.
  const hash = url.split('/').slice(-2, -1)[0]!.slice(0, 8).toLowerCase()
  const filename = `${stem}-${hash}.${mimeByExt[ext] ? ext : 'jpg'}`

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    mediaCache.set(url, existing.docs[0].id)
    return existing.docs[0].id
  }

  const res = await fetch(`${url}?format=1500w`)
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`)
  const data = Buffer.from(await res.arrayBuffer())
  const mimetype = res.headers.get('content-type')?.split(';')[0] || mimeByExt[ext] || 'image/jpeg'

  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype, name: filename, size: data.length },
  })
  mediaCache.set(url, doc.id)
  return doc.id
}

/* ------------------------------ Block helpers ------------------------------ */

type Size = 'oneThird' | 'half' | 'twoThirds' | 'full' | 'oneQuarter' | 'threeQuarters'

type Column = {
  size: Size
  richText?: ReturnType<typeof lexical>
  blocks?: Node[]
}

const row = (...columns: Column[]) => ({
  blockType: 'content',
  columns: columns.map((c) => ({ enableLink: false, ...c })),
})

const col = (size: Size, richText?: ReturnType<typeof lexical>, blocks?: Node[]): Column => ({
  size,
  richText,
  blocks,
})

const image = async (url: string, alt = ''): Promise<Node> => ({
  blockType: 'mediaBlock',
  media: await media(url, alt),
})

const button = (label: string, url: string, align: 'left' | 'center' = 'left', outline = false) => ({
  blockType: 'button',
  link: {
    type: 'custom',
    url,
    label,
    newTab: /^https?:/.test(url) && !url.includes('lovemovementwithnatalie.com'),
    appearance: outline ? 'outline' : 'default',
  },
  size: 'default',
  align,
})

const heroLink = (label: string, url: string, outline = false) => ({
  link: {
    type: 'custom',
    url,
    label,
    newTab: /^https?:/.test(url),
    appearance: outline ? 'outline' : 'default',
  },
})

const CALENDLY_DISCOVERY = 'https://calendly.com/natalieboone/free-discovery-call'
const EMAIL = 'mailto:yogawithnatalie7@gmail.com'

/* ---------------------------------- Pages ---------------------------------- */

type PageInput = {
  slug: string
  title: string
  description: string
  hero: Record<string, unknown>
  layout: Node[]
}

const pages: PageInput[] = []

/* About */
pages.push({
  slug: 'about',
  title: 'About',
  description:
    'About Love Movement with Natalie: yoga, movement, Reiki and sound healing, astrology, and retreats in Salt Lake City and Park City, Utah.',
  hero: {
    type: 'mediumImpact',
    richText: lexical(h('h1', 'About Love Movement with Natalie')),
    media: await media(`${A}/1776804395937-EP3AAEHLFZYU6LVT8FKI/sunny+girl.JPG`),
    links: [],
  },
  layout: [
    row(
      col(
        'full',
        lexical(
          h('h3', 'Welcome, I’m so glad you’re here.'),
          p(
            'Love Movement with Natalie was created as a space to reconnect-with your body, your inner world, and the rhythms that shape your life. Through yoga, movement, Reiki and sound healing, astrology, and retreats, I offer grounded and intentional practices for exploring self-awareness, embodiment, and connection.',
          ),
          p(
            'My work brings together years of experience in movement, nutrition, yoga, birth education, and holistic practices with a deep respect for the body’s wisdom and each person’s unique path. Whether you’re looking to deepen your yoga practice, create space for rest and reflection, explore your astrological chart, or reconnect through movement and sound, you’re welcome here.',
          ),
          p('This is a space to slow down, listen inward, and discover what helps you feel more at home in yourself.'),
        ),
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804395964-013EM248YHADESXIO2X3/jaguar+natalia.png`)]),
      col('half', undefined, [await image(`${A}/1776804395973-DGPAV4VW5G8TOBR9BGAK/natalie+lily.png`)]),
    ),
    row(
      col(
        'half',
        lexical(
          h('h2', 'The Heart Behind It All'),
          h('h3', 'Hello! I’m Natalie — it’s a pleasure to connect with you.'),
          p(
            'My journey in health and movement began through martial arts and dance, eventually expanding into triathlons, marathons, and a deeper exploration of what it means to feel truly well. In 2013, I found yoga, and what began as a physical practice became a lifelong path into mindfulness, embodiment, and the relationship between body, mind, and spirit.',
          ),
          p(
            'My studies in Nutrition, yoga, Ayurveda, and birth education have continued to shape the way I work, while my curiosity has led me into sound healing, Reiki, astrology, palmistry, and the study of hands-on bodywork. Today, I bring these different threads together through yoga, movement, sound, astrology, and retreats-creating experiences that invite you to slow down, reconnect, and listen inward.',
          ),
          p(
            'I believe there is no single formula for feeling at home in yourself. Our bodies, interests, needs, and practices change throughout life, and I’m interested in creating space for that evolution-with curiosity, grounded knowledge, intuition, and reverence for the individual path.',
          ),
          p(
            'Outside of my work, I’m happiest exploring the natural world, traveling, cooking, making art, dancing, learning about herbalism and mycology, and following my endless curiosity about psychology, dreams, and the ways we make meaning of our lives.',
          ),
          p('I’m so glad you’re here.'),
        ),
      ),
      col('half', undefined, [
        await image(`${A}/1776804395981-F2K51CDFH7SVQIGQCVPO/Untitled+design+%2811%29.png`),
      ]),
    ),
    row(
      col(
        'half',
        lexical(
          h('h2', 'Professional Background'),
          h('h3', 'Accreditations'),
          p('Education & Certifications'),
          ul([
            '2019 - UC Davis BS Clinical Nutrition',
            '2020 - Certified Personal Trainer National Academy of Sports Medicine',
            '2020 - Pilates - Balanced Body',
            '2021 - Reiki Master - Usui Ryoho Reiki',
            '2021 - Integrative and Functional Nutrition Certified Practitioner (IFNCP)',
            '2022 - Yoga Nidra Meditation with Ally Boothroyd',
            '2022 - Corrective Exercise Specialist NASM',
            '2022 - 300-Hour RYT Yoga Teacher Mary Bastien',
            '2023 - Birth and Postpartum Doula Pro Doula',
            '2024 - Prenatal and Postnatal Yoga Awakened Spirit',
            '2024 - Postpartum Placenta Encapsulation Specialist Pro Doula',
            '2024 - Pre- and Post-Natal Exercise Specialist NASM',
            '2024 - 300 hour Ayurvedic Nutrition Training - in progress Dr. Nidhi Pandaya',
            '2025 - Vedic Astrology with Michael Manzella',
          ]),
        ),
      ),
      col(
        'half',
        lexical(
          h('h3', 'Specializations'),
          ul([
            'Yoga & Somatic Movement',
            'Corrective & Therapeutic Exercise',
            'Pelvic Floor-Informed Movement',
            'Women’s Health',
            'Vedic Astrology (Jyotish)',
            'Palmistry',
            'Prenatal & Postpartum Movement',
            'Functional Nutrition & Ayurveda',
            'Herbalism',
            'Reiki & Sound Healing',
          ]),
        ),
      ),
    ),
    row(
      col('half', undefined, [
        await image(`${A}/1776804396010-S3HHI7S0D3JP857IKJ4G/Untitled+design+%283%29.png`),
      ]),
      col('half', undefined, [await image(`${A}/1776804396018-UNI3V01S47O2N0BJ6K8B/iStock-636790928.jpg`)]),
    ),
    row(
      col(
        'full',
        lexical(
          h('h2', 'If these values speak to you, I would be honored to walk alongside your wellness journey.', 'center'),
        ),
        [button('Discover ways we can work together here.', '/work-with-me', 'center')],
      ),
    ),
    row(
      col(
        'full',
        lexical(
          p(
            [
              text('follow Natalie on instagram '),
              {
                type: 'link',
                ...base,
                fields: { linkType: 'custom', url: 'https://instagram.com/natalieinreverie', newTab: true },
                children: [text('@natalieinreverie')],
              },
            ],
            'center',
          ),
        ),
      ),
    ),
  ],
})

/* Retreats (note: live page is largely Squarespace template placeholder copy) */
const day = async (
  img: string,
  label: string,
  title: string,
  blurb: string,
): Promise<ReturnType<typeof row>> =>
  row(
    col('half', undefined, [await image(img)]),
    col(
      'half',
      lexical(
        p(label),
        h('h3', title),
        p(blurb),
        h('h4', 'Check-In'),
        p('9:00 – 9:30am'),
        h('h4', 'Group Activity'),
        p('11:00am'),
        h('h4', 'Lunch Break'),
        p('12:30pm'),
        h('h4', 'Creative Workshop'),
        p('2:00pm'),
        h('h4', 'Dinner'),
        p('6:30pm'),
      ),
    ),
  )

pages.push({
  slug: 'retreats',
  title: 'Retreats',
  description: 'The Reset Retreat in Yucca Valley: a gentle pause to slow down, reconnect, and return to yourself.',
  hero: {
    type: 'mediumImpact',
    richText: lexical(
      h('h1', '❋'),
      p('October 3-7 | Starting at $500'),
      h('h1', 'The Reset Retreat: Yucca Valley'),
    ),
    media: await media(`${B}/dccd25e4-4ac0-4800-b670-67b27736cf0d/imgg-demo-Hj2zoZDh.png`),
    links: [heroLink('Register', CALENDLY_DISCOVERY), heroLink('What to Expect', '#what-to-expect', true)],
  },
  layout: [
    row(
      col(
        'full',
        lexical(
          h(
            'h4',
            'A gentle pause from the pace of everyday life. The Reset Retreat in the Yucca Valley is designed to help you slow down, reconnect, and return to yourself—through guided experiences, restorative space, and time to simply be.',
          ),
        ),
      ),
    ),
    row(
      col(
        'half',
        lexical(
          h('h3', '❋ Intentional Structure'),
          p('We blend guided moments, open exploration, and space to reflect—so the experience feels both focused and fluid.'),
        ),
      ),
      col(
        'half',
        lexical(
          h('h3', '❋ Collaborative Energy'),
          p('Connection is a core part of the process. You’ll learn just as much from the group as from the content itself.'),
        ),
      ),
    ),
    row(
      col(
        'half',
        lexical(
          h('h3', '❋ Expert Facilitation'),
          p('Led by experienced guides who know how to hold space, encourage participation, and keep things moving with purpose.'),
        ),
      ),
      col(
        'half',
        lexical(
          h('h3', '❋ A Supportive Space'),
          p('Our events prioritize comfort, safety, and respect—so you can show up as you are and fully engage in the process.'),
        ),
      ),
    ),
    row(
      col('half', undefined, [await image(`${B}/db7ea7cd-3ef2-4eac-9854-ff374e01a820/imgg-demo-IFDtqzsb.png`)]),
      col('half', undefined, [await image(`${B}/9843ef27-a3fb-46b5-a9b4-0e0cbeca7cbc/imgg-demo-p1G52dPV.png`)]),
    ),
    row(col('full', lexical(p('Reconnect with your body and mind as you escape the noise of everyday life.', 'center')))),
    await day(
      `${B}/699611c2-7713-4227-bbfa-8f5f2e887b7b/imgg-demo-RnnoU7wO.png`,
      'Day One',
      'Arrive & Meet',
      'As everyone arrives, we take time to settle in, get comfortable, and begin connecting with those around us. The journey starts here.',
    ),
    await day(
      `${B}/e2d60a43-89a3-4d85-9254-66fc8989ae59/imgg-demo-Ic3PsDBv.png`,
      'Day Two',
      'Set Intentions & Reflect',
      'Together, we pause to consider our goals, hopes, and direction. This is about aligning with ourselves and with the journey ahead. This is a chance to reconnect with what brought you here—your questions, your hopes, your turning points—and consider how they’ve shifted or deepened.',
    ),
    await day(
      `${B}/788e2ac8-107f-4574-aeed-ae7b6d28dbb2/imgg-demo-09HVz5x4.png`,
      'Day Three',
      'Look Forward & Wrap Up',
      'We explore the possibilities beyond this moment, making space for growth, action, and forward momentum. As we end our time together, we honor the experience, the growth, and the connections made along the way.',
    ),
    row(
      col(
        'oneThird',
        lexical(
          quote('"What I love most is the flexibility. I can go at my own pace, revisit lessons, and keep learning whenever it works for me."'),
          p('Former Customer'),
        ),
      ),
      col(
        'oneThird',
        lexical(
          quote('"Even as a total beginner, I never felt lost. The step-by-step structure and encouragement along the way made all the difference."'),
          p('Former Customer'),
        ),
      ),
      col(
        'oneThird',
        lexical(quote('"This has been such a worthwhile investment in myself."'), p('Former Customer')),
      ),
    ),
    row(
      col(
        'full',
        lexical(
          h('h2', 'How It Works'),
          h('h3', 'Step 1: Choose a Retreat'),
          p('Browse our upcoming events to find the one that feels right for you. We host events year-round in all different locations and climates.'),
          h('h3', 'Step 2: Book Your Spot'),
          p('Sign up and pay all required fees to reserve your spot. If plans change, you can cancel up to 14 days before the retreat start to receive a 50% refund.'),
          h('h3', 'Step 3: Review the Welcome Packet'),
          p('After booking, we\'ll send you a Welcome Packet with everything you need to know—detailed schedules, packing list recommendations, add-ons to consider, and more.'),
          h('h3', 'Step 4: Book Your Travel'),
          p('We\'d recommend booking your transportation to and from the event as soon as possible, to ensure you can arrive without any complications or delays.'),
          h('h3', 'Step 5: Get Packed & Join Us'),
          p('Now all that\'s left to do is pack your bags and get excited for your new adventure.'),
        ),
      ),
    ),
    row(col('full', lexical(h('h2', 'Book Your Stay', 'center')), [button('Register', CALENDLY_DISCOVERY, 'center')])),
  ],
})

/* Work With Me */
const testimonial = (quoteText: string, who: string) =>
  row(
    col(
      'full',
      lexical(
        h('h3', 'Client Love', 'center'),
        p(quoteText, 'center'),
        p(`${who}`, 'center'),
        p('Pulled from Natalie Boone Wellness Google Business Reviews', 'center'),
      ),
    ),
  )

const faq = (q: string, a: string): Node[] => [h('h4', q), p(a)]

pages.push({
  slug: 'work-with-me',
  title: 'Work With Me',
  description:
    'Rooted support for reconnecting with your body, deepening self-awareness, and moving through life with greater intention.',
  hero: {
    type: 'mediumImpact',
    richText: lexical(
      h('h1', 'wORK WITH ME'),
      p('Rooted support for reconnecting with your body, deepening self-awareness, and moving through life with greater intention.'),
    ),
    media: await media(`${A}/1776804390812-200PEVH307HJAV4FL4Z3/G73A9223.jpg`),
    links: [heroLink('Book a Free Discovery Call', 'https://calendly.com/natalieboone/30min')],
  },
  layout: [
    row(
      col('half', undefined, [await image(`${A}/1776804390822-3GJCHL5LKG1B20LJPW8G/terra+cota.png`)]),
      col(
        'half',
        lexical(
          p('This space is an invitation to come home to yourself-through movement, bodywork, astrology, sound, and intentional experiences that connect you more deeply with your body, mind, and spirit.'),
          p('Whether you\'re looking to move with more awareness, receive grounding hands-on bodywork, explore your birth chart, deepen your yoga practice, or reconnect through retreat and sound, Natalie offers practices that meet you where you are and support a more embodied way of living.'),
          p('Not sure where to begin? That’s okay. Start where you feel called, and we’ll find the rhythm from there.'),
        ),
        [button('Book a Free Discovery Call', 'https://calendly.com/natalieboone/30min')],
      ),
    ),
    row(
      col('half', undefined, [
        await image(`${A}/1776804390868-LNUGSU054XF1612MH1NZ/ChatGPT+Image+Apr+15%2C+2025%2C+03_37_38+PM.png`),
      ]),
      col(
        'half',
        lexical(
          h('h3', 'Retreats'),
          p('Customized movement, breathwork, and mindfulness to match your physical, emotional, and energetic needs. These sessions are especially supportive for:'),
          ul([
            'Fertility awareness + postpartum recovery',
            'Stress relief and nervous system regulation',
            'Grounding through major life transitions',
            'Rebuilding connection with your body',
          ]),
          p('Optional integrations: sound healing, somatic practices, and Ayurvedic rhythm support.'),
        ),
        [
          button('Book Your Private Session', 'https://calendly.com/natalieboone/private-yoga-session'),
          button('Schedule a Discovery Call', CALENDLY_DISCOVERY, 'left', true),
        ],
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/164ea267-98a3-4fa1-abfa-45291d56d7ba/group+yoga.png`)]),
      col(
        'half',
        lexical(
          h('h3', 'Private & Group Yoga'),
          p('Movement in community. Connection in rhythm.'),
          p('Group yoga offers more than physical movement—it creates space to breathe together, land in the body, and feel the quiet support of shared presence.'),
          p('Benefits of Group Yoga:'),
          ul([
            'Cultivates nervous system regulation in a community setting',
            'Encourages consistent practice through gentle accountability',
            'Supports emotional healing and self-awareness through shared rhythm',
            'Offers access to seasonal themes, intention-setting, and collective energy',
            'Creates a space for all bodies and abilities to be seen, supported, and included',
          ]),
          p('Whether you join a seasonal series or drop into a workshop, these sessions are crafted with care—designed to leave you feeling both grounded and uplifted.'),
        ),
        [
          button('Inquire About Group Yoga Offerings', EMAIL),
          button('Learn More', '/group-yoga', 'left', true),
        ],
      ),
    ),
    testimonial(
      '“Natalie was amazing for our group yoga session! She was responsive and very accommodating to set up a yoga class for our corporate retreat. In addition to making setup easy her class was wonderful and she was able to accommodate all skill levels within our group. I would highly recommend her!”',
      '-Kate (Group Yoga)',
    ),
    row(
      col('half', undefined, [
        await image(`${A}/1776804390906-PN92OUTMVIJW8VRCH0FI/ChatGPT+Image+Apr+15%2C+2025%2C+03_43_30+PM.png`),
      ]),
      col(
        'half',
        lexical(
          h('h3', 'Astrology & Palmistry Readings'),
          p('Astrology and palmistry offer different ways of exploring the patterns, possibilities, and seasons of your life. Through Vedic and Western astrology, I look at your birth chart to explore your unique gifts, relationships, life direction, timing, and the themes unfolding in your life. Through palmistry, we turn to the hands for another layer of insight-examining the lines, shapes, and features of your palms as a reflection of your lived experience and potential.'),
          p('Whether you arrive with a specific question or simply want to understand yourself more deeply, these readings are an invitation to slow down, become curious, and see your life from a new perspective.'),
          p('Available worldwide, online.'),
        ),
        [
          button('This is for me!', 'https://calendly.com/natalieboone/new-meeting'),
          button('Learn more', '/astrology-readings', 'left', true),
        ],
      ),
    ),
    testimonial(
      '“Finding Natalie came at the perfect time. At 40, I didn’t realize how much tension I was holding—not just in my hips and pelvic floor, but also in my digestion and overall energy. Her approach to therapeutic yoga, body awareness, and Ayurvedic support helped me reconnect with parts of myself I had been ignoring. Natalie made it easy to trust the process with her warmth and genuine care. The shifts I felt went far beyond the physical—I feel more grounded, nourished, and at ease in my body. I’d recommend her to any woman ready to slow down, heal, and truly feel at home in herself again.”',
      '-Angie (Private Yoga)',
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804390934-GGK8HYYEGPDW8OGVA6NG/terra+cota.png`)]),
      col(
        'half',
        lexical(
          h('h3', 'Reiki & Sound Healing'),
          p('A space to soften, receive, and return to yourself.'),
          p('Reiki and sound healing offer gentle ways to slow down, quiet the noise, and create space for rest and reflection. Through Reiki energy work, soothing sound, vibration, and guided presence, each session invites you to settle inward and reconnect with your own sense of balance.'),
          p('Whether you’re moving through a busy season, seeking a moment of deep rest, or simply craving space to be still, these sessions are an opportunity to pause, listen, and receive.'),
          p('Come as you are. No experience is needed-just an openness to slow down and be present.'),
          p('Available in the greater Salt Lake Valley'),
        ),
        [
          button(
            'Book Reiki & Sound Healing Session',
            'https://calendly.com/natalieboone/virtual-birth-coaching-education',
          ),
          button('Learn More', '/work-with-me', 'left', true),
        ],
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804391038-DRDORWSUH8F9XZABZOO4/_89A4685.jpg`)]),
      col(
        'half',
        lexical(
          h('h3', 'Why Work With Me?'),
          p('The body holds wisdom-and reconnecting with it can change the way we move through life. My work brings together yoga, bodywork, sound healing, and astrology to create grounded spaces for movement, reflection, and deeper self-awareness.'),
          p('With over a decade of experience in movement, wellness, and birth education, my approach is both intuitive and informed, blending practical knowledge with a reverence for the body, the natural world, and the seasons of life.'),
          p('Whether you’re looking to move more freely, feel more at home in your body, explore your astrological blueprint, or simply create space to reconnect with yourself, I’m here to meet you where you are-with care, curiosity, and intention.'),
        ),
      ),
    ),
    testimonial(
      '“Natalie led a wonderful wellness session for our team, blending neuroscience, mindfulness, and movement into an experience that was both accessible and actionable. Her warmth and professionalism created an inclusive space where everyone felt comfortable participating. Feedback was overwhelmingly positive—our team left feeling relaxed, re-energized, and equipped with practical tools for work and life. I highly recommend Natalie to any organization looking to enhance employee wellbeing through a grounded, heart-centered approach.”',
      '-JJ (Corporate Yoga)',
    ),
    row(
      col(
        'full',
        lexical(
          h('h2', 'FAQs'),
          ...faq(
            'What happens during a discovery call?',
            'The discovery call is a gentle 15–30 minute conversation where you can ask questions, share what’s been coming up for you, and see if one of my offerings feels like the right fit. There\'s no pressure-just a chance to connect.',
          ),
          ...faq(
            'Do I need to know which offering I want before booking?',
            'Not at all. If you’re unsure where to begin, the discovery call is a perfect starting place. We’ll explore your intentions together and find what’s most supportive for you.',
          ),
          ...faq(
            'How do I book a session?',
            'You can book directly through the “Work With Me” page by choosing the offering that resonates most. Each booking link will show available times and allow you to reserve your session with payment.',
          ),
          ...faq(
            'Are sessions virtual or in person?',
            'Astrology & Palmistry Sessions are offered virtually over Zoom. Select in-person availability is offered for private yoga and group classes in the Salt Lake and Park City areas.',
          ),
          ...faq(
            'Do you offer sliding scale or payment plans?',
            'I believe in accessible care. If you\'re in need of financial flexibility, feel free to mention it in the discovery call or reach out directly-we can explore options together.',
          ),
          ...faq(
            'What’s included in a full session?',
            'Each session includes personalized support tailored to your needs. Depending on the offering, this may include movement, breathwork, energy work, birth education, ceremonial practices, or somatic tools.',
          ),
        ),
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804391077-W2DE2MZE14DDKWSWEQ06/Untitled+design+%2811%29.png`)]),
      col(
        'half',
        lexical(
          h('h2', 'Let’s Begin'),
          h('h3', 'You don’t have to have it all figured out to start.You just need to begin. Schedule a free 15-minute discovery call or reach out to explore your next step.'),
          p('“The journey of a thousand miles begins with a single step.”— Lao Tzu'),
        ),
        [
          button('Email With inquiry', 'mailto:Natalieaboone1@gmail.com?subject=Interested%20in%20Working%20Together'),
          button('Book a Discovery Call', CALENDLY_DISCOVERY, 'left', true),
        ],
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804391087-71ST9ZTTFFDM3S0SZ7QE/Untitled+design+%2817%29.jpg`)]),
      col(
        'half',
        lexical(
          h('h4', 'ABOUT NATALIE'),
          p('Yoga Teacher, Bodywork Practitioner, Sound Healer, and Astrologer, Natalie Boone brings over a decade of experience rooted in mindful movement, holistic practices, and embodied self-awareness. With training in the yogic tradition, Integrative Nutrition and Physiology, birth education, and a range of movement and wellness modalities, her approach weaves practical knowledge with intuition, curiosity, and reverence for the whole self.'),
          p('Through yoga, bodywork, sound healing, astrology, and retreats, Natalie creates spaces for deeper connection—to the body, to your inner wisdom, and to the rhythms of life. Her work is grounded in the belief that there are many ways to come home to yourself, and that your practice can evolve alongside you.'),
          p('To find out if Natalie\'s approach resonates with you, feel free to send a message or schedule a call to discern. This is your precious life and your precious practice.'),
        ),
      ),
    ),
  ],
})

/* Group Yoga */
pages.push({
  slug: 'group-yoga',
  title: 'Group Yoga',
  description:
    'Group yoga for events, retreats, and celebrations in Salt Lake City, Park City, and the greater Utah valley.',
  hero: {
    type: 'mediumImpact',
    richText: lexical(
      h('h1', 'Group Yoga for Events, Retreats & Celebrations in salt Lake City amd the greater utah valley'),
      p('Root into presence, connection, and celebration with custom yoga for your next gathering.'),
    ),
    media: await media(`${A}/1776804397435-D329IMC4KBA4PQHZC1Q7/Yogini.jpg`),
    links: [
      heroLink('Book your group session', '/contact'),
      heroLink('Inquire about availability', 'mailto:natalieaboone1@gmail.com?subject=Yoga%20Inquiry', true),
    ],
  },
  layout: [
    row(
      col(
        'full',
        lexical(
          h('h2', 'Create a Meaningful Moment Together'),
          p('Whether you’re hosting a retreat, bridal shower, birthday, or gathering of kindred spirits, group yoga brings sacred space, joy, and grounding to your event.'),
        ),
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804397445-79NHGS2GWVJR4B91R06U/rituals.jpg`)]),
      col(
        'half',
        lexical(
          h('h2', 'Why Group Yoga?'),
          p('Ceremony, Connection & Breath-Together'),
          p('Group yoga is more than movement-it’s a shared ritual. It allows your guests to:'),
          ul([
            'Ground into the moment',
            'Reduce nervous energy or stress',
            'Connect breath with intention',
            'Feel more embodied and joyful',
            'Celebrate from a place of deep presence',
          ]),
        ),
      ),
    ),
    row(
      col(
        'half',
        lexical(
          h('h3', 'Perfect For…'),
          ul([
            'Bridal Showers & Wedding Morning Rituals',
            'Bachelorette Weekends',
            'Retreats (wellness, spiritual, or creative)',
            'Baby Blessings / Mama Circles',
            'Seasonal Celebrations (Solstice, Full Moon, etc.)',
            'Birthdays, Women’s Circles, or Reunions',
            'Team Connection for Conscious Businesses',
          ]),
          p('Have a vision in mind? Let’s co-create a session that feels just right.'),
        ),
      ),
      col('half', undefined, [await image(`${A}/164ea267-98a3-4fa1-abfa-45291d56d7ba/group+yoga.png`)]),
    ),
    row(
      col(
        'half',
        lexical(
          h('h3', 'What’s Included'),
          p('Every Group Session Includes:'),
          ul([
            'A fully customized yoga class (all levels welcome)',
            'Optional breathwork, reiki, meditation, or intention setting',
            'A gentle closing ritual or group reflection',
            'Music and props upon request',
            'Travel to your location in San Diego or Orange County',
            'Add-ons available: sound healing, seasonal tea, journaling prompts',
          ]),
        ),
      ),
      col(
        'half',
        lexical(
          h('h2', 'Why Love MoVEMENT WITH nATALIE?'),
          p('Held with Heart'),
          p('Natalie blends deep experience in yoga, women’s wellness, and ceremonial space holding to create a group experience that’s both uplifting and grounding. Your guests will leave feeling more connected-to themselves, each other, and the energy of the moment.'),
          p('Expect a warm, inclusive atmosphere rooted in intuitive movement, breath, and the seasons.'),
        ),
      ),
    ),
    row(
      col(
        'half',
        lexical(
          h('h2', 'Service Areas'),
          p('Available in Salt Lake City, Utah'),
          p('In-person group yoga available throughout:'),
          ul(['Salt Lake City', 'Parks City', 'nearby areas']),
          p('Travel fees may apply depending on distance and group size.'),
        ),
      ),
      col(
        'half',
        lexical(
          h('h2', 'Pricing & Booking'),
          p('Pricing starts at $200 for private group sessions'),
          p('Final pricing varies based on group size, location, and length of session. Custom packages are available for full retreats or multiple-day bookings.'),
        ),
        [button('Get a free estimate', 'mailto:natalieaboone1@gmail.com?subject=Yoga%20Inquiry')],
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804397492-1W7M2YVUO2L9QFPNOZEC/Untitled+design+%2810%29.png`)]),
      col(
        'half',
        lexical(
          p('Love Movement with Natalie offers private 1:1 and group yoga for events, retreats, and celebrations in Salt Lake City, Park City and surrounding areas. We bring custom yoga sessions to bridal showers, birthdays, wellness gatherings, and women’s circles. Available in Salt Lake City and surrounding areas. Book your event yoga experience today.'),
        ),
      ),
    ),
    row(
      col('half', undefined, [await image(`${A}/1776804397502-1194DAR9B3B0QX3VS0FD/natalie+boone+yoga.jpg`)]),
      col(
        'half',
        lexical(
          h('h4', 'ABOUT NATALIE'),
          p('300-Hour Yoga Teacher, Stretch Therapist, Fitness Coach, and Educator Natalie Boone brings over 12years of experience rooted in the yogic tradition, complemented by her expertise in women’s health and Physiology. With a passion for empowering women, Natalie has supported hundreds on their unique journeys and paths to self-understanding.'),
          p('To find out if Natalie\'s approach resonates with you, feel free to send a message or schedule a call to discern. This is your precious life and your precious practice.'),
        ),
      ),
    ),
  ],
})

/* Astrology + Palmistry */
pages.push({
  slug: 'astrology-readings',
  title: 'Astrology + Palmistry',
  description: 'Personalized Vedic and Western astrology readings and palmistry, available worldwide online.',
  hero: {
    type: 'mediumImpact',
    richText: lexical(
      h('h1', 'Astrology & Palm Reading'),
      p('Discover the stories written in the stars and held within your hands.'),
    ),
    media: await media(`${B}/0a46af00-18be-406f-9603-fefc97e10dda/imgg-demo-hNKPmLKj.png`),
    links: [heroLink('Inquire Now', EMAIL)],
  },
  layout: [
    row(
      col('half', undefined, [await image(`${A}/93a61b8f-9ad7-4cfd-898c-a2a730d38e07/natalie+astrology.png`)]),
      col(
        'half',
        lexical(
          h('h2', 'Personalize Atrology READINGS'),
          p('Explore personalized astrology and palmistry readings designed to offer insight into your natural gifts, life themes, relationships, and the seasons of change you’re moving through. Your birth chart combined with your palm offer a cosmic map of your life.'),
        ),
      ),
    ),
    row(
      col(
        'full',
        lexical(
          h('h2', 'Explore Your Reading'),
          p('Curious about what your chart has to say?'),
          p('Whether you’re seeking clarity around your purpose, relationships, career, or the path ahead, an astrology reading offers a space to slow down, reflect, and see your life from a new perspective.'),
          p('I offer personalized Vedic and Western astrology readings, along with palmistry and specialized readings designed to help you better understand the patterns, possibilities, and seasons of your life.'),
          p('Choose the reading that speaks to you, and let’s explore what’s written in the stars.'),
          ul([
            '✨ Birth Chart Readings',
            '✨ Relationship & Synastry Readings',
            '✨ Career & Purpose Readings',
            '✨ Solar Return Readings',
            '✨ Palm Readings',
            '✨ Astrology + Palmistry Bundles',
            '✨ Readings for Children & Family',
            '✨ Guided Astrology-Inspired Meditation',
          ]),
        ),
      ),
    ),
    row(
      col('full', lexical(h('h2', 'Let’s Work Together', 'center'))),
    ),
    row(
      col('half', undefined, [await image(`${A}/1785875675381-4EEDBO97VAIIWBG5XZNW/unsplash-image-oMpAz-DN-9I.jpg`)]),
      col('half', undefined, [await image(`${A}/1785875521333-CLJLYM618LBTBP434BZG/unsplash-image-NbgQfUvKFE0.jpg`)]),
    ),
    row(col('full', undefined, [button('Inquire Now', EMAIL, 'center')])),
  ],
})

/* --------------------------------- Upsert ---------------------------------- */

for (const input of pages) {
  const data = {
    title: input.title,
    slug: input.slug,
    hero: input.hero,
    layout: input.layout,
    meta: { title: `${input.title} | Love Movement with Natalie`, description: input.description },
    _status: 'published' as const,
  }

  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { equals: input.slug } },
    limit: 1,
    depth: 0,
    draft: true,
  })

  if (existing.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existing.docs[0].id,
      data: data as never,
      context: { disableRevalidate: true },
    })
    payload.logger.info(`Updated page /${input.slug}`)
  } else {
    await payload.create({
      collection: 'pages',
      data: data as never,
      context: { disableRevalidate: true },
    })
    payload.logger.info(`Created page /${input.slug}`)
  }
}

/* ------------------------------ Redirects & nav ---------------------------- */

const redirects: Array<[string, string]> = [
  ['/group-yoga-san-diego-orange-county', '/group-yoga'],
  ['/services-rooted-reverie', '/group-yoga'],
]

for (const [from, to] of redirects) {
  const existing = await payload.find({
    collection: 'redirects',
    where: { from: { equals: from } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) continue
  await payload.create({
    collection: 'redirects',
    data: { from, to: { type: 'custom', url: to } },
    context: { disableRevalidate: true },
  })
  payload.logger.info(`Redirect ${from} -> ${to}`)
}

const nav = (items: Array<[string, string, boolean?]>) =>
  items.map(([label, url, newTab]) => ({
    link: { type: 'custom' as const, label, url, newTab: Boolean(newTab) },
  }))

await payload.updateGlobal({
  slug: 'header',
  data: {
    navItems: nav([
      ['Group Yoga', '/group-yoga'],
      ['Astrology + Palmistry', '/astrology-readings'],
      ['Retreats', '/retreats'],
      ['Work With Me', '/work-with-me'],
      ['About', '/about'],
      ['Instagram', 'https://instagram.com/natalieinreverie', true],
    ]),
  },
  context: { disableRevalidate: true },
})

await payload.updateGlobal({
  slug: 'footer',
  data: {
    navItems: nav([
      ['About me.', '/about'],
      ['Book a Session', CALENDLY_DISCOVERY, true],
    ]),
  },
  context: { disableRevalidate: true },
})

payload.logger.info('Done.')
process.exit(0)
