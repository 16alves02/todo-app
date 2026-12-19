# Todo App

Gestor de tarefas no browser, feito com HTML, CSS e JavaScript vanilla. Sem framework, sem build e sem conta: as tarefas ficam guardadas no browser com `localStorage`.

**[Abrir a demo](https://todo-app-16alves02.vercel.app)** · [English](README.md)

![Vista desktop](https://todo-app-16alves02.vercel.app/screenshot-desktop.png)

![Vista desktop em inglês](https://todo-app-16alves02.vercel.app/screenshot-desktop-en.png)

A interface segue a linguagem visual do [meu portefólio](https://16alves02.pages.dev/): fundo creme (`#F5F3ED` / `#FDFDF1`), tinta quase preta (`#191919`), laranja de sinal (`#FF6B00`, com `#C64B1B` para contraste em texto), cinzentos quentes, etiquetas mono e tipografia expressiva em maiúsculas. Só fontes do sistema, por isso a página não faz pedidos externos.

## Funcionalidades

- Adicionar tarefas com o botão ou com a tecla Enter.
- Editar uma tarefa no próprio sítio (botão de edição ou duplo clique), guardar com Enter e cancelar com Escape.
- Marcar tarefas como concluídas ou ativas outra vez.
- Filtrar por todas, ativas ou concluídas, com contador em cada filtro.
- Contadores de total / ativas / concluídas e barra de progresso.
- Apagar tarefas individuais ou limpar todas as concluídas.
- Guardar no browser com `localStorage`, no mesmo formato das versões anteriores, por isso as listas existentes carregam sem alterações.
- Estados vazios para cada filtro, com uma dica do passo seguinte.
- Navegação por teclado com foco visível, etiquetas acessíveis, filtros com `aria-pressed` e anúncios para leitores de ecrã ao adicionar, editar, concluir, apagar e limpar.
- Layout responsivo para desktop e telemóvel, com suporte a movimento reduzido.
- Página 404 própria, na mesma linguagem visual.
- Interface em português e inglês (interruptor PT/EN, `?lang=en` / `?lang=pt`, preferência guardada em `localStorage` numa chave própria; português por omissão). Filtros, contadores, edição inline, estados vazios e a data seguem o idioma ativo, e trocar de idioma nunca toca na lista de tarefas.

## Tecnologias

| Tecnologia | Utilização |
| --- | --- |
| HTML | Estrutura da página e elementos semânticos |
| CSS | Layout editorial, comportamento responsivo e estados de foco |
| JavaScript | Eventos, atualizações do DOM e estado da aplicação (`scripts.js`) |
| Módulo de lógica pura | Filtros, contadores, edição e limpeza dos dados guardados (`todo-core.js`), partilhado com os testes |
| `localStorage` | Guardar tarefas entre visitas no mesmo browser |
| SVG inline | Ícones da interface, sem fonte de ícones nem dependência de CDN |

## Como funciona

As tarefas vivem num array JavaScript. Quando a lista muda, a app guarda o array atualizado no `localStorage`, na chave `todos`, como uma lista de objetos `{ id, text, completed }`, e desenha a lista filtrada visível. A chave e o formato são os mesmos das versões anteriores: listas guardadas antes deste redesign, incluindo ids numéricos, carregam sem migração nem perda de dados. Entradas danificadas ou incompletas são tratadas no carregamento em vez de partirem a app.

As tarefas guardadas pertencem ao browser e ao dispositivo onde foram criadas. Não há backend, contas de utilizador nem sincronização entre dispositivos.

## Correr localmente

Não é preciso instalar nada nem fazer build para usar a app.

```bash
git clone https://github.com/16alves02/todo-app.git
cd todo-app
```

Abre o `index.html` num browser moderno, ou serve a pasta com qualquer servidor de ficheiros estáticos.

## Testes e verificações

A lógica pura em `todo-core.js` tem testes unitários com o test runner incluído no Node.js. Sem dependências para instalar:

```bash
npm test        # testes unitários da lógica das tarefas
npm run check   # sintaxe dos dois scripts e depois os testes
```

Os testes cobrem a compatibilidade com o formato guardado das versões anteriores, o carregamento de dados antigos ou danificados sem perder tarefas, ids duplicados, adicionar / concluir / editar / apagar / limpar concluídas, filtros, contadores e resolução de idioma (`?lang` antes da preferência guardada, português por omissão).

O GitHub Actions também corre em pushes e pull requests para `main`, a verificar a sintaxe JavaScript e as referências a ficheiros locais. Os testes unitários correm por agora localmente com `npm test`; juntá-los ao workflow está pendente. A interação no browser (teclado, foco, layout responsivo) é verificada manualmente e com browser headless durante o desenvolvimento; ainda não há uma suite end-to-end automática no repositório.

## Limitações conhecidas

- As tarefas ficam guardadas apenas no browser onde foram criadas.
- Não há autenticação, backend, sincronização entre dispositivos nem suite end-to-end automática.
- Os ids combinam o instante atual com um contador. Chega para um projeto pequeno, mas não é um sistema de ids de uso geral.

## Descrição sugerida do repositório

> Gestor de tarefas em HTML, CSS e JavaScript vanilla, na linguagem visual do meu portefólio. Adicionar, editar, filtrar e concluir tarefas, guardadas em localStorage. Sem framework, sem build.

## Autor

Leonardo Alves · [@16alves02](https://github.com/16alves02) · [Portefólio](https://16alves02.pages.dev/)

Consulta o [LICENSE](LICENSE) para os termos de utilização deste código.
