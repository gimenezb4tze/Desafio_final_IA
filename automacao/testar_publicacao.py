"""Testes do limite entre a ingestão, a revisão e o catálogo público."""
import argparse
from copy import deepcopy
from datetime import date
from pathlib import Path
import unittest
from unittest.mock import patch

from servico_ia import processar, publicar
from catalogo import gravar_json
from modelo_texto import Interpretador
from publicacao import montar_publicacao, assinatura

DIA = "2026-12-06"
VAGA = {
    "id": "vaga-jooble-9745", "tipo": "vaga", "titulo": "Estágio em suporte do catálogo de teste",
    "instituicao": "Organização da demonstração", "fonte": "Jooble", "status": "aberto",
    "url_oficial": "https://br.jooble.org/desc/9745", "consultado_em": DIA,
    "trechos": {"1": "Requisitos: cursando ensino técnico em informática.",
                "2": "Conhecimento obrigatório em Microsoft Office."},
}
CURSO = {
    "id": "curso-mslearn-git", "tipo": "curso", "titulo": "Introdução ao Git",
    "instituicao": "Microsoft", "fonte": "Microsoft Learn", "status": "aberto",
    "url_oficial": "https://learn.microsoft.com/pt-br/training/modules/intro-to-git/",
    "consultado_em": DIA, "modalidade": "online", "gratuito": True,
    "ementa_por_habilidade": {"git": "Introdução ao Git"},
}
SAUDE = {"fontes_validadas": True, "teste": False, "execucao": "validacao-local",
         "coletado_em": DIA + "T09:00:00Z", "saude": [
             {"id": fonte, "ok": True} for fonte in ("curadoria", "jooble", "microsoft-learn")]}


def entrada(*registros):
    return processar({"consulta_em": DIA, "registros": list(registros)})


def aprovar(registro, url=None):
    return {"id": registro["id"], "sha256": assinatura(registro),
            "url_oficial": url or registro["url_oficial"], "verificado_em": DIA}


def fixture():
    candidato = entrada(CURSO)["catalogo"]
    return montar_publicacao(candidato, SAUDE, [aprovar(candidato["registros"][0])])


class TestarPublicacao(unittest.TestCase):
    def test_modelo_exige_escolaridade_jooble(self):
        ia = Interpretador()
        self.assertEqual("ambigua", ia.interpretar({"1": "Install and configure software on workstations"},
                                                   fonte="Jooble")["escolaridade"])
        self.assertEqual("ambigua", ia.interpretar({"1": "Ensino superior desejável como diferencial."},
                                                   fonte="Jooble")["escolaridade"])
        self.assertEqual("tecnico_aceito", ia.interpretar(VAGA["trechos"], fonte="Jooble")["escolaridade"])
        self.assertEqual("graduacao_obrigatoria", ia.interpretar(
            {"1": "Requisito obrigatório: ensino superior completo em TI."}, fonte="Jooble")["escolaridade"])
        self.assertEqual("pacote Office", ia.normalizar("Microsoft Office"))

    def test_ia_catalogo_e_eda_apos_limpeza(self):
        resultado = entrada(VAGA, CURSO)
        self.assertEqual(2, resultado["eda"]["catalogo_if03"]["n_publicacoes_unicas"])
        leituras = resultado["recomendacoes"]["interpretacoes"]
        self.assertEqual({"vaga-jooble-9745"}, set(leituras))
        self.assertEqual("tecnico_aceito", leituras[VAGA["id"]]["escolaridade"])
        self.assertEqual(DIA, resultado["catalogo"]["consulta_em"])

    def test_publicacao_preserva_em_falha_total_parcial_e_teste(self):
        catalogo = entrada(CURSO)["catalogo"]
        aceite = aprovar(catalogo["registros"][0])
        parcial = {**SAUDE, "saude": [
            {**f, "ok": f["id"] != "jooble"} for f in SAUDE["saude"]
        ]}
        for invalida in ({**SAUDE, "teste": True}, {**SAUDE, "saude": []}, parcial):
            with self.assertRaisesRegex(ValueError, "Catálogo anterior preservado"):
                montar_publicacao(catalogo, invalida, [aceite])
        with patch.dict("os.environ", {"IFSTART_PUBLICAR": "true"}):
            with patch("servico_ia.enviar_snapshot") as enviar:
                resultado = publicar({"catalogo": catalogo, "coleta": {**SAUDE, "teste": True}})
                self.assertEqual("preservado", resultado["status"])
                enviar.assert_not_called()

    def test_rejeita_dado_de_teste_e_vaga_com_link_intermediario(self):
        for dado, esperado in (
            ({**CURSO, "id": "teste-curso"}, "não corresponde"),
            (VAGA, "URL final do recrutador"),
        ):
            catalogo = entrada(dado)["catalogo"]
            with self.assertRaisesRegex(ValueError, esperado):
                montar_publicacao(catalogo, SAUDE, [aprovar(catalogo["registros"][0])], base=[])

    def test_preserva_id_na_duplicata_entre_fontes(self):
        catalogo = entrada(VAGA)["catalogo"]
        fonte = "https://recrutador.example.org/vagas/suporte"
        direto = {**VAGA, "id": "vaga-recrutador-1", "fonte": "Recrutador", "url_oficial": fonte}
        pacote = montar_publicacao(catalogo, SAUDE, [aprovar(catalogo["registros"][0], fonte)], base=[direto])
        self.assertEqual([direto["id"]], [r["id"] for r in pacote["registros"]])
        self.assertEqual({VAGA["id"]: direto["id"]}, pacote["duplicatas"])
        self.assertEqual({direto["id"]}, set(pacote["interpretacoes"]))

    def test_revisao_encaminha_links_diferentes_com_identidade_parecida(self):
        catalogo = entrada(VAGA)["catalogo"]
        direto = {**VAGA, "id": "vaga-recrutador-1", "fonte": "Recrutador",
                  "url_oficial": "https://recrutador.example.org/vagas/1"}
        aceite = aprovar(catalogo["registros"][0], "https://recrutador.example.org/vagas/2")
        with self.assertRaisesRegex(ValueError, "parece duplicar"):
            montar_publicacao(catalogo, SAUDE, [aceite], base=[direto])

    def test_publicacao_aprova_um_curso_e_preserva_ultima_em_conteudo_modificado(self):
        catalogo = entrada(VAGA, CURSO)["catalogo"]
        registro = next(r for r in catalogo["registros"] if r["id"] == CURSO["id"])
        aceite = aprovar(registro)
        pacote = montar_publicacao(catalogo, SAUDE, [aceite])
        ids = {r["id"] for r in pacote["registros"]}
        self.assertIn(CURSO["id"], ids)
        self.assertNotIn(VAGA["id"], ids)
        self.assertEqual(date.fromisoformat(DIA).isoformat(), pacote["consulta_em"])
        modificado = deepcopy(catalogo)
        modificado["registros"][modificado["registros"].index(registro)]["titulo"] = "Novo título"
        with self.assertRaisesRegex(ValueError, "não corresponde"):
            montar_publicacao(modificado, SAUDE, [aceite])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--fixture", type=Path, help="Gera um pacote local para o teste no navegador.")
    args = parser.parse_args()
    if args.fixture:
        gravar_json(fixture(), args.fixture)
    else:
        unittest.main(argv=[__file__])
