# Skills e recursos do ImPulsa

O Codex encontra as skills versionadas em `.agents/skills/` ao trabalhar neste repositório. Você pode chamá-las pelo nome, como `$planejar-ifstart` ou `$unslop`. O perfil de revisão fica em `.codex/agents/`.

## Frontend e qualidade

Para animar o indicador de sequência de dias, use [`$rossark-motion-skill`](.agents/skills/rossark-motion-skill/SKILL.md). No React web do ImPulsa, aplique os princípios de movimento com CSS ou SVG e respeite a preferência por movimento reduzido. Os templates incluídos são para React Native e SwiftUI. [Origem e licença MIT](https://github.com/rossark0/rossark-motion-skill/tree/9b20964e32f07f8ac7e2948cd175746fa4a7712f)

| Recurso | Quando usar | Origem |
| --- | --- | --- |
| [`unslop`](.agents/skills/unslop/SKILL.md) | Refinar a identidade visual de telas existentes, com foco em composição, tipografia, espaçamento e uso de imagens | Cópia da skill local de [Damir Sokolovsky](https://github.com/heydamir/unslop), CC BY 4.0 |
| [`impeccable`](.agents/skills/impeccable/SKILL.md) | Planejar, revisar ou polir uma tela, com atenção a acessibilidade, usabilidade e responsividade | Cópia da versão local 4.8.0 de [Paul Bakaus](https://github.com/pbakaus/impeccable/tree/skill-v4.8.0), Apache 2.0 |
| [`playwright-cli`](.agents/skills/playwright-cli/SKILL.md) | Abrir o protótipo, reproduzir um fluxo, inspecionar a árvore de acessibilidade e registrar uma captura | [Microsoft Playwright CLI](https://github.com/microsoft/playwright-cli), Apache 2.0 |
| [`frontend-a11y`](.agents/skills/frontend-a11y/SKILL.md) | Conferir rótulos, foco, navegação por teclado e semântica nos controles do catálogo e em novos formulários | [ECC `frontend-a11y`](https://github.com/affaan-m/ECC/blob/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/skills/frontend-a11y/SKILL.md), MIT |
| [`e2e-testing`](.agents/skills/e2e-testing/SKILL.md) | Orientar a escrita de testes de ponta a ponta quando o projeto adotar uma suíte automatizada | [ECC `e2e-testing`](https://github.com/affaan-m/ECC/blob/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/skills/e2e-testing/SKILL.md), MIT |

Em Windows, o iniciador do Impeccable fica em `.agents/skills/impeccable/scripts/impeccable.cmd`. Consulte a skill antes de executar o comando. Ela pode buscar o executável oficial na primeira utilização.

## Planejamento e revisão

- **`$planejar-ifstart`** adapta o [comando `/plan` do ECC](https://github.com/affaan-m/ECC/blob/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/commands/plan.md) para uma [skill do Codex](.agents/skills/planejar-ifstart/SKILL.md). Use para propostas, backlog e dependências antes de implementar.
- **`revisor-react`** adapta o [agente `react-reviewer` do ECC](https://github.com/affaan-m/ECC/blob/4adeee6732a12d1540f49a4d50a38ce8c97f9a53/agents/react-reviewer.md) para um [perfil do Codex](.codex/agents/revisor-react.toml). Você pode pedir `Use o agente revisor-react para revisar este diff`. Seu foco é encontrar regressões de comportamento, problemas de acessibilidade e falhas de estado no React.

As cópias e adaptações do ECC usam a [licença MIT do projeto de origem](.agents/skills/LICENSE-ECC.txt). As skills de frontend que já estavam instaladas na máquina, como `frontend-design` e `web-design-guidelines`, também podem complementar essas revisões quando estiverem disponíveis na sessão.

## Playwright CLI

Depois de [configurar o Supabase](README.md#rodar-no-windows) e iniciar o Vite em `frontend/`, execute os comandos abaixo na raiz do repositório. Substitua a URL pela que o Vite exibir.

```sh
npm exec --yes --package=@playwright/cli@0.1.25 -- playwright-cli open http://localhost:5173
npm exec --yes --package=@playwright/cli@0.1.25 -- playwright-cli snapshot
npm exec --yes --package=@playwright/cli@0.1.25 -- playwright-cli close
```

Use `npm.cmd` no PowerShell se a política local bloquear `npm.ps1`. Se a máquina precisar baixar o Chromium usado pelo CLI, execute `npm exec --yes --package=@playwright/cli@0.1.25 -- playwright-cli install-browser chromium` antes de abrir a página. O comando `snapshot` lista as referências atuais dos elementos para interações como `click` e `fill`. Consulte a [documentação do CLI](https://github.com/microsoft/playwright-cli) para outros comandos.
