"""Monta automacao/ifstart-ingestao.n8n.json a partir dos nós de código em automacao/nos/.

Edite os arquivos .js e rode na raiz do repositório:
    python -B automacao/gerar_workflow.py
Depois reimporte o JSON no n8n (ver automacao/README.md).
"""
import json
import uuid
from pathlib import Path

PASTA = Path(__file__).resolve().parent
SAIDA = PASTA / "ifstart-ingestao.n8n.json"


def codigo(nome):
    return (PASTA / "nos" / nome).read_text(encoding="utf-8")


def no(nome, tipo, versao, posicao, parametros, **extra):
    return {
        "id": str(uuid.uuid5(uuid.NAMESPACE_URL, "ifstart-if06/" + nome)), "name": nome,
        "type": tipo, "typeVersion": versao, "position": posicao, "parameters": parametros, **extra,
    }


def no_codigo(nome, posicao, arquivo):
    return no(nome, "n8n-nodes-base.code", 2, posicao, {"jsCode": codigo(arquivo)})


CONTINUAR = {"onError": "continueRegularOutput"}
NOS = [
    no("Agendamento diário (6h)", "n8n-nodes-base.scheduleTrigger", 1.2, [0, 0],
       {"rule": {"interval": [{"field": "days", "triggerAtHour": 6}]}}),
    no("Execução manual", "n8n-nodes-base.manualTrigger", 1, [0, 220], {}),
    no_codigo("Buscas Jooble", [260, -200], "buscas_jooble.js"),
    no("Jooble API", "n8n-nodes-base.httpRequest", 4.2, [480, -200], {
        "method": "POST",
        "url": "=https://br.jooble.org/api/{{ $env.JOOBLE_API_KEY }}",
        "sendBody": True, "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify({ keywords: $json.keywords, location: $json.location, "
                    "radius: $json.radius, page: $json.page }) }}",
        "options": {"batching": {"batch": {"batchSize": 1, "batchInterval": 1000}}},
    }, **CONTINUAR),
    no_codigo("Normalizar vagas", [700, -200], "normalizar_vagas.js"),
    no("Microsoft Learn API", "n8n-nodes-base.httpRequest", 4.2, [480, 20], {
        "url": "https://learn.microsoft.com/api/catalog/?locale=pt-br",
        "options": {"timeout": 120000},
    }, **CONTINUAR),
    no_codigo("Normalizar cursos", [700, 20], "normalizar_cursos.js"),
    no("Curadoria de projetos (CSV)", "n8n-nodes-base.httpRequest", 4.2, [480, 240], {
        "url": "={{ ($env.IFSTART_MODO_TESTE !== 'true' && $env.PLANILHA_PROJETOS_CSV_URL) || 'http://127.0.0.1:9/sem-planilha' }}",
        "options": {"response": {"response": {"responseFormat": "text"}}},
    }, **CONTINUAR),
    no_codigo("Normalizar projetos", [700, 240], "normalizar_projetos.js"),
    no("Juntar fontes", "n8n-nodes-base.merge", 3, [940, 20], {"numberInputs": 3}),
    no_codigo("Consolidar coleta", [1160, 20], "consolidar_coleta.js"),
    no("IA: limpeza IF-03 e recomendação IF-05", "n8n-nodes-base.httpRequest", 4.2, [1380, 20], {
        "method": "POST",
        "url": "={{ $env.IFSTART_IA_URL || 'http://ia:8000' }}/processar",
        "sendBody": True, "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify($json.coleta) }}",
        "options": {"timeout": 300000},
    }),
    no_codigo("Gravar catálogo e recomendações", [1600, 20], "gravar_resultado.js"),
    no("Publicar catálogo revisado", "n8n-nodes-base.httpRequest", 4.2, [1820, 20], {
        "method": "POST",
        "url": "={{ $env.IFSTART_IA_URL || 'http://ia:8000' }}/publicar",
        "sendBody": True, "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify({ catalogo: $json.catalogo, coleta: $json.coleta }) }}",
        "options": {"timeout": 300000},
    }),
    no_codigo("Registrar publicação", [2040, 20], "registrar_publicacao.js"),
    no("Sobre este workflow", "n8n-nodes-base.stickyNote", 1, [240, -440], {
        "content": "## ImPulsa · IF-06\nColeta vagas (Jooble), cursos (Microsoft Learn) e projetos aprovados "
                   "da curadoria, consolida sem duplicar, marca encerrados e envia ao serviço `ia`, que roda "
                   "`analise/limpar.py` e `analise/recomendar.py`.\n\nSaída em `automacao/saida/`. "
                   "Configuração e testes: `automacao/README.md`. A chave da Jooble vem do `.env`.",
        "width": 620, "height": 190}),
]

LIGACOES = [
    ("Agendamento diário (6h)", "Buscas Jooble", 0), ("Agendamento diário (6h)", "Microsoft Learn API", 0),
    ("Agendamento diário (6h)", "Curadoria de projetos (CSV)", 0),
    ("Execução manual", "Buscas Jooble", 0), ("Execução manual", "Microsoft Learn API", 0),
    ("Execução manual", "Curadoria de projetos (CSV)", 0),
    ("Buscas Jooble", "Jooble API", 0), ("Jooble API", "Normalizar vagas", 0),
    ("Microsoft Learn API", "Normalizar cursos", 0),
    ("Curadoria de projetos (CSV)", "Normalizar projetos", 0),
    ("Normalizar vagas", "Juntar fontes", 0), ("Normalizar cursos", "Juntar fontes", 1),
    ("Normalizar projetos", "Juntar fontes", 2),
    ("Juntar fontes", "Consolidar coleta", 0),
    ("Consolidar coleta", "IA: limpeza IF-03 e recomendação IF-05", 0),
    ("IA: limpeza IF-03 e recomendação IF-05", "Gravar catálogo e recomendações", 0),
    ("Gravar catálogo e recomendações", "Publicar catálogo revisado", 0),
    ("Publicar catálogo revisado", "Registrar publicação", 0),
]


def main():
    conexoes = {}
    for origem, destino, entrada in LIGACOES:
        conexoes.setdefault(origem, {"main": [[]]})["main"][0].append(
            {"node": destino, "type": "main", "index": entrada})
    workflow = {
        "id": "ifstartIngestao01", "name": "ImPulsa · Ingestão de oportunidades (IF-06)",
        "nodes": NOS, "connections": conexoes, "active": False, "pinData": {}, "tags": [],
        "settings": {"executionOrder": "v1", "timezone": "America/Sao_Paulo"},
    }
    SAIDA.write_text(json.dumps(workflow, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(f"Gerado {SAIDA.relative_to(PASTA.parent)}")


if __name__ == "__main__":
    main()
