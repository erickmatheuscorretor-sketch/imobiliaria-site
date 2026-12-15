# Erick Hossotani Imóveis — Portal Imobiliário Boutique

Portal imobiliário de médio e alto padrão desenvolvido para **Erick Hossotani Imóveis** (`CRECI 329556-F`), com foco no mercado de **Presidente Prudente – SP e região**.

---

## Tecnologias Principais

- **Next.js (App Router)** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (design editorial boutique em off-white, bege quente, French Blue, Azul Imperial, grafite e champagne discreto)
- **Motion** (scroll reveal com respeito a `prefers-reduced-motion` e fallback `<noscript>`)
- **Supabase** (PostgreSQL, Row Level Security, Auth e Storage com buckets público e privado)
- **Leaflet / OpenStreetMap** (mapas individuais com exibição exata ou aproximada e atribuição oficial)
- **Sharp + Zod** (remoção de metadados EXIF/GPS, normalização WebP e validação server-side)
- **Vitest** (testes automatizados)

---

## Estrutura de Rotas

### Públicas
- `/` — Página inicial cinematográfica com busca integrada, diferenciais, seção editorial, imóveis em destaque do banco, categorias, etapas de atendimento, sobre o corretor e CTA/formulário.
- `/imoveis` — Catálogo completo com filtros avançados (finalidade, tipo, bairro, valor mínimo/máximo, dormitórios, código, imóveis de luxo e ordenação) e paginação.
- `/imovel/[slug]` — Página individual com galeria automática a cada 5s (pausa explícita, hover, swipe e lightbox), ficha técnica, mapa interativo, WhatsApp com mensagem dinâmica preenchida, formulário de contato e imóveis semelhantes.
- `/politica-de-privacidade` e `/termos-de-uso` — Páginas legais e conformidade LGPD.
- `/sitemap.xml` e `/robots.txt` — Gerados dinamicamente apenas com imóveis publicados e disponíveis.

### Administrativas (`noindex, nofollow`)
- `/admin/login` — Autenticação real por e-mail e senha (sem cadastro público).
- `/admin` — Dashboard com métricas reais do portfólio e imóveis mais visualizados.
- `/admin/imoveis` — Tabela administrativa com filtros, alteração rápida de destaque/publicação e exclusão confirmada.
- `/admin/imoveis/novo` — Cadastro completo + upload múltiplo com remoção de EXIF e pré-visualização.
- `/admin/imoveis/[id]/editar` — Edição completa, reordenação acessível (drag-and-drop e botões) e escolha de foto principal.
- `/admin/leads` — Gestão de contatos recebidos (`Novo`, `Em atendimento`, `Concluído`).

---

## 1. Instalação Local

```bash
npm install
```

Copie o arquivo de exemplo de variáveis de ambiente:

```bash
cp .env.example .env.local
```

(No Windows PowerShell: `Copy-Item .env.example .env.local`)

---

## 2. Configuração do Supabase

### 2.1. Criar projeto e obter credenciais
1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Em **Project Settings → API Keys**, copie:
   - `Project URL` (em **Project Settings → Data API** ou **API Keys**) → `NEXT_PUBLIC_SUPABASE_URL`
   - `Publishable key` (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `Secret key` (`sb_secret_...`) → `SUPABASE_SECRET_KEY` *(nunca exponha esta chave no navegador ou em commits)*.

### 2.2. Executar a Migration SQL (Tabelas, RLS e Storage)
1. No painel do Supabase, abra **SQL Editor**.
2. Copie e execute o conteúdo integral do arquivo:
   `supabase/migrations/202612140001_initial_schema.sql`
3. Isso criará automaticamente:
   - `public.admin_users` e função `public.is_admin()`
   - `public.properties` (dados públicos)
   - `public.property_private_locations` (CEP, rua, número e coordenadas exatas protegidas por RLS apenas para admins)
   - `public.property_images`
   - `public.leads`
   - Função segura `public.increment_property_view(target_slug)`
   - Buckets `property-media-public` (anúncios publicados) e `property-media-private` (rascunhos e despublicados) com suas políticas RLS.

### 2.3. Criar o Primeiro Administrador (Provisionamento Manual Seguro)
O cadastro público de administradores é desabilitado por segurança. Para criar seu acesso:

1. No Supabase, vá em **Authentication → Users → Add user → Create new user** e cadastre o e-mail e a senha do corretor (ex.: Erick Hossotani).
2. Copie o **User UID** (`id`) gerado na tabela de usuários.
3. No **SQL Editor**, execute (substituindo os valores reais):

```sql
insert into public.admin_users (user_id, email, full_name)
values (
  'COLE-AQUI-O-UUID-DO-USUARIO',
  'seu-email@dominio.com',
  'Erick Hossotani'
);
```

4. Acesse `/admin/login` e entre com o e-mail e senha cadastrados.

---

## 3. Variáveis de Ambiente (`.env.local`)

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_COLE_AQUI_SUA_CHAVE_PUBLICAVEL
SUPABASE_SECRET_KEY=sb_secret_COLE_AQUI_SUA_CHAVE_SECRETA

# Opcional: exibe o e-mail no rodapé e na Política de Privacidade apenas se preenchido
NEXT_PUBLIC_CONTACT_EMAIL=

# Analytics e Mídia Paga (opcionais; ativados apenas após consentimento LGPD)
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_GOOGLE_ADS_ID=
NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL=
NEXT_PUBLIC_META_PIXEL_ID=
```

---

## 4. Executar Localmente

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Comandos de Verificação
- **Testes automatizados**: `npm run test`
- **Checagem TypeScript**: `npm run typecheck`
- **Lint**: `npm run lint`
- **Build de produção**: `npm run build`

---

## 5. Deploy na Vercel + GitHub

1. Suba o repositório para o GitHub (certificando-se de que `.env.local` está ignorado pelo `.gitignore`).
2. Importe o projeto na [Vercel](https://vercel.com).
3. Cadastre todas as variáveis de ambiente do `.env.example` nas **Environment Variables** da Vercel (atualize `NEXT_PUBLIC_SITE_URL` para o domínio final `https://...`).
4. Faça o deploy. Após configurar o domínio personalizado na Vercel:
   - Adicione a URL final nas configurações de **Authentication → URL Configuration** (`Site URL` e `Redirect URLs`) do Supabase.
   - Envie o endereço `https://seu-dominio.com.br/sitemap.xml` ao Google Search Console.
