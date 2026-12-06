"""Compara a execução de IF-05 com as anotações humanas e os cinco casos do roteiro."""
import argparse
from pathlib import Path

from catalogo import RAIZ, gravar_json, ler_json

PROCECONTA = "vaga-pandape-3408589"
CAPACITACAO = "curso-ifrs-10534"
CONTROLES = {
    "vaga-pandape-3963377": "inelegivel",
    "vaga-gupy-12929949": "revisao",
    "vaga-gupy-12800570": "encerrada",
}
PERFIS = {
    "tds-uma-lacuna": ["redes"],
    "tds-duas-lacunas": ["manutenção de computadores", "redes"],
}


def conferir(caso, entrada, esperado, observado):
    return {
        "caso": caso, "entrada": entrada, "esperado": esperado, "observado": observado,
        "divergencia": esperado != observado,
    }


def campos_interpretacao(leitura):
    return {
        "escolaridade": leitura["escolaridade"],
        "evidencias_escolaridade": sorted(item["id"] for item in leitura["evidencias_escolaridade"]),
        **{
            campo: {nome: dado["evidencia"]["id"] for nome, dado in leitura[campo].items()}
            for campo in ("obrigatorias", "diferenciais")
        },
    }


def validar(amostra, perfis, saida):
    verificacoes = []
    for vaga in (item for item in amostra["registros"] if item["tipo"] == "vaga"):
        leitura = saida["interpretacoes"][vaga["id"]]
        humano = vaga["revisao_humana"]
        esperado = {
            "escolaridade": humano["escolaridade"],
            "evidencias_escolaridade": sorted(humano["evidencia_escolaridade"]),
            "obrigatorias": humano["obrigatorias"],
            "diferenciais": humano["diferenciais"],
        }
        verificacoes.append(conferir(
            "interpretação e evidências", {"vaga": vaga["id"], "trechos": vaga["trechos"]},
            esperado, campos_interpretacao(leitura),
        ))

    por_perfil = {resultado["perfil_id"]: resultado for resultado in saida["resultados"]}
    for perfil in perfis:
        perfil_id = perfil["id"]
        lacunas = PERFIS[perfil_id]
        resultado = por_perfil[perfil_id]
        ativas = resultado["recomendacoes_ativas"]
        decisoes = {item["id"]: item for item in resultado["decisoes"]}
        vaga = decisoes[PROCECONTA]
        verificacoes.append(conferir(
            "recomendação e capacitação", {"perfil": perfil, "vaga": PROCECONTA},
            {
                "estado": "recomendada", "ativa": True, "lacunas": lacunas,
                "cobertura": {CAPACITACAO: lacunas}, "tem_lacunas_na_explicacao": True,
                "interesses_coincidentes": ["suporte"], "modalidade_coincide": True,
            },
            {
                "estado": vaga["estado"], "ativa": PROCECONTA in ativas,
                "lacunas": sorted(vaga.get("lacunas", [])),
                "cobertura": {
                    curso["id"]: sorted(curso["habilidades_cobertas"])
                    for curso in vaga.get("capacitacoes", [])
                    if curso["url_oficial"] == "https://moodle.ifrs.edu.br/course/info.php?id=10534"
                },
                "tem_lacunas_na_explicacao": all(nome in vaga["explicacao"] for nome in lacunas),
                "interesses_coincidentes": vaga.get("interesses_coincidentes"),
                "modalidade_coincide": vaga.get("modalidade_coincide"),
            },
        ))
        for id_vaga, estado in CONTROLES.items():
            verificacoes.append(conferir(
                "controle de catálogo ativo", {"perfil": perfil_id, "vaga": id_vaga},
                {"estado": estado, "ativa": False},
                {"estado": decisoes[id_vaga]["estado"], "ativa": id_vaga in ativas},
            ))

    ajustes_escolaridade = []
    for id_vaga, leitura in saida["interpretacoes"].items():
        for id_trecho, item in leitura["modelo"]["classificacao_por_trecho"].items():
            if item["escolaridade"]["rotulo"] != item["escolaridade_com_regra"]:
                ajustes_escolaridade.append({
                    "vaga": id_vaga, "trecho": id_trecho,
                    "rotulo_classificador": item["escolaridade"]["rotulo"],
                    "rotulo_com_regra": item["escolaridade_com_regra"],
                })
    return {
        "modelo": saida["modelo"], "avaliado_em": saida["avaliado_em"],
        "verificacoes": len(verificacoes),
        "divergencias_na_saida": sum(item["divergencia"] for item in verificacoes),
        "ajustes_do_rotulo_aprendido": ajustes_escolaridade,
        "casos": verificacoes,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--catalogo", type=Path, default=RAIZ / "dados/catalogo-if03.json")
    parser.add_argument("--resultado", type=Path, default=RAIZ / "analise/resultado-recomendacoes.json")
    parser.add_argument("--saida", type=Path)
    args = parser.parse_args()
    relatorio = validar(
        ler_json(args.catalogo),
        ler_json(RAIZ / "dados/perfis-tds.json"),
        ler_json(args.resultado),
    )
    gravar_json(relatorio, args.saida)
    return 1 if relatorio["divergencias_na_saida"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
