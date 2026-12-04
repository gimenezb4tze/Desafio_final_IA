# Demonstração do IFstart

## IF-13 — Roteiro integrado

Use um navegador com o IFstart aberto e as fontes do dia conferidas. O perfil de ensaio é fictício e representa um estudante de TDS do IFSul Sapucaia do Sul. Ele declara manutenção de computadores e pacote Office, tem interesse em suporte e prefere trabalho presencial. Para o caso principal, redes de computadores é a habilidade ausente.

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

Para conferir duas lacunas, retire manutenção de computadores do perfil fictício e mantenha pacote Office. A recomendação da Proceconta deve explicar as lacunas em manutenção e redes. A mesma capacitação do IFRS também cobre manutenção de hardware e software, conforme a ficha oficial. A [validação técnica](analise/validacao.json) registra a saída para os dois perfis e os três controles. No ensaio integrado, confira se a interface exibe a mesma mudança.

## Ensaio no navegador

Executado em 04/12/2026 com o Playwright CLI e os dados de exemplo da branch `codex/organizar-projeto`, commit `d4bbb7e`. A `main` em `8c65976` traz ajustes visuais e um link do Mundi. O diff dos arquivos do frontend indica que os fluxos de vaga, curso e favoritos ensaiados usam a mesma lógica.

Para reproduzir, rode o frontend pelos [comandos do projeto](AGENTS.md#comandos-do-projeto) e abra o endereço local conforme a [instrução do Playwright](SKILLS.MD#playwright-cli). As observações correspondem aos controles presentes naquele commit.

| Verificação | Ação e resultado observado | Quando repetir |
| --- | --- | --- |
| Busca, filtros e detalhes | Em Vagas, selecionar Aprendiz e Presencial e buscar “Banrisul”. Abriu uma vaga de exemplo. Em Cursos, selecionar tema Web e buscar “HTML”. Abriu “HTML e CSS”. | IF-09 com o catálogo integrado. |
| Ações oficiais | Clicar em “Candidatar-se” na vaga e em “Acessar curso” no curso. A URL e o número de abas ficaram iguais em cada caso. | IF-10 com URL oficial e vaga aberta verificada. |
| Favoritos | Salvar, abrir Salvos e remover o item funcionou na sessão. Salvar novamente e recarregar esvaziou a lista. | IF-12 com persistência para inclusão e remoção. |
| Perfil, recomendação e horas | O protótipo exibe um avatar informativo. A navegação ainda precisa dos fluxos de perfil, recomendações, projetos e horas. A análise das páginas oficiais registra apenas a referência para o ensaio integrado. | IF-05, IF-06, IF-07, IF-09 e IF-11. |
| Teclado | Dois toques em Tab focaram Início e Vagas, nessa ordem. Enter abriu Vagas. A busca e os detalhes foram conferidos com o Playwright em seguida. | Samuel e Bryan percorrem por teclado todos os controles do fluxo integrado. |
| Tela estreita | Em 390 × 844, busca e detalhes do curso foram acessados com o Playwright. Nos detalhes, a largura do documento ficou em 536 px para uma janela de 390 px. | Samuel corrige o transbordamento e Bryan repete os passos com a mesma janela. |
| Lint e build | `npm run lint` e `npm run build` terminaram com código 0 em `frontend/`. | Repetir no commit de integração com Samuel. |

O resultado integrado da IF-13 fica aberto até uma segunda pessoa rodar a entrega técnica da IF-08 e Bryan e Samuel repetirem o roteiro acima com o catálogo real e as entregas IF-09 a IF-12. Registrar o commit, a data, a vaga usada e o resultado de cada passo no próximo ensaio.

## Pitch

> Um estudante de TDS pode encontrar duas vagas com o mesmo título e descobrir que só uma aceita curso técnico. E depois de encontrar a vaga certa, ainda precisa entender como se preparar. O IFstart reúne essas informações. O aluno informa suas habilidades, o que quer aprender e a modalidade que prefere. A plataforma interpreta os requisitos da vaga, explica por que ela aparece e indica onde desenvolver uma habilidade que falta. No nosso exemplo de suporte em TI, a lacuna é redes de computadores, e a indicação leva a um curso do IFRS. O estudante pode abrir a fonte oficial, salvar a oportunidade e consultar a referência de atividades complementares do seu curso.

Esse texto descreve o roteiro integrado. Enquanto a equipe estiver mostrando o protótipo, apresente a busca, os filtros e os detalhes como funções já ensaiadas e descreva a recomendação, a automação e a persistência no futuro.
