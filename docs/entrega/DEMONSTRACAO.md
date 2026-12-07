# Demonstração do ImPulsa

## IF-13 — Roteiro integrado

Use um navegador com o ImPulsa aberto e as fontes do dia conferidas. O perfil de ensaio é fictício e representa um estudante de TDS do IFSul Sapucaia do Sul. Ele declara manutenção de computadores e pacote Office, tem interesse em suporte e prefere trabalho presencial. Para o caso principal, redes de computadores é a habilidade ausente.

| Passo | Ação no ensaio | Resultado esperado |
| --- | --- | --- |
| 1 | Preencher o perfil e buscar vagas de estágio em TI. Aplicar o filtro presencial. | O perfil registra habilidades, interesse e modalidade. A busca preserva os filtros e apresenta a vaga técnica validada. |
| 2 | Abrir a recomendação e pedir que o estudante explique por que apareceu. | Ele localiza a escolaridade aceita, as habilidades que já declarou e a lacuna. A tela identifica a fonte e o prazo, quando informado. |
| 3 | Abrir a capacitação da indicação e a fonte oficial da vaga. | O curso ou projeto trata da lacuna e cada ação leva à página correspondente. Uma oportunidade encerrada informa a situação e fica fora das recomendações ativas. |
| 4 | Rodar a mesma busca com as vagas de controle na entrada do catálogo e manter o perfil de TDS. | A vaga que exige ensino superior fica fora das recomendações para TDS. A vaga de escolaridade ambígua fica pendente de revisão. |
| 5 | Salvar a vaga, recarregar e abrir Salvos. Remover, recarregar e abrir Salvos novamente. | A primeira recarga mantém a vaga. A segunda reflete a remoção. |
| 6 | Abrir Horas complementares e localizar a regra relacionada ao curso sugerido. | O estudante encontra categoria, limite, comprovante e referência aplicável à turma. Se a vigência seguir em confirmação, a tela informa esse estado com a fonte. |
| 7 | Repetir por teclado e em janela de 390 × 844 com Samuel. Rodar lint e build. | Busca, filtros, detalhes, ações oficiais, favoritos e horas são acessíveis por teclado. A página cabe na largura da janela e os dois comandos terminam com sucesso. |

Depois do percurso, pergunte ao estudante por que a vaga apareceu, qual habilidade falta e onde ele buscaria a regra de horas. Registre o passo concluído sem ajuda, o trecho que gerou dúvida e o ajuste correspondente no backlog. O streak pode ser mostrado se a IF-15 estiver pronta.

## Casos com fontes reais

As páginas abaixo foram consultadas em 04/12/2026. A classificação é a expectativa da revisão manual para comparar com a IA. Antes de cada ensaio, revisar disponibilidade, público e destino na fonte oficial. Se a vaga principal fechar ou a empresa esclarecer que TDS fica fora do recorte, Bryan indica outra oportunidade validada com uma lacuna de habilidade documentada.

| Caso | Evidência e expectativa |
| --- | --- |
| **Técnico aceito — Estágio em TI, Proceconta** | Em Porto Alegre, modalidade presencial. O recrutador lista curso técnico ou superior na área e pede manutenção, redes e pacote Office. No perfil de ensaio, falta redes. A recomendação deve explicar a escolaridade, as duas habilidades declaradas e a lacuna. A página oficial apresenta a área de candidatura, com prazo a confirmar. [Anúncio oficial da Proceconta](https://proceconta.pandape.infojobs.com.br/Detail/3408589) |
| **Capacitação — Instalador e Reparador de Redes de Computadores, turma 2026B** | A ficha pública do Moodle descreve redes, protocolos e serviços de rede. Ela indica conclusão até 31/01/2027 e pelo menos 28 dias entre a inscrição e a obtenção do certificado. Ao clicar no título, o Moodle pede login. A oferta EaD do IFRS informa inscrição gratuita. Confirmar a disponibilidade da turma e o tempo restante no dia do ensaio. [Ficha do curso](https://moodle.ifrs.edu.br/course/info.php?id=10534) · [Oferta EaD do IFRS](https://estude.ifrs.edu.br/inscricoes-abertas/cursos-ead-2025-plataforma-moodle/) |
| **Superior obrigatório — Estágio em TI, OrthoMundi** | A página oficial exige graduação em andamento. O resultado da recomendação para TDS deve excluir essa vaga mesmo se houver habilidades semelhantes. [Anúncio oficial da OrthoMundi](https://orthomundi.pandape.infojobs.com.br/Detail/3963377) |
| **Escolaridade ambígua — Estágio em TI, Silveiro Advogados** | A vaga indica áreas de estudo e semestre mínimo. A escolaridade técnica fica a confirmar e o item deve passar por revisão antes de ser recomendado ao TDS. [Anúncio oficial do Silveiro Advogados](https://silveiroadvogados.gupy.io/jobs/12929949) |
| **Inscrições encerradas — Estagiário(a) de TI, Wyntech** | O anúncio aceita curso técnico em TI ou áreas relacionadas e informa inscrições encerradas. Use para verificar o tratamento do encerramento no n8n e no catálogo ativo. [Anúncio oficial da Wyntech](https://wyntech.gupy.io/job/eyJqb2JJZCI6MTI4MDA1NzAsInNvdXJjZSI6Imd1cHlfcG9ydGFsIn0%3D) |

Para conferir duas lacunas, retire manutenção de computadores do perfil fictício e mantenha pacote Office. A recomendação da Proceconta deve explicar as lacunas em manutenção e redes. A mesma capacitação do IFRS também cobre manutenção de hardware e software, conforme a ficha oficial. A [validação técnica](../../analise/validacao.json) registra a saída para os dois perfis e os três controles. No ensaio integrado, confira se a interface exibe a mesma mudança.

## Ensaio no navegador

Em 06/12/2026, o Playwright CLI 0.1.25 abriu a versão de entrega no Chrome, em janela de 390 × 844. Foram usadas duas contas fictícias já confirmadas no Supabase de desenvolvimento.

| Cenário | Resultado observado |
| --- | --- |
| Caso do Samuel, redes e manutenção, interesse em suporte e presencial | A vaga da Proceconta aparece com a lacuna de pacote Office e indicação de Office na Prática. |
| Só pacote Office e perfil sem aderência | Com Office, aparecem manutenção e redes como lacunas e o curso 2026B do IFRS. Com desenho, o perfil apresenta mensagem de ausência de indicação. |
| Fonte oficial, prazo e acesso | Candidatura da Proceconta abre a página do recrutador. A turma 2026A está encerrada. A disponibilidade considera a data de Brasília e a antecedência mínima para certificado. O AVA do IFSul apresentou certificado vencido no Windows. A ficha de projeto conserva o código institucional e o link de editais do câmpus. |
| Salvos, perfil e sequência | Inclusão e remoção persistem após recarga. A conta A registra a abertura oficial. A conta B carrega o próprio perfil e tem Salvos e sequência independentes. Cada conta lê e atualiza sua linha no Supabase. As tentativas cruzadas retornam zero linhas nas duas direções. |
| Busca, filtros, programas e cursos | Busca por Proceconta combinada com filtros Estágio e Presencial. Busca e filtro Redes conferidos junto do acesso ao projeto histórico e à turma encerrada. |
| Horas complementares e teclado | Seleção explícita de matriz. Foram conferidas as 15 regras da 254 e as 22 da 669. O teclado abre a vaga, alcança a aba de horas e expande a primeira regra. O detalhe recebe foco. A página de horas coube nos 390 px sem rolagem horizontal. |

Fontes oficiais rechecadas no ensaio incluem o [anúncio da Proceconta](https://proceconta.pandape.infojobs.com.br/Detail/3408589), a [ficha do curso IFRS](https://moodle.ifrs.edu.br/course/info.php?id=10534), os [editais do câmpus](https://www.sapucaia.ifsul.edu.br/editaisedocumentos) e os [regulamentos de horas por matriz](../produto/HORAS-COMPLEMENTARES.md).

Para repetir, use o [README](../../README.md#testar) e o [Playwright CLI](../../SKILLS.MD#playwright-cli). No pitch, mostre primeiro a indicação da Proceconta e o curso do IFRS. Depois mostre a recarga de Salvos e a consulta da matriz 669. Use as evidências versionadas da análise e da automação já executada.

## Pitch

> Um estudante de TDS pode encontrar duas vagas com o mesmo título e descobrir que só uma aceita curso técnico. E depois de encontrar a vaga certa, ainda precisa entender como se preparar. O ImPulsa reúne essas informações. O aluno informa suas habilidades, o que quer aprender e a modalidade que prefere. A plataforma interpreta os requisitos da vaga, explica por que ela aparece e indica onde desenvolver uma habilidade que falta. No nosso exemplo de suporte em TI, a lacuna é redes de computadores, e a indicação leva a um curso do IFRS. O estudante pode abrir a fonte oficial, salvar a oportunidade e consultar a referência de atividades complementares do seu curso.

Mostre a recomendação pelo Perfil, a EDA pelo relatório versionado e a automação pelos registros de execução. Digite `Microsoft Office` no perfil para conferir que o requisito `pacote Office` aparece como atendido e destacado na Proceconta. Ao demonstrar a atualização do catálogo, mostre o identificador da execução agendada e procure no domínio público um item revisado desse pacote. Use esse passo apenas após confirmar a [publicação do catálogo revisado](../../automacao/README.md#revisar-e-publicar).
