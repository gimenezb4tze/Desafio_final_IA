"""Testa a limpeza da IF-03 com defeitos injetados na amostra real (dados sintéticos de teste)."""
import argparse
import copy
import unittest
from pathlib import Path

from catalogo import RAIZ, gravar_json, ler_json
from limpar import limpar

AMOSTRA = RAIZ / "dados/amostra-bruta.json"


def sujar(bruta):
    """Devolve uma cópia com defeitos típicos de coleta. Os registros-base continuam reais."""
    sujo = copy.deepcopy(bruta)
    r = sujo["registros"]
    r[0]["titulo"] = "  Estágio   em TI "
    r[0]["interesses"] = ["Suporte Técnico", "Infra"]
    r[0]["fonte"] = "PANDAPE"
    r[1]["consultado_em"] = "04/12/2026"
    r[1]["modalidade"] = "PRESENCIAL "
    r[1]["cidade"] = "porto alegre - rs"
    r[2]["tipo"] = "Estágio"
    r[2]["status"] = "Aberta"
    r[2]["fonte"] = "Gupy"
    r[2]["cidade"] = "POA/RS"
    r[3]["consultado_em"] = "04-12-26"
    r[3]["cidade"] = ""
    r[4]["modalidade"] = "EAD"
    r[4]["gratuito"] = "sim"
    r[4]["carga_horaria"] = "200 h"
    r[4]["conclusao_ate"] = "31/01/2027"
    r[4]["dias_minimos_certificado"] = "28 dias"
    r[5]["status"] = "Inscrições encerradas"
    r[6]["prazo"] = ""
    r[7]["status_aprovacao"] = "Em revisão"
    copia_com_rastreio = {k: v for k, v in r[0].items() if k != "id"}
    copia_com_rastreio["url_oficial"] = "HTTPS://Proceconta.pandape.infojobs.com.br/Detail/3408589/?utm_source=x&fbclid=y"
    copia_exata = copy.deepcopy(r[1])
    sujo["registros"] += [
        copia_com_rastreio, copia_exata,
        {"id": "sem-url", "tipo": "vaga", "titulo": "Vaga sem link", "url_oficial": ""},
        {"id": "tipo-estranho", "tipo": "palestra", "titulo": "X", "url_oficial": "https://exemplo.org/x"},
    ]
    return sujo


class Limpeza(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bruta = ler_json(AMOSTRA)
        cls.catalogo, cls.relatorio = limpar(cls.bruta)

    def test_amostra_real_ja_estava_limpa(self):
        self.assertEqual(self.catalogo["registros"], self.bruta["registros"])
        self.assertEqual(self.relatorio["alteracoes"], [])

    def test_idempotente(self):
        de_novo, _ = limpar(self.catalogo)
        self.assertEqual(de_novo["registros"], self.catalogo["registros"])

    def test_amostra_suja_volta_ao_catalogo_limpo(self):
        catalogo, relatorio = limpar(sujar(self.bruta))
        self.assertEqual(catalogo["registros"], self.catalogo["registros"])
        self.assertEqual(relatorio["n_entrada"], 12)
        self.assertEqual(relatorio["n_saida"], 8)

    def test_duplicatas_e_descartes_sao_registrados(self):
        _, relatorio = limpar(sujar(self.bruta))
        criterios = sorted(item["criterio"] for item in relatorio["duplicatas_removidas"])
        self.assertEqual(criterios, ["id", "publicacao_oficial"])
        motivos = {item["id"]: item["motivo"] for item in relatorio["descartados"]}
        self.assertEqual(set(motivos), {"sem-url", "tipo-estranho"})

    def test_datas_invalidas_viram_nulo_e_ficam_pendentes(self):
        sujo = sujar(self.bruta)
        sujo["registros"][1]["prazo"] = "31/02/2026"
        catalogo, relatorio = limpar(sujo)
        self.assertIsNone(catalogo["registros"][1]["prazo"])
        self.assertIn("data_invalida", [p["problema"] for p in relatorio["pendencias"]])

    def test_vaga_aberta_com_prazo_vencido_vira_encerrada(self):
        sujo = copy.deepcopy(self.bruta)
        sujo["registros"][0]["prazo"] = "01/12/2026"
        catalogo, _ = limpar(sujo)
        self.assertEqual(catalogo["registros"][0]["status"], "encerrado")

    def test_id_ausente_e_gerado_de_forma_estavel(self):
        sujo = copy.deepcopy(self.bruta)
        del sujo["registros"][0]["id"]
        primeiro, _ = limpar(sujo)
        segundo, _ = limpar(sujo)
        self.assertEqual(primeiro["registros"][0]["id"], segundo["registros"][0]["id"])
        self.assertTrue(primeiro["registros"][0]["id"].startswith("vaga-"))

    def test_vagas_parecidas_de_recrutadores_distintos_nao_sao_duplicatas(self):
        self.assertEqual(self.relatorio["possiveis_duplicatas_para_revisao"], [])
        self.assertEqual(self.relatorio["duplicatas_removidas"], [])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--gravar-amostra-suja", type=Path)
    args, resto = parser.parse_known_args()
    if args.gravar_amostra_suja:
        gravar_json(sujar(ler_json(AMOSTRA)), args.gravar_amostra_suja)
    else:
        unittest.main(argv=["testar_limpeza", *resto])
