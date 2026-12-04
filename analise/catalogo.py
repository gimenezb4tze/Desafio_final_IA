"""Leitura de artefatos e identificação de uma publicação oficial."""
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit

RAIZ = Path(__file__).resolve().parents[1]


def ler_json(caminho):
    return json.loads(caminho.read_text(encoding="utf-8-sig"))


def gravar_json(objeto, caminho=None):
    conteudo = json.dumps(objeto, ensure_ascii=False, indent=2) + "\n"
    if caminho is None:
        print(conteudo, end="")
    else:
        caminho.write_text(conteudo, encoding="utf-8", newline="\n")


def chave_publicacao(item):
    if not item.get("url_oficial"):
        return None
    url = urlsplit(item["url_oficial"])
    return (
        url.netloc.lower(), unquote(url.path).rstrip("/"), url.query,
        item.get("localizador_fonte"),
    )
