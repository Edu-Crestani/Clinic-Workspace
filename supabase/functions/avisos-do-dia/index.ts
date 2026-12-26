// Envia o resumo dos atendimentos de hoje para cada aparelho inscrito.
// Horário de Brasília (UTC-3). Executar todo dia às 07:00 (10:00 UTC).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async () => {
  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  webpush.setVapidDetails(
    "mailto:contato@exemplo.com",
    Deno.env.get("VAPID_PUBLIC_KEY")!,
    Deno.env.get("VAPID_PRIVATE_KEY")!
  );

  const hojeBrasilia = new Date(Date.now() - 3 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data: inscricoes, error } = await sb
    .from("push_inscricoes")
    .select("endpoint, user_id, dados");
  if (error) return new Response(error.message, { status: 500 });

  const porUsuario = new Map<string, any[]>();
  for (const i of inscricoes ?? []) {
    if (!porUsuario.has(i.user_id)) porUsuario.set(i.user_id, []);
    porUsuario.get(i.user_id)!.push(i);
  }

  let enviados = 0;
  for (const [userId, lista] of porUsuario) {
    const { data: linha } = await sb
      .from("consultorio")
      .select("payload")
      .eq("user_id", userId)
      .maybeSingle();
    const p = linha?.payload ?? {};
    const pacientes: any[] = p.pacientes ?? [];
    const local = p.perfil?.endereco || "Consultório";

    const atendimentos = (p.agenda ?? [])
      .filter((a: any) => a.d === hojeBrasilia)
      .sort((a: any, b: any) => (a.t < b.t ? -1 : 1));
    if (atendimentos.length === 0) continue;

    const linhas = atendimentos.slice(0, 6).map((a: any) => {
      const pac = pacientes.find((x: any) => x.id === a.p);
      return `${a.t} · ${pac?.nome ?? "Paciente"} · ${a.tipo} · ${local}`;
    });
    const titulo = atendimentos.length === 1
      ? "Atendimento hoje"
      : `${atendimentos.length} atendimentos hoje`;
    const payload = JSON.stringify({ title: titulo, body: linhas.join("\n"), url: "./" });

    for (const i of lista) {
      try {
        await webpush.sendNotification(i.dados, payload);
        enviados++;
      } catch (err: any) {
        // aparelho não existe mais: remove a inscrição
        if (err?.statusCode === 404 || err?.statusCode === 410) {
          await sb.from("push_inscricoes").delete().eq("endpoint", i.endpoint);
        }
      }
    }
  }

  return new Response(JSON.stringify({ enviados }), {
    headers: { "Content-Type": "application/json" },
  });
});
