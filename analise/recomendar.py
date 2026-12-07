"""Interpreta vagas com um modelo local e recomenda para perfis fictícios de TDS."""
import argparse
from datetime import date, timedelta
from pathlib import Path

from catalogo import RAIZ, gravar_json, ler_json

from modelo_texto import MODELO, Interpretador, sem_acentos


def vincular_evidencias(interpretacao, trechos):
    def evidencia(id_trecho):
        return {"id": id_trecho, "texto": trechos[id_trecho]}

    grupos = {}
    for grupo in ("obrigatorias", "diferenciais"):
        grupos[grupo] = {
            skill["nome"]: {"nome": skill["nome"], "evidencia": evidencia(skill["trecho"])}
            for skill in interpretacao[grupo]
        }
    for nome in grupos["obrigatorias"]:
        grupos["diferenciais"].pop(nome, None)
    return {
        "escolaridade": interpretacao["escolaridade"],
        "evidencias_escolaridade": [evidencia(id_trecho) for id_trecho in interpretacao["evidencias"]],
        **grupos,
    }


def disponivel(item, dia):
    if item["status"] != "aberto":
        return False
    if item.get("prazo") and date.fromisoformat(item["prazo"]) < dia:
        return False
    if item.get("conclusao_ate"):
        inicio = dia + timedelta(days=item.get("dias_minimos_certificado", 0))
        return inicio <= date.fromisoformat(item["conclusao_ate"])
    return True


def capacitacoes(registros, lacunas, dia, normalizar):
    candidatas = []
    for curso in registros:
        if curso["tipo"] not in {"curso", "projeto_ensino"}:
            continue
        if curso["tipo"] == "projeto_ensino" and curso.get("status_aprovacao") != "aprovado":
            continue
        if not curso.get("gratuito") or not disponivel(curso, dia):
            continue
        ementa = {normalizar(nome): trecho for nome, trecho in curso.get("ementa_por_habilidade", {}).items()}
        cobertura = {chave: ementa[chave] for chave in lacunas if chave in ementa}
        if cobertura:
            candidatas.append((curso, cobertura))

    indicacoes = []
    restantes = set(lacunas)
    for curso, cobertura in sorted(candidatas, key=lambda par: (-len(par[1]), par[0]["id"])):
        cobertas = {lacunas[chave]["nome"]: trecho for chave, trecho in cobertura.items() if chave in restantes}
        if cobertas:
            indicacoes.append({
                "id": curso["id"], "titulo": curso["titulo"], "url_oficial": curso["url_oficial"],
                "habilidades_cobertas": cobertas, "prazo": curso.get("prazo"),
                "conclusao_ate": curso.get("conclusao_ate"), "modalidade": curso.get("modalidade"),
                "acesso": curso.get("evidencia_status"),
            })
            restantes.difference_update(cobertura)
    return indicacoes, [lacunas[chave]["nome"] for chave in lacunas if chave in restantes]


def avaliar(vaga, leitura, perfil, registros, dia, normalizar):
    if vaga["status"] == "encerrado" or (
        vaga.get("prazo") and date.fromisoformat(vaga["prazo"]) < dia
    ):
        return {"estado": "encerrada", "explicacao": "Inscrições encerradas na data avaliada."}
    if not disponivel(vaga, dia):
        return {"estado": "revisao", "explicacao": "Candidatura sem situação confirmada."}
    escolaridade = leitura["escolaridade"]
    if escolaridade == "graduacao_obrigatoria":
        return {"estado": "inelegivel", "explicacao": "O anúncio exige graduação."}
    if escolaridade == "tecnico_incompativel":
        return {"estado": "inelegivel", "explicacao": "A área técnica exigida é incompatível com TDS."}
    if escolaridade == "ambigua":
        return {"estado": "revisao", "explicacao": "Confirmar com o recrutador se aceita curso técnico em TDS."}

    habilidades = {normalizar(nome) for nome in perfil["habilidades"]}
    lacunas = {
        chave: skill for chave, skill in leitura["obrigatorias"].items() if chave not in habilidades
    }
    atendidas = [
        skill["nome"] for chave, skill in leitura["obrigatorias"].items() if chave in habilidades
    ]
    interesses_perfil = {sem_acentos(interesse) for interesse in perfil["interesses"]}
    interesses = [
        area for area in vaga.get("interesses", [])
        if sem_acentos(area) in interesses_perfil
    ]
    modalidade = vaga.get("modalidade")
    preferida = perfil.get("modalidade")
    coincide = bool(modalidade and preferida and sem_acentos(modalidade) == sem_acentos(preferida))
    nomes_lacunas = [skill["nome"] for skill in lacunas.values()]
    formacao, sem_cobertura = ([], nomes_lacunas)
    if 1 <= len(lacunas) <= 2:
        formacao, sem_cobertura = capacitacoes(registros, lacunas, dia, normalizar)

    explicacao = ["O anúncio aceita curso técnico na área."]
    if atendidas:
        explicacao.append("Você declarou " + ", ".join(atendidas) + ".")
    if nomes_lacunas:
        explicacao.append("Ainda faltam no perfil " + ", ".join(nomes_lacunas) + ".")
    if interesses:
        explicacao.append("A vaga combina com seu interesse em " + ", ".join(interesses) + ".")
    if coincide:
        explicacao.append("A modalidade " + modalidade + " coincide com sua preferência.")
    elif modalidade and preferida:
        explicacao.append(f"A vaga é {modalidade} e sua preferência é {preferida}.")
    if formacao:
        explicacao.append("A ementa da capacitação indicada cobre as habilidades listadas na ficha.")
    if sem_cobertura and 1 <= len(lacunas) <= 2:
        explicacao.append("A amostra ainda não tem capacitação confirmada para " + ", ".join(sem_cobertura) + ".")

    return {
        "estado": "recomendada" if len(lacunas) <= 2 else "baixa_aderencia",
        "explicacao": " ".join(explicacao), "habilidades_atendidas": atendidas,
        "lacunas": nomes_lacunas, "capacitacoes": formacao, "lacunas_sem_capacitacao": sem_cobertura,
        "interesses_coincidentes": interesses, "modalidade_coincide": coincide,
    }


def gerar(registros, perfis, dia):
    modelo = Interpretador()
    vagas = [item for item in registros if item["tipo"] == "vaga"]
    leituras = {}
    for vaga in vagas:
        bruta = modelo.interpretar(vaga["trechos"], fonte=vaga.get("fonte"))
        leituras[vaga["id"]] = {"modelo": bruta, **vincular_evidencias(bruta, vaga["trechos"])}

    resultados = []
    for perfil in perfis:
        decisoes = [
            {
                "id": vaga["id"], "titulo": vaga["titulo"], "instituicao": vaga["instituicao"],
                "url_oficial": vaga["url_oficial"], "prazo": vaga.get("prazo"),
                "fonte": vaga["fonte"], "consultado_em": vaga["consultado_em"],
                "modalidade": vaga.get("modalidade"), "status_fonte": vaga["status"],
                **avaliar(vaga, leituras[vaga["id"]], perfil, registros, dia, modelo.normalizar),
            }
            for vaga in vagas
        ]
        ativas = sorted(
            (item for item in decisoes if item["estado"] == "recomendada"),
            key=lambda item: (
                not item["modalidade_coincide"], -len(item["interesses_coincidentes"]),
                len(item["lacunas"]), item["id"],
            ),
        )
        resultados.append({
            "perfil_id": perfil["id"],
            "recomendacoes_ativas": [item["id"] for item in ativas],
            "decisoes": decisoes,
        })
    return {"versao": 1, "modelo": MODELO, "avaliado_em": dia.isoformat(), "interpretacoes": leituras, "resultados": resultados}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalogo", type=Path, default=RAIZ / "dados/catalogo-if03.json")
    parser.add_argument("--perfis", type=Path, default=RAIZ / "dados/perfis-tds.json")
    parser.add_argument("--data", type=date.fromisoformat, required=True)
    parser.add_argument("--saida", type=Path)
    args = parser.parse_args()
    registros = ler_json(args.catalogo)["registros"]
    perfis = ler_json(args.perfis)
    gravar_json(gerar(registros, perfis, args.data), args.saida)


if __name__ == "__main__":
    main()
