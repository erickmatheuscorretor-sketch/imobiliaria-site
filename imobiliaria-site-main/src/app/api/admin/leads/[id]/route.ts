import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { createSupabaseServiceClient } from "@/lib/supabase/admin";
import { leadStatusSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "Chave secreta do Supabase (SUPABASE_SECRET_KEY) não configurada." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = leadStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Status de atendimento inválido." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const { data, error } = await service
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Não foi possível atualizar o lead." },
      { status: 400 }
    );
  }

  return NextResponse.json({ lead: data });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const service = createSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "Chave secreta do Supabase (SUPABASE_SECRET_KEY) não configurada." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const { error } = await service.from("leads").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Não foi possível excluir o lead." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}
