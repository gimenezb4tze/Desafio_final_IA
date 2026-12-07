"""IF-06: expõe a limpeza (IF-03) e a IA (IF-05) do repositório para o n8n por HTTP.

O n8n envia a coleta no formato da amostra bruta ({consulta_em, registros}) para
POST /processar. O serviço roda o mesmo código de `analise/`:
limpar.limpar -> recomendar.gerar, com os perfis fictícios de `dados/perfis-tds.json`.

Uso local, na raiz do repositório:
    python -B automacao/servico_ia.py --porta 8000
No docker-compose, o serviço `ia` sobe com este arquivo.
"""
import argparse
import json
import os
import sys
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "analise"))

from catalogo import ler_json  # noqa: E402
from explorar import explorar  # noqa: E402
from limpar import limpar  # noqa: E402
from recomendar import gerar  # noqa: E402
from publicacao import enviar_snapshot, montar_publicacao  # noqa: E402

PERFIS = RAIZ / "dados/perfis-tds.json"
APROVACOES = "/saida/aprovacoes.json"


def processar(coleta):
    if not isinstance(coleta.get("registros"), list) or not coleta.get("consulta_em"):
        raise ValueError("A coleta precisa de consulta_em e de uma lista de registros.")
    catalogo, relatorio = limpar(coleta)
    dia = date.fromisoformat(catalogo["consulta_em"])
    recomendacoes = gerar(catalogo["registros"], ler_json(PERFIS), dia)
    revisoes = {r["id"]: r["revisao_humana"] for r in coleta["registros"] if r.get("revisao_humana")}
    eda = {
        "consulta_em": dia.isoformat(),
        "amostra_bruta": explorar(coleta["registros"], revisoes),
        "catalogo_if03": explorar(catalogo["registros"], revisoes),
    }
    return {"catalogo": catalogo, "limpeza": relatorio, "eda": eda, "recomendacoes": recomendacoes}


def publicar(payload):
    coleta = payload["coleta"]
    if coleta.get("teste") is not False:
        return {"status": "preservado", "motivo": "Execução de teste."}
    if os.getenv("IFSTART_PUBLICAR") != "true":
        return {"status": "preservado", "motivo": "Publicação desativada no ambiente."}
    try:
        caminho = Path(os.getenv("IFSTART_APROVACOES") or APROVACOES)
        pacote = montar_publicacao(payload["catalogo"], coleta, ler_json(caminho))
        if enviar_snapshot(pacote):
            return {"status": "publicado", "execucao": pacote["execucao"],
                    "registros": len(pacote["registros"]), "duplicatas": pacote["duplicatas"]}
        return {"status": "preservado", "motivo": "Já existe um catálogo com a mesma data ou mais recente."}
    except (ValueError, KeyError, OSError, TypeError) as erro:
        motivo = str(erro) if isinstance(erro, ValueError) else "Configuração ou arquivo de aprovação indisponível."
        return {"status": "preservado", "motivo": motivo}


class Manipulador(BaseHTTPRequestHandler):
    def responder(self, codigo, corpo):
        dados = json.dumps(corpo, ensure_ascii=False).encode("utf-8")
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def do_GET(self):
        if self.path == "/saude":
            self.responder(200, {"ok": True})
        else:
            self.responder(404, {"erro": "Use POST /processar ou GET /saude."})

    def do_POST(self):
        operacao = {"/processar": processar, "/publicar": publicar}.get(self.path)
        if operacao is None:
            self.responder(404, {"erro": "Use POST /processar ou POST /publicar."})
            return
        try:
            tamanho = int(self.headers.get("Content-Length", 0))
            if not 0 < tamanho <= 16 * 1024 * 1024:
                self.responder(413, {"erro": "Tamanho da entrada fora do limite."})
                return
            corpo = json.loads(self.rfile.read(tamanho).decode("utf-8"))
            self.responder(200, operacao(corpo))
        except (ValueError, KeyError, TypeError) as erro:
            self.responder(400, {"erro": f"{type(erro).__name__}: {erro}"})

    def log_message(self, formato, *args):
        sys.stderr.write("[servico_ia] " + formato % args + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--porta", type=int, default=8000)
    parser.add_argument("--host", default="0.0.0.0")
    args = parser.parse_args()
    print(f"[servico_ia] ouvindo em {args.host}:{args.porta}", flush=True)
    ThreadingHTTPServer((args.host, args.porta), Manipulador).serve_forever()


if __name__ == "__main__":
    main()
