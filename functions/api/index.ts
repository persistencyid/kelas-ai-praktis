import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Pool } from "pg";
import { attachDatabasePool } from "@neon/functions";
import { buildWhatsAppUrl, CLASS_CONFIG } from "../../src/data/classConfig";
import {
  formatWhatsAppDisplay,
  normalizeIndonesianPhone,
} from "../../src/lib/phone";

const ACTIVE_BATCH_ID = "batch-1-2027";
const ADMIN_SESSION_TTL_SECONDS = 12 * 60 * 60;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_STATUSES = new Set(["pending", "confirmed", "cancelled"]);
const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

let cachedPool: Pool | null = null;

function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (!cachedPool) {
    cachedPool = new Pool({ connectionString, max: 5 });
    attachDatabasePool(cachedPool);
  }
  return cachedPool;
}

function getAllowedOrigins(): Set<string> {
  const raw = process.env.ALLOWED_ORIGINS || "";
  const list = raw
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return new Set(list.length > 0 ? list : DEFAULT_ALLOWED_ORIGINS);
}

function buildCorsHeaders(request: Request): Record<string, string> {
  const origin = (request.headers.get("origin") || "").trim().replace(/\/+$/, "");
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
  if (origin && getAllowedOrigins().has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function jsonResponse(
  request: Request,
  body: unknown,
  status = 200
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...buildCorsHeaders(request),
    },
  });
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function getAuthSecret(): string | null {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  return null;
}

function getAdminPinHash(): string | null {
  const configured = process.env.ADMIN_PIN_HASH?.trim().toLowerCase();
  if (configured) return configured;
  return null;
}

function verifyAdminPin(pin: string): { ok: boolean; misconfigured?: boolean } {
  const expectedHash = getAdminPinHash();
  if (!expectedHash) {
    return { ok: false, misconfigured: true };
  }
  const trimmed = pin.trim();
  if (!trimmed) return { ok: false };
  const candidateHash = createHash("sha256")
    .update(trimmed)
    .digest("hex")
    .toLowerCase();
  return { ok: safeEqual(candidateHash, expectedHash) };
}

function createAdminToken(): { token: string; expiresAt: number } | null {
  const secret = getAuthSecret();
  if (!secret) return null;
  const expiresAt = Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", exp: expiresAt }),
    "utf8"
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getAuthSecret();
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      decoded.role === "admin" &&
      typeof decoded.exp === "number" &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function isAuthorizedAdmin(request: Request): boolean {
  const auth = request.headers.get("authorization");
  if (!auth || !auth.toLowerCase().startsWith("bearer ")) return false;
  const token = auth.slice(7).trim();
  return verifyAdminToken(token);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "") || "/";
  if (trimmed === "/api") return "/";
  if (trimmed.startsWith("/api/")) return trimmed.slice(4);
  return trimmed;
}

function buildBatchFallback() {
  const confirmedCount = Math.max(
    0,
    CLASS_CONFIG.seatTotal - CLASS_CONFIG.seatRemaining
  );
  return {
    ok: true,
    source: "fallback" as const,
    batchId: ACTIVE_BATCH_ID,
    name: "Batch 1",
    startDate: CLASS_CONFIG.startDate,
    seatTotal: CLASS_CONFIG.seatTotal,
    confirmedCount,
    pendingCount: 0,
    seatRemaining: CLASS_CONFIG.seatRemaining,
    isOpen: true,
  };
}

async function handleBatchStatus(request: Request): Promise<Response> {
  const pool = getPool();
  if (!pool) {
    return jsonResponse(request, buildBatchFallback(), 200);
  }

  try {
    const result = await pool.query(
      `
      SELECT
        b.id,
        b.name,
        b.start_date,
        b.seat_total,
        b.is_open,
        COUNT(r.id) FILTER (WHERE r.status = 'confirmed')::int AS confirmed_count,
        COUNT(r.id) FILTER (WHERE r.status = 'pending')::int AS pending_count
      FROM batches b
      LEFT JOIN registrations r ON r.batch_id = b.id
      WHERE b.id = $1
      GROUP BY b.id, b.name, b.start_date, b.seat_total, b.is_open
      LIMIT 1
      `,
      [ACTIVE_BATCH_ID]
    );

    const row = result.rows[0] as
      | {
          id: string;
          name: string;
          start_date: string;
          seat_total: number;
          is_open: boolean;
          confirmed_count: number;
          pending_count: number;
        }
      | undefined;

    if (!row) {
      return jsonResponse(request, buildBatchFallback(), 200);
    }

    const seatRemaining = Math.max(
      0,
      Number(row.seat_total) - Number(row.confirmed_count)
    );

    return jsonResponse(
      request,
      {
        ok: true,
        source: "database" as const,
        batchId: row.id,
        name: row.name,
        startDate: row.start_date,
        seatTotal: Number(row.seat_total),
        confirmedCount: Number(row.confirmed_count),
        pendingCount: Number(row.pending_count),
        seatRemaining,
        isOpen: Boolean(row.is_open),
      },
      200
    );
  } catch (err) {
    console.error("batch-status error:", err);
    return jsonResponse(request, buildBatchFallback(), 200);
  }
}

interface RegistrationBody {
  fullName?: unknown;
  whatsapp?: unknown;
  city?: unknown;
  occupation?: unknown;
  selectedPath?: unknown;
  device?: unknown;
  experience?: unknown;
  goal?: unknown;
}

async function handleCreateRegistration(request: Request): Promise<Response> {
  let body: RegistrationBody;
  try {
    body = (await request.json()) as RegistrationBody;
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data pendaftaran tidak valid." },
      400
    );
  }

  const fullName = cleanText(body.fullName, 100);
  const rawWhatsapp = cleanText(body.whatsapp, 30);
  const normalizedWa = normalizeIndonesianPhone(rawWhatsapp);
  const city = cleanText(body.city, 80);
  const occupation = cleanText(body.occupation, 100);
  const selectedPath = body.selectedPath === "B" ? "B" : "A";
  const device =
    cleanText(body.device, 100) ||
    (selectedPath === "B" ? "Laptop (ingin coba AI Agent)" : "HP / Browser");
  const experience = cleanText(body.experience, 120) || "Pemula";
  const goal = cleanText(body.goal, 600);

  if (fullName.length < 2) {
    return jsonResponse(
      request,
      { ok: false, error: "Nama lengkap minimal 2 karakter." },
      400
    );
  }

  if (!normalizedWa) {
    return jsonResponse(
      request,
      {
        ok: false,
        error:
          "Nomor WhatsApp tidak valid. Gunakan format seperti 0812-3456-7890.",
      },
      400
    );
  }

  if (city.length < 2) {
    return jsonResponse(
      request,
      { ok: false, error: "Kota atau domisili minimal 2 karakter." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      {
        ok: false,
        error: "Database pendaftaran belum dikonfigurasi di server ini.",
      },
      503
    );
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO registrations (
        batch_id,
        access_code,
        full_name,
        whatsapp,
        city,
        occupation,
        selected_path,
        device,
        experience,
        goal,
        status
      ) VALUES (
        $1,
        'KA-B1-' || LPAD(nextval('reg_code_b1_seq')::text, 3, '0'),
        $2,
        $3,
        $4,
        $5,
        $6,
        $7,
        $8,
        $9,
        'pending'
      )
      ON CONFLICT (batch_id, whatsapp) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        city = EXCLUDED.city,
        occupation = EXCLUDED.occupation,
        selected_path = EXCLUDED.selected_path,
        device = EXCLUDED.device,
        experience = EXCLUDED.experience,
        goal = EXCLUDED.goal,
        updated_at = NOW()
      RETURNING id, access_code, status, full_name, whatsapp, city, selected_path
      `,
      [
        ACTIVE_BATCH_ID,
        fullName,
        normalizedWa,
        city,
        occupation,
        selectedPath,
        device,
        experience,
        goal,
      ]
    );

    const saved = result.rows[0] as {
      id: string;
      access_code: string;
      status: string;
      full_name: string;
      whatsapp: string;
      city: string;
      selected_path: "A" | "B";
    };

    const pathLabel =
      saved.selected_path === "A"
        ? "Jalur A (HP / Browser, praktis tanpa instalasi)"
        : "Jalur A + B (Laptop dan AI Agent)";

    const whatsappMessage = [
      `Halo ${CLASS_CONFIG.instructor.name}, saya sudah mengisi pendaftaran ${CLASS_CONFIG.brandName} (Batch 1, mulai ${CLASS_CONFIG.startDate}, ${CLASS_CONFIG.format}).`,
      "",
      `Kode Daftar: ${saved.access_code}`,
      `Nama: ${saved.full_name}`,
      `WhatsApp: ${formatWhatsAppDisplay(saved.whatsapp)}`,
      `Kota/Domisili: ${saved.city}`,
      `Aktivitas/Profesi: ${occupation || "-"}`,
      `Perangkat Utama: ${device}`,
      `Pilihan Jalur: ${pathLabel}`,
      `Pengalaman AI: ${experience}`,
      `Tujuan Ikut Kelas: ${goal || "Ingin bisa memakai AI secara praktis dan aman untuk kerja harian"}`,
      "",
      "Mohon info detail jadwal sesi, biaya, dan konfirmasi kursinya. Terima kasih!",
    ].join("\n");

    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    return jsonResponse(
      request,
      {
        ok: true,
        registration: {
          id: saved.id,
          accessCode: saved.access_code,
          status: saved.status,
          fullName: saved.full_name,
          whatsapp: saved.whatsapp,
          selectedPath: saved.selected_path,
        },
        whatsappMessage,
        whatsappUrl,
      },
      201
    );
  } catch (err) {
    console.error("registration POST error:", err);
    return jsonResponse(
      request,
      {
        ok: false,
        error:
          "Gagal menyimpan pendaftaran ke database. Anda tetap bisa kirim langsung lewat WhatsApp.",
      },
      500
    );
  }
}

async function handleAdminLoginPost(request: Request): Promise<Response> {
  let body: { pin?: unknown };
  try {
    body = (await request.json()) as { pin?: unknown };
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format permintaan tidak valid." },
      400
    );
  }

  const pin = typeof body.pin === "string" ? body.pin : "";
  const check = verifyAdminPin(pin);
  if (check.misconfigured) {
    return jsonResponse(
      request,
      { ok: false, error: "Konfigurasi PIN admin belum siap di server." },
      503
    );
  }

  if (!check.ok) {
    await sleep(400);
    return jsonResponse(
      request,
      { ok: false, error: "PIN tidak cocok. Periksa kembali PIN mentor Anda." },
      401
    );
  }

  const session = createAdminToken();
  if (!session) {
    return jsonResponse(
      request,
      { ok: false, error: "Konfigurasi AUTH_SECRET belum siap di server." },
      503
    );
  }

  return jsonResponse(
    request,
    { ok: true, token: session.token, expiresAt: session.expiresAt },
    200
  );
}

async function handleAdminListRegistrations(
  request: Request,
  url: URL
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  const statusParam = url.searchParams.get("status") || "all";
  const queryParam = (url.searchParams.get("q") || "").trim();

  try {
    const statsResult = await pool.query(
      `
      SELECT
        b.seat_total,
        COUNT(r.id)::int AS total,
        COUNT(r.id) FILTER (WHERE r.status = 'pending')::int AS pending,
        COUNT(r.id) FILTER (WHERE r.status = 'confirmed')::int AS confirmed,
        COUNT(r.id) FILTER (WHERE r.status = 'cancelled')::int AS cancelled,
        COUNT(r.id) FILTER (WHERE r.selected_path = 'A')::int AS path_a,
        COUNT(r.id) FILTER (WHERE r.selected_path = 'B')::int AS path_b
      FROM batches b
      LEFT JOIN registrations r ON r.batch_id = b.id
      WHERE b.id = $1
      GROUP BY b.id, b.seat_total
      LIMIT 1
      `,
      [ACTIVE_BATCH_ID]
    );

    const rawStats = statsResult.rows[0] as
      | {
          seat_total: number;
          total: number;
          pending: number;
          confirmed: number;
          cancelled: number;
          path_a: number;
          path_b: number;
        }
      | undefined;

    const seatTotal = Number(rawStats?.seat_total ?? CLASS_CONFIG.seatTotal);
    const confirmed = Number(rawStats?.confirmed ?? 0);

    const stats = {
      total: Number(rawStats?.total ?? 0),
      pending: Number(rawStats?.pending ?? 0),
      confirmed,
      cancelled: Number(rawStats?.cancelled ?? 0),
      pathA: Number(rawStats?.path_a ?? 0),
      pathB: Number(rawStats?.path_b ?? 0),
      seatTotal,
      seatRemaining: Math.max(0, seatTotal - confirmed),
    };

    const filterStatus = ALLOWED_STATUSES.has(statusParam) ? statusParam : null;
    const likePattern = queryParam ? `%${queryParam}%` : null;

    const conditions: string[] = ["batch_id = $1"];
    const params: string[] = [ACTIVE_BATCH_ID];

    if (filterStatus) {
      params.push(filterStatus);
      conditions.push(`status = $${params.length}`);
    }

    if (likePattern) {
      params.push(likePattern);
      const idx = params.length;
      conditions.push(
        `(full_name ILIKE $${idx} OR whatsapp ILIKE $${idx} OR access_code ILIKE $${idx} OR city ILIKE $${idx})`
      );
    }

    const listResult = await pool.query(
      `
      SELECT
        id, access_code, full_name, whatsapp, city, occupation,
        selected_path, device, experience, goal, status, admin_note,
        confirmed_at, created_at, updated_at
      FROM registrations
      WHERE ${conditions.join(" AND ")}
      ORDER BY created_at DESC
      `,
      params
    );

    return jsonResponse(
      request,
      { ok: true, stats, registrations: listResult.rows },
      200
    );
  } catch (err) {
    console.error("admin registrations GET error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal memuat daftar pendaftar." },
      500
    );
  }
}

async function handleAdminPatchRegistration(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  if (!UUID_REGEX.test(id)) {
    return jsonResponse(
      request,
      { ok: false, error: "ID pendaftar tidak valid." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  let body: { status?: unknown; adminNote?: unknown };
  try {
    body = (await request.json()) as { status?: unknown; adminNote?: unknown };
  } catch {
    return jsonResponse(
      request,
      { ok: false, error: "Format data tidak valid." },
      400
    );
  }

  const hasStatus = typeof body.status === "string";
  const hasNote = typeof body.adminNote === "string";

  if (!hasStatus && !hasNote) {
    return jsonResponse(
      request,
      { ok: false, error: "Tidak ada perubahan yang dikirim." },
      400
    );
  }

  if (hasStatus && !ALLOWED_STATUSES.has(body.status as string)) {
    return jsonResponse(
      request,
      { ok: false, error: "Status pendaftar tidak valid." },
      400
    );
  }

  const setClauses: string[] = ["updated_at = NOW()"];
  const params: string[] = [];

  if (hasStatus) {
    const nextStatus = body.status as string;
    params.push(nextStatus);
    const idx = params.length;
    setClauses.push(`status = $${idx}`);
    setClauses.push(
      `confirmed_at = CASE WHEN $${idx} = 'confirmed' THEN NOW() ELSE NULL END`
    );
  }

  if (hasNote) {
    const nextNote = (body.adminNote as string).trim().slice(0, 500);
    params.push(nextNote);
    setClauses.push(`admin_note = $${params.length}`);
  }

  params.push(id);
  const idIdx = params.length;

  try {
    const result = await pool.query(
      `
      UPDATE registrations
      SET ${setClauses.join(", ")}
      WHERE id = $${idIdx}
      RETURNING
        id, access_code, full_name, whatsapp, city, occupation,
        selected_path, device, experience, goal, status, admin_note,
        confirmed_at, created_at, updated_at
      `,
      params
    );

    if (result.rows.length === 0) {
      return jsonResponse(
        request,
        { ok: false, error: "Data pendaftar tidak ditemukan." },
        404
      );
    }

    return jsonResponse(
      request,
      { ok: true, registration: result.rows[0] },
      200
    );
  } catch (err) {
    console.error("admin registration PATCH error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal memperbarui data pendaftar." },
      500
    );
  }
}

async function handleAdminDeleteRegistration(
  request: Request,
  id: string
): Promise<Response> {
  if (!isAuthorizedAdmin(request)) {
    return jsonResponse(
      request,
      { ok: false, error: "Akses ditolak. Silakan login terlebih dahulu." },
      401
    );
  }

  if (!UUID_REGEX.test(id)) {
    return jsonResponse(
      request,
      { ok: false, error: "ID pendaftar tidak valid." },
      400
    );
  }

  const pool = getPool();
  if (!pool) {
    return jsonResponse(
      request,
      { ok: false, error: "DATABASE_URL belum dikonfigurasi." },
      503
    );
  }

  try {
    const result = await pool.query(
      "DELETE FROM registrations WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return jsonResponse(
        request,
        { ok: false, error: "Data pendaftar tidak ditemukan." },
        404
      );
    }

    return jsonResponse(request, { ok: true, deletedId: id }, 200);
  } catch (err) {
    console.error("admin registration DELETE error:", err);
    return jsonResponse(
      request,
      { ok: false, error: "Gagal menghapus data pendaftar." },
      500
    );
  }
}

const apiHandler = {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(request),
      });
    }

    const url = new URL(request.url);
    const path = normalizePath(url.pathname);
    const method = request.method.toUpperCase();

    if (path === "/health" && method === "GET") {
      return jsonResponse(
        request,
        { ok: true, service: "kelas-ai-praktis-api" },
        200
      );
    }

    if (path === "/batch-status" && method === "GET") {
      return handleBatchStatus(request);
    }

    if (path === "/registrations" && method === "POST") {
      return handleCreateRegistration(request);
    }

    if (path === "/admin/login") {
      if (method === "GET") {
        return jsonResponse(
          request,
          { authenticated: isAuthorizedAdmin(request) },
          200
        );
      }
      if (method === "POST") {
        return handleAdminLoginPost(request);
      }
      if (method === "DELETE") {
        return jsonResponse(request, { ok: true }, 200);
      }
    }

    if (path === "/admin/registrations" && method === "GET") {
      return handleAdminListRegistrations(request, url);
    }

    const adminIdMatch = path.match(/^\/admin\/registrations\/([^/]+)$/);
    if (adminIdMatch) {
      const id = decodeURIComponent(adminIdMatch[1]);
      if (method === "PATCH") {
        return handleAdminPatchRegistration(request, id);
      }
      if (method === "DELETE") {
        return handleAdminDeleteRegistration(request, id);
      }
    }

    return jsonResponse(
      request,
      { ok: false, error: "Endpoint tidak ditemukan." },
      404
    );
  },
};

export default apiHandler;
