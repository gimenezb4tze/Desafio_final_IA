"""IF-03: limpa e padroniza a amostra bruta e gera o catálogo compartilhado."""
import argparse
import hashlib
import re
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from catalogo import RAIZ, chave_publicacao, gravar_json, ler_json
from explorar import CAMPOS, ausente, limpar_para_contagem
from modelo_texto import sem_acentos

VERSAO = "if03-v1"
DATAS = ("prazo", "consultado_em", "conclusao_ate")
TEXTOS = (
    "titulo", "instituicao", "publico", "evidencia_status", "descricao",
    "localizador_fonte", "fonte_gratuidade", "motivo_encerramento",
)
ISO = re.compile(r"\d{4}-\d{2}-\d{2}")

TIPOS = {
    "vaga": "vaga", "vagas": "vaga", "estagio": "vaga", "aprendiz": "vaga", "emprego": "vaga",
    "curso": "curso", "cursos": "curso", "trilha": "curso",
    "projeto": "projeto_ensino", "projeto de ensino": "projeto_ensino",
    "projeto_ensino": "projeto_ensino",
}
STATUS = {
    "aberto": "aberto", "aberta": "aberto", "ativo": "aberto", "ativa": "aberto",
    "disponivel": "aberto", "inscricoes abertas": "aberto",
    "encerrado": "encerrado", "encerrada": "encerrado", "fechado": "encerrado",
    "fechada": "encerrado", "expirado": "encerrado", "expirada": "encerrado",
    "inscricoes encerradas": "encerrado",
    "historico": "historico", "historica": "historico",
}
MODALIDADES = {
    "presencial": "presencial", "on site": "presencial", "onsite": "presencial",
    "remoto": "remoto", "remota": "remoto", "home office": "remoto", "homeoffice": "remoto",
    "remote": "remoto", "teletrabalho": "remoto",
    "hibrido": "híbrido", "hibrida": "híbrido", "hybrid": "híbrido",
    "online": "online", "ead": "online", "a distancia": "online",
    "educacao a distancia": "online",
}
APROVACAO = {"em_revisao": "em_revisao", "em revisao": "em_revisao",
             "aprovado": "aprovado", "recusado": "recusado"}
INTERESSES = {
    "infra": "infraestrutura", "infraestrutura de ti": "infraestrutura",
    "suporte tecnico": "suporte", "help desk": "suporte", "helpdesk": "suporte",
    "seguranca": "segurança da informação", "seguranca da informacao": "segurança da informação",
    "ciberseguranca": "segurança da informação",
}
FONTES = (("pandape", "Pandapé do recrutador"), ("gupy", "Gupy do recrutador"),
          ("moodle", "Moodle IFRS"))
UFS = {"AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
       "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"}
ALIAS_CIDADE = {"poa": "Porto Alegre"}
PREPOSICOES = {"de", "da", "do", "das", "dos", "e"}
PARAMETROS_RASTREIO = {"fbclid", "gclid", "mc_cid", "mc_eid", "igshid"}


# Cada padronizador devolve (valor_novo, problema). O problema fica no relatório.

def texto(valor):
    if valor is None:
        return None, None
    limpo = " ".join(str(valor).split())
    return (limpo or None), None


def mapear(tabela):
    def padronizar(valor):
        limpo, _ = texto(valor)
        if limpo is None:
            return None, None
        chave = sem_acentos(limpo)
        for tentativa in (chave, chave.replace("-", " ").replace("_", " ")):
            if tentativa in tabela:
                return tabela[tentativa], None
        return limpo, "valor_desconhecido"
    return padronizar


def data_iso(valor):
    limpo, _ = texto(valor)
    if limpo is None:
        return None, None
    for padrao, ordem in (
        (r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", (0, 1, 2)),
        (r"(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})", (2, 1, 0)),
        (r"(\d{1,2})[-/.](\d{1,2})[-/.](\d{2})", (2, 1, 0)),
    ):
        achado = re.fullmatch(padrao, limpo)
        if achado:
            numeros = [int(achado.group(i + 1)) for i in ordem]
            if numeros[0] < 100:
                numeros[0] += 2000
            try:
                return date(*numeros).isoformat(), None
            except ValueError:
                break
    return None, "data_invalida"


def url_canonica(valor):
    limpo, _ = texto(valor)
    if limpo is None:
        return None, None
    partes = urlsplit(limpo)
    if not partes.scheme or not partes.netloc:
        return limpo, "url_invalida"
    consulta = [
        (chave, v) for chave, v in parse_qsl(partes.query, keep_blank_values=True)
        if not chave.lower().startswith("utm_") and chave.lower() not in PARAMETROS_RASTREIO
    ]
    caminho = partes.path.rstrip("/") or "/"
    novo = urlunsplit((
        partes.scheme.lower(), partes.netloc.lower(), caminho, urlencode(consulta), partes.fragment,
    ))
    return novo, None


def cidade(valor):
    limpo, _ = texto(valor)
    if limpo is None:
        return None, None
    achado = re.fullmatch(r"(.+?)\s*(?:[-–—/,])\s*([A-Za-z]{2})", limpo)
    nome, uf = (achado.group(1), achado.group(2).upper()) if achado and achado.group(2).upper() in UFS \
        else (limpo, None)
    nome = ALIAS_CIDADE.get(nome.casefold(), nome)
    if nome.islower() or nome.isupper():
        palavras = nome.lower().split()
        nome = " ".join(p if (i and p in PREPOSICOES) else p.capitalize() for i, p in enumerate(palavras))
    return (f"{nome}/{uf}" if uf else nome), (None if uf else "uf_ausente")


def fonte(valor):
    limpo, _ = texto(valor)
    if limpo is None:
        return None, None
    chave = sem_acentos(limpo)
    for trecho, canonico in FONTES:
        if trecho in chave:
            return canonico, None
    return limpo, None


def interesses(valor):
    if valor is None:
        return None, None
    vistos = []
    for item in valor:
        limpo, _ = texto(item)
        if limpo is None:
            continue
        padrao = INTERESSES.get(sem_acentos(limpo), limpo.casefold())
        if padrao not in vistos:
            vistos.append(padrao)
    return vistos, None


def trechos(valor):
    if valor is None:
        return None, None
    return {str(chave).strip(): " ".join(str(v).split()) for chave, v in valor.items()}, None


def inteiro(valor):
    if valor is None or isinstance(valor, int) and not isinstance(valor, bool):
        return valor, None
    achado = re.search(r"\d+", str(valor))
    return (int(achado.group()), None) if achado else (None, "numero_invalido")


def booleano(valor):
    if valor is None or isinstance(valor, bool):
        return valor, None
    chave = sem_acentos(str(valor))
    if chave in {"sim", "true", "gratuito", "gratis", "1"}:
        return True, None
    if chave in {"nao", "false", "pago", "0"}:
        return False, None
    return None, "booleano_invalido"


PADRONIZADORES = {
    "id": texto, "tipo": mapear(TIPOS), "status": mapear(STATUS),
    "modalidade": mapear(MODALIDADES), "status_aprovacao": mapear(APROVACAO),
    "cidade": cidade, "fonte": fonte, "url_oficial": url_canonica,
    "interesses": interesses, "trechos": trechos,
    "carga_horaria": inteiro, "dias_minimos_certificado": inteiro, "gratuito": booleano,
    **{campo: data_iso for campo in DATAS},
    **{campo: texto for campo in TEXTOS},
}


def gerar_id(item):
    chave = chave_publicacao(item)
    resumo = hashlib.sha1(repr(chave).encode("utf-8")).hexdigest()[:10]
    return f"{item['tipo']}-{resumo}"


def limpar_registro(bruto, posicao):
    nome = bruto.get("id") or f"linha-{posicao}"
    limpo, alteracoes, pendencias = {}, [], []
    for campo, valor in bruto.items():
        novo, problema = PADRONIZADORES.get(campo, lambda v: (v, None))(valor)
        limpo[campo] = novo
        if novo != valor:
            alteracoes.append({"id": nome, "campo": campo, "de": valor, "para": novo})
        if problema:
            pendencias.append({"id": nome, "campo": campo, "valor": valor, "problema": problema})
    motivo = next((
        f"{campo} ausente ou inválido" for campo in ("tipo", "titulo", "url_oficial")
        if limpo.get(campo) is None or (campo == "tipo" and limpo[campo] not in set(TIPOS.values()))
    ), None)
    if motivo is None and limpo.get("id") is None:
        limpo = {"id": gerar_id(limpo), **limpo}
        alteracoes.append({"id": nome, "campo": "id", "de": None, "para": limpo["id"]})
    return limpo, motivo, alteracoes, pendencias


def completude(item):
    return sum(not ausente(valor) for valor in item.values())


def mesclar(mantido, outro):
    preenchidos = []
    for campo, valor in outro.items():
        if ausente(mantido.get(campo)) and not ausente(valor):
            mantido[campo] = valor
            preenchidos.append(campo)
    return preenchidos


def aplicar_prazo(item, consulta, alteracoes):
    prazo, dia = item.get("prazo"), item.get("consultado_em") or consulta
    if item.get("status") == "aberto" and prazo and dia and prazo < dia:
        alteracoes.append({"id": item["id"], "campo": "status", "de": "aberto", "para": "encerrado"})
        item["status"] = "encerrado"


def perfil(registros):
    unicos, duplicatas = limpar_para_contagem(registros)
    distintos = lambda campo: sorted({str(item.get(campo)) for item in registros})
    return {
        "n_registros": len(registros),
        "duplicatas_pelo_criterio_do_explorar": len(duplicatas),
        "por_tipo": dict(sorted(Counter(str(i.get("tipo")) for i in registros).items())),
        "valores_distintos": {c: distintos(c) for c in ("tipo", "status", "modalidade", "cidade", "fonte")},
        "datas_fora_do_padrao_iso": sum(
            1 for i in registros for c in DATAS if i.get(c) and not ISO.fullmatch(str(i[c]))
        ),
        "campos_ausentes": {c: sum(ausente(i.get(c)) for i in registros) for c in CAMPOS},
    }


def limpar(bruta):
    consulta = bruta.get("consulta_em")
    registros, descartados, removidos, alteracoes, pendencias = [], [], [], [], []
    por_id, por_publicacao = {}, {}
    for posicao, item in enumerate(bruta["registros"], start=1):
        limpo, motivo, mudancas, avisos = limpar_registro(item, posicao)
        alteracoes += mudancas
        pendencias += avisos
        if motivo:
            descartados.append({"id": item.get("id") or f"linha-{posicao}", "motivo": motivo})
            continue
        publicacao = chave_publicacao(limpo)
        alvo = por_id.get(limpo["id"], por_publicacao.get(publicacao))
        if alvo is None:
            registros.append(limpo)
            por_id[limpo["id"]] = limpo
            por_publicacao[publicacao] = limpo
            continue
        mantido, descartado = (limpo, alvo) if completude(limpo) > completude(alvo) else (alvo, limpo)
        preenchidos = mesclar(mantido, descartado)
        posicao_alvo = next(i for i, atual in enumerate(registros) if atual is alvo)
        registros[posicao_alvo] = mantido
        for outro in (limpo, alvo):
            por_id[outro["id"]] = mantido
            por_publicacao[chave_publicacao(outro)] = mantido
        removidos.append({
            "mantido": mantido["id"], "removido": descartado["id"],
            "criterio": "id" if limpo["id"] == alvo["id"] else "publicacao_oficial",
            "campos_preenchidos": preenchidos,
        })
    for item in registros:
        aplicar_prazo(item, consulta, alteracoes)
    grupos = {}
    for item in registros:
        chave = (sem_acentos(item["titulo"]), sem_acentos(item.get("instituicao") or ""), item.get("cidade"))
        grupos.setdefault(chave, []).append(item["id"])
    possiveis = [{"ids": ids, "motivo": "mesmo título, instituição e cidade com publicações distintas"}
                 for ids in grupos.values() if len(ids) > 1]
    catalogo = {"versao": VERSAO, "consulta_em": consulta, "registros": registros}
    relatorio = {
        "versao": VERSAO, "n_entrada": len(bruta["registros"]), "n_saida": len(registros),
        "descartados": descartados, "duplicatas_removidas": removidos,
        "possiveis_duplicatas_para_revisao": possiveis, "pendencias": pendencias,
        "alteracoes_por_campo": dict(sorted(Counter(a["campo"] for a in alteracoes).items())),
        "alteracoes": alteracoes,
        "antes": perfil(bruta["registros"]), "depois": perfil(registros),
    }
    return catalogo, relatorio


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entrada", type=Path, default=RAIZ / "dados/amostra-bruta.json")
    parser.add_argument("--saida", type=Path, default=RAIZ / "dados/catalogo-if03.json")
    parser.add_argument("--relatorio", type=Path, default=RAIZ / "analise/limpeza-relatorio.json")
    args = parser.parse_args()
    catalogo, relatorio = limpar(ler_json(args.entrada))
    relatorio["entrada"], relatorio["saida"] = args.entrada.name, args.saida.name
    gravar_json(catalogo, args.saida)
    gravar_json(relatorio, args.relatorio)


if __name__ == "__main__":
    main()
