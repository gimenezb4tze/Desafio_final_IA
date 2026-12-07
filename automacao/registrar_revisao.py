"""Registra o aceite editorial de uma oportunidade de uma coleta real."""
import argparse
from datetime import date
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener

from servico_ia import ler_json
from catalogo import gravar_json
from publicacao import assinatura, endereco_publico


class SemRedirecionamento(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def verificar_destino(url):
    endereco_publico(url)
    try:
        with build_opener(SemRedirecionamento()).open(
            Request(url, headers={"User-Agent": "ImPulsa/1.0 (validação editorial)"}), timeout=12
        ) as resposta:
            if resposta.status != 200:
                raise ValueError("O destino oficial precisa responder HTTP 200.")
    except HTTPError as erro:
        raise ValueError(f"Destino respondeu HTTP {erro.code}. Confira a URL final no navegador.") from None
    except URLError:
        raise ValueError("O destino oficial não está acessível.") from None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    pasta = Path(__file__).with_name("saida")
    parser.add_argument("--execucao", type=Path, default=pasta / "execucao-n8n.json")
    parser.add_argument("--saida", type=Path, default=pasta / "aprovacoes.json")
    parser.add_argument("--id")
    parser.add_argument("--url-oficial")
    parser.add_argument("--distinta-de", action="append", default=[])
    args = parser.parse_args()
    artefato = ler_json(args.execucao)
    coleta = artefato["registro"]["coleta"]
    if coleta.get("teste") is not False or coleta.get("fontes_validadas") is not True:
        parser.error("A revisão precisa de uma coleta real com todas as fontes verificadas.")
    registros = artefato["catalogo"]["registros"]
    if not args.id:
        for registro in registros:
            print(registro["id"], registro["titulo"], registro["url_oficial"], sep=" | ")
        return
    if not args.url_oficial:
        parser.error("Informe a URL final verificada na revisão editorial.")
    try:
        registro = next(r for r in registros if r["id"] == args.id and not r["id"].startswith(("teste-", "qa-")))
        verificar_destino(args.url_oficial)
    except (StopIteration, ValueError) as erro:
        parser.error(str(erro) or "Item ausente da coleta real.")
    hoje = date.today().isoformat()
    revisoes = ler_json(args.saida) if args.saida.exists() else []
    revisoes = [a for a in revisoes if a["id"] != args.id]
    revisoes.append({"id": args.id, "url_oficial": args.url_oficial, "sha256": assinatura(registro),
                     "verificado_em": hoje, "distinta_de": args.distinta_de})
    temporario = args.saida.with_suffix(".tmp")
    gravar_json(revisoes, temporario)
    temporario.replace(args.saida)
    print(f"Revisão registrada para {args.id}.")


if __name__ == "__main__":
    main()
