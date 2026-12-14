import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { leadInputSchema } from "@/lib/validation";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`lead:${ip}`, 8, 15 * 60 * 1000);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Muitas solicitações enviadas em sequência. Aguarde alguns minutos ou entre em contato diretamente pelo WhatsApp.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Dados inválidos.";
    return NextResponse.json(
      { error: firstIssue, issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Se o honeypot foi preenchido por robô, responde sucesso silencioso sem gravar
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      {
        error:
          "O sistema de contatos ainda está sendo configurado. Utilize o WhatsApp para atendimento imediato.",
      },
      { status: 503 }
    );
  }

  let verifiedPropertyId: string | null = null;
  let verifiedPropertyTitle = parsed.data.property_title || null;
  let verifiedPropertyCode = parsed.data.property_code || null;

  if (parsed.data.property_id) {
    const { data: prop } = await service
      .from("properties")
      .select("id, title, code, published, status")
      .eq("id", parsed.data.property_id)
      .maybeSingle();

    if (prop && prop.published && prop.status === "disponivel") {
      verifiedPropertyId = prop.id;
      verifiedPropertyTitle = prop.title;
      verifiedPropertyCode = prop.code;
    }
  }

  const { error } = await service.from("leads").insert({
    property_id: verifiedPropertyId,
    property_title: verifiedPropertyTitle,
    property_code: verifiedPropertyCode,
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    message: parsed.data.message,
    source_url: parsed.data.source_url || null,
    lgpd_consent: true,
    status: "novo",
  });

  if (error) {
    return NextResponse.json(
      { error: "Não foi possível registrar seu contato. Tente novamente." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, message: "Contato enviado com sucesso." },
    { status: 201 }
  );
}
