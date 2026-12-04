"""Resume o catálogo antes de qualquer interpretação por IA."""
import argparse
from collections import Counter
from pathlib import Path

from catalogo import RAIZ, ler_json, gravar_json, chave_publicacao

CAMPOS = (
    "id", "tipo", "titulo", "instituicao", "fonte", "url_oficial",
    "consultado_em", "prazo", "status", "cidade", "modalidade", "publico",
)


def ausente(valor):
    return valor is None or (isinstance(valor, str) and not valor.strip())


def contagens(registros, campo):
    return Counter(
        "(ausente)" if ausente(item.get(campo)) else item[campo]
        for item in registros
    )


def limpar_para_contagem(registros):
    ids = set()
    publicacoes = set()
    unicos = []
    duplicatas = []
    for item in registros:
        id_item = item.get("id")
        id_repetido = id_item in ids
        publicacao = chave_publicacao(item)
        fonte_repetida = publicacao is not None and publicacao in publicacoes
        if id_repetido or fonte_repetida:
            duplicatas.append({
                "id": id_item,
                "id_repetido": id_repetido,
                "publicacao_repetida": fonte_repetida,
            })
            continue
        unicos.append(item)
        if not ausente(id_item):
            ids.add(id_item)
        if publicacao is not None:
            publicacoes.add(publicacao)
    return unicos, duplicatas


def explorar(registros, anotacoes):
    unicos, duplicatas = limpar_para_contagem(registros)
    vagas = [item for item in unicos if item.get("tipo") == "vaga"]
    anotadas = [anotacoes[item["id"]] for item in vagas if item.get("id") in anotacoes]

    def habilidades(campo):
        return Counter(habilidade for item in anotadas for habilidade in item[campo])

    return {
        "n_entrada": len(registros),
        "n_publicacoes_unicas": len(unicos),
        "n_vagas": len(vagas),
        "n_vagas_com_revisao_humana": len(anotadas),
        "vagas_sem_revisao": [item.get("id") for item in vagas if item.get("id") not in anotacoes],
        "por_fonte": contagens(unicos, "fonte"),
        "por_tipo": contagens(unicos, "tipo"),
        "por_status": contagens(unicos, "status"),
        "duplicatas_excluidas": duplicatas,
        "titulos_iguais": {
            titulo: total for titulo, total in contagens(unicos, "titulo").items()
            if titulo != "(ausente)" and total > 1
        },
        "campos_ausentes": {
            campo: sum(ausente(item.get(campo)) for item in unicos) for campo in CAMPOS
        },
        "escolaridade_revisada": contagens(anotadas, "escolaridade"),
        "habilidades_obrigatorias_revisadas": habilidades("obrigatorias"),
        "habilidades_desejaveis_revisadas": habilidades("diferenciais"),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bruta", type=Path, default=RAIZ / "dados/amostra-bruta.json")
    parser.add_argument("--catalogo-if03", type=Path)
    parser.add_argument("--saida", type=Path)
    args = parser.parse_args()
    bruta = ler_json(args.bruta)
    revisoes = {
        item["id"]: item["revisao_humana"]
        for item in bruta["registros"] if "revisao_humana" in item
    }
    resumo = {
        "consulta_em": bruta["consulta_em"],
        "estado": "com_if03" if args.catalogo_if03 else "preliminar_aguarda_if03",
        "amostra_bruta": explorar(bruta["registros"], revisoes),
    }
    if args.catalogo_if03:
        limpa = ler_json(args.catalogo_if03)
        resumo["catalogo_if03"] = explorar(limpa["registros"], revisoes)
    gravar_json(resumo, args.saida)


if __name__ == "__main__":
    main()
