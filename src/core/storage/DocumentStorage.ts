import type { SupabaseClient } from "@supabase/supabase-js";
import type { DocumentMeta } from "../models/PractitionerApplication";
import type { DocumentType } from "../policies/PractitionerPolicy";

/** Where practitioners' ID and licence scans are kept. */
export interface DocumentStorage {
  /** Stores the file and returns its details. */
  upload(ownerId: string, doc: DocumentType, file: File): Promise<DocumentMeta>;
  /** A short-lived link the verification team can open, or null if files aren't kept. */
  viewUrl(meta: DocumentMeta): Promise<string | null>;
}

function metaOf(file: File, path?: string): DocumentMeta {
  return { name: file.name, size: file.size, type: file.type, uploadedAt: new Date().toISOString(), path };
}

/** Preview mode: only the file's name and size are recorded; the file itself is not kept. */
export class LocalDocumentStorage implements DocumentStorage {
  async upload(_ownerId: string, _doc: DocumentType, file: File): Promise<DocumentMeta> {
    return metaOf(file);
  }
  async viewUrl(): Promise<string | null> {
    return null;
  }
}

/**
 * Real mode: files go into a private Supabase Storage bucket, in a folder named after
 * the practitioner's account. Only they and the verification team can open them.
 */
export class SupabaseDocumentStorage implements DocumentStorage {
  static readonly BUCKET = "practitioner-documents";
  /** How long a "view document" link works, in seconds. */
  private static readonly LINK_SECONDS = 600;

  constructor(private readonly db: SupabaseClient) {}

  async upload(ownerId: string, doc: DocumentType, file: File): Promise<DocumentMeta> {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const path = `${ownerId}/${doc}-${Date.now()}.${extension}`;
    const { error } = await this.db.storage.from(SupabaseDocumentStorage.BUCKET).upload(path, file, { contentType: file.type });
    if (error) throw new Error(`Upload failed: ${error.message}`);
    return metaOf(file, path);
  }

  async viewUrl(meta: DocumentMeta): Promise<string | null> {
    if (!meta.path) return null;
    const { data } = await this.db.storage.from(SupabaseDocumentStorage.BUCKET).createSignedUrl(meta.path, SupabaseDocumentStorage.LINK_SECONDS);
    return data?.signedUrl ?? null;
  }
}
