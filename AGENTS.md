# Instruções do ImPulsa

Leia [CONTEXTO.MD](CONTEXTO.MD) para entender o público, o estado do protótipo e o escopo do produto. Consulte [SKILLS.MD](SKILLS.MD) ao planejar, revisar ou validar trabalho no repositório.

## Desenvolvimento

- O aplicativo roda em `frontend/` com React, Vite e npm. Preserve os fluxos existentes ao alterar a navegação, a busca, os filtros, os detalhes ou os favoritos.
- Use português brasileiro na interface, na documentação da equipe e nos textos de revisão.
- Ao publicar oportunidades, confira fonte, link de destino, prazo e público elegível. Identifique dados de demonstração como exemplos. Use o documento oficial aplicável ao curso para regras de horas complementares.
- Em alterações de interface, confira navegação por teclado, foco, rótulos dos controles e comportamento em tela estreita.

## Comandos do projeto

Configure o Supabase conforme o [README](README.md#rodar-no-windows).

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
npm.cmd run lint
npm.cmd run build
```

Abra a URL local exibida pelo Vite. Para mudanças de fluxo, confira também o cenário afetado no navegador com o [Playwright CLI](SKILLS.MD#playwright-cli).

## Fluxo no GitHub

Trabalhe em uma branch, revise `git status` e o diff, e adicione apenas os arquivos da tarefa. Faça commit com uma descrição do resultado e envie a branch ao repositório da equipe. Use pull requests para revisar mudanças que serão integradas à `main`.

```sh
git status --short
git add -- <arquivos-da-tarefa>
git diff --cached --check
git diff --cached
git commit -m "docs: descreve a mudança"
git push -u origin HEAD
```
