"""Monta um catálogo público atômico de registros revisados e sua interpretação."""
import hashlib
import json
import os
from datetime import date, datetime
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qsl, urlencode, urlsplit
from urllib.request import Request, urlopen

from catalogo import RAIZ, ler_json
from modelo_texto import sem_acentos
from recomendar import gerar

BASE = RAIZ / "dados/catalogo-if03.json"
FONTES = {"jooble", "microsoft-learn", "curadoria"}
RASTREIO = {"source", "jobboardsource", "wt.mc_id"}


def endereco_publico(texto):
    url = urlsplit(texto)
    host = url.hostname or ""
    if (url.scheme != "https" or "." not in host or not any(c.isalpha() for c in host)
            or url.username or url.password or url.port not in (None, 443)
            or host.endswith((".local", ".internal", ".localhost"))):
        raise ValueError("A revisão precisa registrar uma URL HTTPS pública.")
    return url


def chave_destino(registro):
    url = endereco_publico(registro["url_oficial"])
    parametros = urlencode(sorted(
        (chave, valor) for chave, valor in parse_qsl(url.query, keep_blank_values=True)
        if not chave.lower().startswith("utm_") and chave.lower() not in RASTREIO
    ))
    return (registro["tipo"], url.hostname.removeprefix("www."), url.path.rstrip("/"),
            parametros, url.fragment)


def assinatura(registro):
    # Vincula o aceite ao conteúdo revisado, sem exigir nova aprovação por data de consulta.
    variaveis = {"consultado_em", "visto_em", "primeiro_visto_em", "status", "motivo_encerramento"}
    conteudo = {chave: valor for chave, valor in registro.items() if chave not in variaveis}
    return hashlib.sha256(json.dumps(conteudo, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def montar_publicacao(catalogo, coleta, aprovacoes, base=None):
    saude = coleta.get("saude", [])
    if (coleta.get("teste") is not False or coleta.get("fontes_validadas") is not True
            or len(saude) != len(FONTES) or {f["id"] for f in saude if f["ok"]} != FONTES):
        raise ValueError("Coleta de teste, incompleta ou com falha. Catálogo anterior preservado.")
    if not isinstance(aprovacoes, list):
        raise ValueError("O arquivo de aprovações precisa conter uma lista.")
    dia = date.fromisoformat(catalogo["consulta_em"])
    coletado_em = datetime.fromisoformat(coleta["coletado_em"])
    if coletado_em.tzinfo is None or not str(coleta.get("execucao", "")).strip():
        raise ValueError("A publicação precisa da data com fuso e do identificador da execução do n8n.")
    candidatos = {item["id"]: item for item in catalogo["registros"]}
    if len(candidatos) != len(catalogo["registros"]):
        raise ValueError("A coleta contém IDs repetidos.")
    if len({a["id"] for a in aprovacoes}) != len(aprovacoes):
        raise ValueError("A revisão contém IDs repetidos.")

    resultado = {r["id"]: r for r in (base if base is not None else ler_json(BASE)["registros"])}
    destinos = {chave_destino(r): r["id"] for r in resultado.values()}
    duplicatas = {}
    for aceite in aprovacoes:
        id_item = aceite["id"]
        candidato = candidatos.get(id_item)
        if (id_item.startswith(("teste-", "qa-")) or candidato is None
                or assinatura(candidato) != aceite["sha256"]):
            raise ValueError(f"A aprovação de {id_item} não corresponde a um registro válido desta coleta.")
        if candidato["tipo"] == "projeto_ensino" and candidato.get("status_aprovacao") != "aprovado":
            raise ValueError(f"O projeto {id_item} não está aprovado pela curadoria.")
        if date.fromisoformat(aceite["verificado_em"]) > dia:
            raise ValueError(f"A data de revisão de {id_item} é posterior à coleta.")
        direto = endereco_publico(aceite["url_oficial"])
        if candidato["fonte"] == "Jooble" and (
                direto.hostname == "jooble.org" or direto.hostname.endswith(".jooble.org")):
            raise ValueError(f"Registre a URL final do recrutador para {id_item}.")
        registro = {**candidato, "url_oficial": aceite["url_oficial"]}
        chave = chave_destino(registro)
        if (outro := destinos.get(chave)) and outro != id_item:
            duplicatas[id_item] = outro
            # Uma duplicata mantém a identidade e os favoritos da publicação original.
            if registro["status"] == "encerrado" and candidato["fonte"] == resultado[outro]["fonte"]:
                resultado[outro] = {**resultado[outro], "status": "encerrado",
                                    "motivo_encerramento": registro.get("motivo_encerramento")}
            continue
        if registro["tipo"] == "vaga":
            identidade = [sem_acentos(registro.get(campo) or "") for campo in ("titulo", "instituicao", "cidade")]
            similares = {
                outro["id"] for outro in resultado.values() if outro["tipo"] == "vaga" and outro["id"] != id_item
                and [sem_acentos(outro.get(c) or "") for c in ("titulo", "instituicao", "cidade")] == identidade
            }
            if similares - set(aceite.get("distinta_de", [])):
                raise ValueError(f"{id_item} parece duplicar outra vaga. Confira os destinos antes de aprovar.")
        resultado[id_item] = registro
        destinos[chave] = id_item
    registros = list(resultado.values())
    interpretacoes = gerar(registros, [], dia)["interpretacoes"]
    if set(interpretacoes) != {r["id"] for r in registros if r["tipo"] == "vaga"}:
        raise ValueError("Catálogo e interpretações têm IDs incompatíveis.")
    return {"versao": 1, "execucao": str(coleta["execucao"]), "coletado_em": coletado_em.isoformat(),
            "consulta_em": dia.isoformat(), "registros": registros, "interpretacoes": interpretacoes,
            "duplicatas": duplicatas}


def enviar_snapshot(pacote):
    servidor = endereco_publico(os.environ["IFSTART_SUPABASE_URL"])
    chave = os.environ["IFSTART_SUPABASE_SERVICE_KEY"].strip()
    if servidor.path not in ("", "/") or servidor.query or servidor.fragment or not chave:
        raise ValueError("Configuração inválida para publicação no Supabase.")
    cabecalhos = {"apikey": chave, "Content-Type": "application/json"}
    if not chave.startswith("sb_secret_"):
        cabecalhos["Authorization"] = "Bearer " + chave
    requisicao = Request(
        f"https://{servidor.netloc}/rest/v1/rpc/publicar_catalogo_impulsa",
        data=json.dumps({"pacote": pacote}, ensure_ascii=False).encode(),
        headers=cabecalhos, method="POST",
    )
    try:
        with urlopen(requisicao, timeout=15) as resposta:
            return json.load(resposta) is True
    except HTTPError as erro:
        raise ValueError(f"Supabase recusou a publicação (HTTP {erro.code}).") from None
    except URLError:
        raise ValueError("Não foi possível alcançar o Supabase para publicar.") from None
