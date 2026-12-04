# Backlog do IFstart

A primeira demonstração deve permitir que um estudante de TDS do IFSul encontre uma vaga compatível, identifique uma habilidade pedida, encontre um curso ou projeto relacionado, abra a fonte oficial, salve a oportunidade e consulte as regras de horas complementares.

O protótipo de partida, no commit `1395d01`, já tem busca, filtros e telas de detalhes. O [catálogo](frontend/src/data.js) usa exemplos, os botões de candidatura e acesso estão sem destino e os favoritos se perdem ao recarregar. Projetos e horas complementares ainda precisam de um espaço na [interface](frontend/src/App.jsx). Veja também o [contexto do projeto](CONTEXTO.MD).

## Requisitos e pontos a confirmar

- **Desafio.** O material *CBL-DESAFIO-FINAL*, nas páginas 16 e 17, pede IA aplicada a um problema real, limpeza de dados reais, análise exploratória e automação. A parte técnica funcional é avaliada e entregue antes do pitch e pode rodar separadamente da interface. A documentação precisa registrar as *Guiding Questions*, as respostas e as fontes dos dados. **A confirmar** com o professor o prazo, o formato de envio e as evidências específicas esperadas.
- **Uso de IA acordado.** Interpretar requisitos das vagas, verificar elegibilidade por curso e recomendar oportunidades conforme habilidades autodeclaradas, interesses e modalidade preferida. Quando faltar uma ou duas habilidades, indicar capacitação relacionada. Ver os casos de validação no [contexto](CONTEXTO.MD).
- **Fontes externas.** **A confirmar** como acessar e reutilizar dados do Workalove, do SUAP e dos canais do IFSul. O plano parte de um catálogo com curadoria manual e links oficiais. A automação pode processar uma base cuja reutilização tenha sido confirmada enquanto o acesso direto às fontes é avaliado.
- **Horas complementares.** **A confirmar** com a coordenação a versão aplicável à turma e as regras de contagem antes de publicar valores ou cálculos. [Regulamento de atividades complementares do TDS de Sapucaia do Sul](https://intranet.ifsul.edu.br/catalogo/download/documento/2594)

## Perguntas em aberto para a equipe

- [ ] **Fontes do n8n.** Quais fontes de vagas, cursos e projetos alimentarão a primeira versão? Para cada fonte escolhida, registrar o endereço, a forma de acesso e as condições de reutilização.
- [ ] **Público da primeira entrega.** A primeira versão atenderá apenas estudantes de TDS ou incluirá também estudantes de ADS? Essa decisão define quais perfis e requisitos de escolaridade testar na demonstração.
- [ ] **Regra do streak.** Qual ação contará como um dia de atividade? Entre as opções discutidas estão abrir a plataforma, salvar uma oportunidade ou acessar um curso ou projeto. Registrar a regra escolhida com um exemplo.

## Tarefas priorizadas

**P0** prepara a entrega técnica ou resolve uma dependência institucional. **P1** fecha a demonstração web. **P, M e G** indicam esforço relativo pequeno, médio e grande.

| Prioridade | ID | Tarefa | Resultado esperado | Critério de aceite | Dependências | Esforço |
| --- | --- | --- | --- | --- | --- | --- |
| P0 | IF-01 | Fechar o recorte do Desafio | Problema, público e escopo acordados | Registrar o *Challenge* escolhido, priorizar as perguntas de pesquisa e associar cada requisito técnico a uma evidência de entrega. | — | M |
| P0 | IF-02 | Levantar fontes e montar uma amostra real | Base de vagas e referências curriculares, com itens para o catálogo web | Registrar origem, data de consulta e condição de reutilização. Verificar elegibilidade e prazo das vagas e os links de cursos e projetos selecionados. | IF-01 para fechar o recorte | M |
| P0 | IF-03 | Padronizar e limpar os dados | Base tratada e formato compartilhado com o frontend | Uma nova execução trata duplicatas, campos ausentes, datas e termos equivalentes. Cada registro mantém ID estável e fonte rastreável. | IF-02 | M |
| P0 | IF-04 | Fazer a análise exploratória | Relatório sobre a amostra antes de aplicar a IA | Mostrar volume por fonte, dados faltantes, escolaridade exigida e habilidades recorrentes. Explicitar os limites da amostra. | IF-03 | M |
| P0 | IF-05 | Interpretar vagas e recomendar por perfil | Vagas elegíveis com explicação e capacitação relacionada | Conferir a saída em uma amostra real revisada por pessoas. Testar escolaridade incompatível e perfil elegível com uma ou duas habilidades ausentes. | IF-03, IF-04 | G |
| P0 | IF-06 | Automatizar o processamento no n8n | Execução repetível a partir de uma entrada aprovada | Acionar o fluxo com um novo arquivo ou outro gatilho acordado e gerar a base tratada e a saída de IA sem ajustes manuais entre etapas. | IF-03, IF-05 | M |
| P0 | IF-07 | Confirmar regras de horas complementares | Referência aplicável à turma | Registrar a versão do documento, a turma abrangida, os tipos de atividade, os limites e os comprovantes exigidos. | — | P |
| P0 | IF-08 | Fechar a entrega técnica e a documentação | Pacote funcional para avaliação antes do pitch | Outra pessoa consegue rodar o fluxo com dados reais. O pacote contém perguntas de pesquisa com respostas e fontes, análise exploratória e evidências de IA e automação. | IF-01 a IF-06 | M |
| P1 | IF-09 | Incluir perfil do aluno e atualizar catálogo, busca e filtros | Vagas, cursos, programas e projetos navegáveis | O aluno informa habilidades, interesses e modalidade preferida e consulta recomendações. A busca e os filtros continuam funcionando. Projetos aparecem no catálogo. Os itens mostram fonte, situação e prazo quando aplicável. Exemplos ficam identificados. | IF-03 para integrar a base | G |
| P1 | IF-10 | Conectar os links de candidatura e acesso | Próxima ação disponível nos detalhes | Uma vaga aberta leva à candidatura e um curso ou projeto leva à página correspondente. Itens encerrados ou sem destino exibem uma situação clara. | IF-02, IF-09 | M |
| P1 | IF-11 | Criar a aba de horas complementares | Consulta por tipo de atividade | Mostrar carga aproveitável, limites e comprovantes com referência oficial. Se a vigência ainda estiver em confirmação, mostrar a fonte e o status da consulta. | IF-07 para publicar valores | M |
| P1 | IF-12 | Persistir favoritos no navegador | Lista de salvos disponível após recarregar | Salvar e remover funcionam nos detalhes, e a lista reflete as duas ações após recarregar a página. | IF-03 para fechar os IDs | M |
| P1 | IF-13 | Validar o fluxo e ensaiar o pitch | Demonstração repetível com uma oportunidade real | Ensaiar busca, filtro, detalhes, link, favorito após recarregar e consulta de horas. Mostrar a habilidade extraída e um curso ou projeto relacionado. Conferir tela estreita, uso por teclado, lint e build. | IF-08 a IF-12 | M |

A calculadora pode entrar após a validação das regras. O streak é candidato à primeira versão, com ação diária a definir. Pontuação por certificados e destaque visual de habilidades ficam para uma etapa futura. O Mundi pode ficar fora do roteiro enquanto o botão de acesso estiver sem destino.

## Ordem e trabalho em paralelo

- **Início.** A coordenação fecha IF-01 enquanto a frente de dados mapeia fontes e a frente de horas inicia IF-07. O frontend pode preparar catálogo e detalhes com exemplos identificados enquanto a curadoria avança. A persistência dos favoritos pode começar assim que a equipe combinar o formato dos IDs.
- **Entrega técnica.** IF-02 → IF-03 → IF-04 → IF-05 → IF-06 → IF-08. Priorizar uma fonte real utilizável na primeira rodada evita que as etapas técnicas fiquem esperando uma integração.
- **Demonstração web.** Integrar o catálogo tratado, validar os destinos, conferir a aba de horas e testar os favoritos. Com esses fluxos e a entrega técnica prontos, executar o ensaio de IF-13.

## Cinco frentes de trabalho

| Frente | IDs | Carga estimada | Responsável |
| --- | --- | --- | --- |
| Coordenação, entrega técnica e pitch | IF-01, IF-08, IF-13 | M + M + M | |
| Fontes, catálogo de dados e análise exploratória | IF-02, IF-03, IF-04 | M + M + M | |
| IA e automação | IF-05, IF-06 | G + M | |
| Interface do catálogo e links | IF-09, IF-10 | G + M | |
| Horas complementares e favoritos | IF-07, IF-11, IF-12 | P + M + M | |
