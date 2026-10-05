import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import type { PayloadRequest, Plugin } from 'payload'
import fs from 'fs/promises'
import path from 'path'

import { getServerSideURL } from '@/utilities/getURL'

/**
 * Vercel cannot create a Blob store with the available credentials, and its
 * functions cannot write the public media folder. New uploads are stored in
 * Postgres and served by the media file route. Files that already ship in
 * public/media stay there; this route redirects to them when they are not in
 * the database.
 */
const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS "media_files" (
  "filename" varchar PRIMARY KEY,
  "mime_type" varchar,
  "data" bytea NOT NULL,
  "updated_at" timestamptz NOT NULL DEFAULT now()
)`

type MediaRow = {
  data?: Buffer
  mime_type?: string | null
}

type PgPool = {
  query: (text: string, values?: unknown[]) => Promise<{ rows: MediaRow[] }>
}

function poolFrom(req: PayloadRequest): PgPool {
  const pool = (req.payload.db as { pool?: PgPool }).pool
  if (!pool) throw new Error('Database connection is not ready for media uploads')
  return pool
}

let tableReady: Promise<void> | null = null

function ensureTable(pool: PgPool): Promise<void> {
  if (!tableReady) {
    tableReady = pool
      .query(CREATE_TABLE)
      .then(() => undefined)
      .catch((error: unknown) => {
        tableReady = null
        throw error
      })
  }

  return tableReady
}

function fileName(value: string): string {
  const name = value.split('/').pop() || ''
  if (!name || name === '.' || name === '..' || name.includes('\\')) {
    throw new Error('Invalid media filename')
  }
  return name
}

const mimeByExtension: Record<string, string> = {
  gif: 'image/gif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
}

function mimeFromName(filename: string): string {
  const extension = filename.split('.').pop()?.toLowerCase() || ''
  return mimeByExtension[extension] || 'application/octet-stream'
}

function fileResponse(body: Uint8Array, mimeType: string): Response {
  return new Response(body, {
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Length': String(body.byteLength),
      'Content-Type': mimeType,
    },
    status: 200,
  })
}

async function shippedFile(filename: string): Promise<Buffer | null> {
  const mediaDir = path.resolve(process.cwd(), 'public/media')
  const filePath = path.resolve(mediaDir, filename)
  if (!filePath.startsWith(mediaDir + path.sep)) return null

  try {
    return await fs.readFile(filePath)
  } catch {
    return null
  }
}

async function fileBuffer(file: { buffer: Buffer; tempFilePath?: string }): Promise<Buffer> {
  if (file.buffer?.length) return file.buffer
  if (file.tempFilePath) return fs.readFile(file.tempFilePath)
  throw new Error('Uploaded file had no data')
}

const adapter: Adapter = () => ({
  name: 'postgres-media',
  generateURL: ({ filename }) => `/api/media/file/${encodeURIComponent(fileName(filename))}`,
  handleDelete: async ({ filename, req, storageFilePath }) => {
    const pool = poolFrom(req)
    await ensureTable(pool)
    await pool.query(`DELETE FROM "media_files" WHERE "filename" = $1`, [
      fileName(filename || storageFilePath),
    ])
  },
  handleUpload: async ({ file, req, storageFilePath }) => {
    const pool = poolFrom(req)
    await ensureTable(pool)
    const buffer = await fileBuffer(file)
    await pool.query(
      `INSERT INTO "media_files" ("filename", "mime_type", "data", "updated_at")
       VALUES ($1, $2, $3, now())
       ON CONFLICT ("filename") DO UPDATE
       SET "mime_type" = EXCLUDED."mime_type",
           "data" = EXCLUDED."data",
           "updated_at" = now()`,
      [fileName(file.filename || storageFilePath), file.mimeType, buffer],
    )
  },
  staticHandler: async (req, { params }) => {
    const pool = poolFrom(req)
    await ensureTable(pool)

    let filename: string
    try {
      filename = fileName(decodeURIComponent(params.filename))
    } catch {
      return new Response('Not Found', { status: 404 })
    }

    const result = await pool.query(
      `SELECT "data", "mime_type" FROM "media_files" WHERE "filename" = $1`,
      [filename],
    )
    const row = result.rows[0]
    if (row?.data) {
      return fileResponse(new Uint8Array(row.data), row.mime_type || mimeFromName(filename))
    }

    const shipped = await shippedFile(filename)
    if (shipped) return fileResponse(new Uint8Array(shipped), mimeFromName(filename))

    // The live server does not keep public/media on the function disk.
    // Those files are still published at /media, so read them from there.
    const published = await fetch(`${getServerSideURL()}/media/${encodeURIComponent(filename)}`)
    if (!published.ok) return new Response('Not Found', { status: 404 })

    const publishedBody = new Uint8Array(await published.arrayBuffer())
    return fileResponse(
      publishedBody,
      published.headers.get('content-type') || mimeFromName(filename),
    )
  },
})

export const postgresMediaStorage = (): Plugin =>
  cloudStoragePlugin({
    collections: {
      media: {
        adapter,
        disableLocalStorage: true,
      },
    },
  })
