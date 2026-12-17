# Sapion Magister — Site

Site institucional da **Sapion Magister**, a plataforma de formação de professores da Sapion. Apresenta a plataforma para redes municipais de ensino, as trilhas de aprendizagem e seus cursos, o blog, os materiais gratuitos e os canais de contato.

## Páginas

| Rota                           | Conteúdo                                              |
| ------------------------------ | ----------------------------------------------------- |
| `/`                            | Home focada em redes municipais                       |
| `/[trilha]`                    | Trilhas de aprendizagem e o catálogo de cursos de cada uma |
| `/blog`                        | Blog, com páginas por categoria e busca               |
| `/blog/[slug]`                 | Artigo do blog                                        |
| `/materiais-gratuitos`         | Lista de materiais gratuitos                          |
| `/material-gratuito/[slug]`    | Página de download de um material                     |
| `/contato`                     | Contato                                               |

## Stack

- **Next.js 16**: App Router, React 19, TypeScript strict
- **Tailwind CSS v4**: tokens de design em oklch
- **shadcn/ui**: primitivos Base UI
- **Lucide React** e SVGs próprios para ícones

## Pré-requisitos

- [Node.js](https://nodejs.org/) 24+

## Rodando localmente

```bash
npm install
npm run dev
```

O site abre em http://localhost:3000.

## Comandos

```bash
npm run dev       # servidor de desenvolvimento
npm run build     # build de produção
npm run start     # serve o build de produção
npm run lint      # ESLint
npm run typecheck # checagem de tipos
npm run check     # lint + typecheck + build
```

### Com Docker

```bash
docker compose up app --build # build e execução em produção
docker compose up dev --build # modo de desenvolvimento na porta 3001
```

## Variáveis de ambiente

Crie um `.env.local` na raiz quando precisar delas:

| Variável                          | Uso                                                                       |
| --------------------------------- | ------------------------------------------------------------------------- |
| `MAGISTER_API_URL`                | Plataforma de onde vem o catálogo. Padrão: `https://appmagister.com.br`; para usar a plataforma local, `http://localhost` |
| `NEXT_PUBLIC_SITE_URL`            | Origem pública do site, usada nas URLs de Open Graph                      |
| `NEXT_PUBLIC_CONTACT_ENDPOINT`    | Endpoint que recebe as solicitações de proposta, os contatos e os downloads de materiais (POST JSON) e os entrega em comercial@sapion.com.br |
| `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` | Endpoint que recebe as inscrições na newsletter (POST JSON)               |

Sem `NEXT_PUBLIC_CONTACT_ENDPOINT`, a solicitação de proposta e o formulário de contato abrem, no aplicativo de e-mail do visitante, uma mensagem pronta para comercial@sapion.com.br. A newsletter avisa que o envio ainda não está configurado.

## Publicação

Cada push na `main` publica o site no GitHub Pages pelo workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml): https://devsapion.github.io/site-magister/

O Pages só serve arquivos estáticos, então o workflow gera um export estático (`STATIC_EXPORT=true`) servido sob `/site-magister`. Para reproduzir localmente:

```bash
STATIC_EXPORT=true NEXT_PUBLIC_BASE_PATH=/site-magister npm run build # gera a pasta out/
```

Sem `STATIC_EXPORT`, o build continua gerando o servidor standalone usado pelo Docker.

As solicitações de proposta, os contatos e os downloads de materiais são recebidos por um script na conta Google da Sapion, que os guarda em uma planilha e avisa comercial@sapion.com.br. A instalação está em [`scripts/lead-inbox/README.md`](scripts/lead-inbox/README.md).

Os endpoints são cadastrados com os mesmos nomes em **Settings → Secrets and variables → Actions → Variables**. O workflow os repassa ao build na publicação seguinte.

## Conteúdo

### Catálogo: trilhas, cursos, aulas e professores

Vem da API pública da plataforma, `GET https://appmagister.com.br/api/public/catalog` (controller `PublicCatalogApi`), sem cópia neste repositório. O que for publicado, editado ou ocultado na plataforma aparece aqui sozinho:

- **GitHub Pages**: na próxima publicação. O workflow roda a cada push na `main` e a cada seis horas; para não esperar, use **Actions → Deploy to GitHub Pages → Run workflow**.
- **Servidor (Docker, `next start`)**: em até uma hora, sem novo build.

Se a plataforma estiver fora do ar, o build falha e o site publicado continua como estava.

Ficam neste repositório só os complementos visuais e editoriais:

- `trilhaVisuals`, em `home-content.ts`: cores, ícone e pose da Magis de cada trilha. Trilha nova na plataforma entra com o roxo da marca até ganhar os seus.
- `src/lib/magister/courses.ts`: limites de caracteres da descrição dos cursos (`DESCRIPTION_LIMIT`) e da biografia abaixo do nome do professor (`BIO_LIMIT`).

### Blog

Os posts ficam em `src/lib/magister/blog-posts.json`, atualizado por `scripts/sync_wp_blog.py`, que importa os posts do WordPress.

## Estrutura

```
src/
  app/                    # rotas do Next.js
  components/
    ui/                   # primitivos shadcn/ui
    sites/magister/       # componentes do site (home, trilhas, blog)
  lib/magister/           # cliente da API do catálogo, posts e materiais
public/
  sites/magister/         # imagens, fontes e demais assets
scripts/                  # scripts de sincronização de conteúdo
docs/research/magister/   # referências de layout
```
