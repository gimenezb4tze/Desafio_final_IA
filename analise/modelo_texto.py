"""Classificação supervisionada de trechos e extração pelo vocabulário de TI."""
from collections import Counter, defaultdict
from math import log, sqrt
from pathlib import Path
import re
import unicodedata

from catalogo import ler_json

MODELO = "IFstart TF-IDF + vizinho mais próximo (v1)"
TREINO = Path(__file__).with_name("treino-ia.json")
ESCOLARIDADES = {"tecnico_aceito", "graduacao_obrigatoria", "tecnico_incompativel", "ambigua"}
AREAS_TDS = re.compile(
    r"\b(ti|informatica|computacao|tecnologia da informacao|desenvolvimento de sistemas|"
    r"sistemas de informacao|engenharia de software|redes de computadores)\b"
)
NIVEL_TECNICO = re.compile(r"\b(?:ensino|curso|nivel|formacao|cursando) tecnic[oa]\b")
ALTERNATIVA_TECNICA = re.compile(
    r"\b(?:ensino|curso|nivel|formacao) tecnic[oa] ou (?:ensino )?superior\b|"
    r"\b(?:graduacao|ensino superior) ou (?:(?:curso|ensino) )?tecnic[oa]\b"
)
NEGACAO_TECNICO = re.compile(
    r"\bnao (?:aceita\w*|admite\w*) (?:(?:ensino|curso|nivel) )?tecnic[oa]\b"
)
MATRICULA_TECNICA = re.compile(r"\b(?:cursando|matriculad[oa] em|estudante de|aceitamos)\b.{0,35}\btecnic[oa]\b")
EXIGENCIA_FORMACAO = re.compile(r"\b(?:requisitos?|obrigatori[oa]s?|exig\w+|necessari[oa]s?)\b")
NIVEL_SUPERIOR = re.compile(r"\b(?:ensino superior|graduacao|curso superior)\b")


def escolaridade_jooble(texto):
    """Exige escolaridade explícita e encaminha trechos inconclusivos à revisão."""
    if NEGACAO_TECNICO.search(texto):
        return "ambigua"
    aceita_tecnico = ALTERNATIVA_TECNICA.search(texto) or MATRICULA_TECNICA.search(texto) or (
        EXIGENCIA_FORMACAO.search(texto) and NIVEL_TECNICO.search(texto)
    )
    if aceita_tecnico and AREAS_TDS.search(texto):
        if not NIVEL_SUPERIOR.search(texto) or ALTERNATIVA_TECNICA.search(texto):
            return "tecnico_aceito"
    if EXIGENCIA_FORMACAO.search(texto) and NIVEL_SUPERIOR.search(texto) and not aceita_tecnico:
        if not re.search(r"\b(?:desejavel|diferencial|preferencial|nao|dispensavel)\b", texto):
            return "graduacao_obrigatoria"
    return "sem_escolaridade"


def sem_acentos(texto):
    decomposto = unicodedata.normalize("NFKD", texto.casefold())
    return " ".join("".join(c for c in decomposto if not unicodedata.combining(c)).split())


def tokens(texto):
    return re.findall(r"[a-z0-9]+", sem_acentos(texto))


def atributos(texto):
    palavras = tokens(texto)
    texto_linear = " " + " ".join(palavras) + " "
    return (
        Counter(f"palavra:{p}" for p in palavras)
        + Counter(f"par:{p} {q}" for p, q in zip(palavras, palavras[1:]))
        + Counter(
            f"caractere:{texto_linear[i:i + tamanho]}"
            for tamanho in (3, 4, 5) for i in range(len(texto_linear) - tamanho + 1)
        )
    )


class Classificador:
    """Aprende IDF no corpus e usa similaridade de cosseno no vizinho mais próximo."""

    def __init__(self, exemplos):
        documentos = [(rotulo, atributos(texto)) for rotulo, texto in exemplos]
        frequencias = Counter(chave for _, doc in documentos for chave in doc)
        self.idf = {
            chave: 1 + log((len(documentos) + 1) / (freq + 1))
            for chave, freq in frequencias.items()
        }
        self.exemplos = [(rotulo, self.vetor(doc)) for rotulo, doc in documentos]

    def vetor(self, contagens):
        pesos = {
            chave: (1 + log(freq)) * self.idf[chave]
            for chave, freq in contagens.items() if chave in self.idf
        }
        norma = sqrt(sum(valor ** 2 for valor in pesos.values()))
        return {chave: valor / norma for chave, valor in pesos.items()} if norma else {}

    def classificar(self, texto, padrao):
        consulta = self.vetor(atributos(texto))
        notas = defaultdict(float)
        for rotulo, exemplo in self.exemplos:
            similaridade = sum(valor * exemplo.get(chave, 0) for chave, valor in consulta.items())
            notas[rotulo] = max(notas[rotulo], similaridade)
        ordenadas = sorted(notas.items(), key=lambda par: (-par[1], par[0]))
        melhor, nota = ordenadas[0]
        margem = nota - ordenadas[1][1]
        return {
            "rotulo": melhor if nota >= 0.20 and margem >= 0.025 else padrao,
            "similaridade": round(nota, 3),
            "margem": round(margem, 3),
        }


class Interpretador:
    def __init__(self, caminho_treino=TREINO):
        treino = ler_json(caminho_treino)
        self.escolaridade = Classificador(treino["escolaridade"])
        self.papel = Classificador(treino["papel"])
        self.vocabulario = treino["vocabulario"]
        self.padroes = {
            nome: re.compile(
                r"(?<!\w)(?:" + "|".join(
                    re.escape(sem_acentos(termo)) for termo in sorted([nome, *aliases], key=lambda a: -len(a))
                ) + r")(?!\w)"
            )
            for nome, aliases in self.vocabulario.items()
        }

    def normalizar(self, habilidade):
        termo = sem_acentos(habilidade)
        for nome, correspondencia in self.padroes.items():
            if correspondencia.fullmatch(termo):
                return nome
        return termo

    def interpretar(self, trechos, *, fonte=None):
        leituras = {}
        evidencias = defaultdict(list)
        grupos = {"obrigatorias": {}, "diferenciais": {}}
        restricoes_tecnicas = []

        for id_trecho, trecho in trechos.items():
            texto = sem_acentos(trecho)
            nivel = self.escolaridade.classificar(trecho, "sem_escolaridade")
            # O rótulo aprendido exige apoio explícito no anúncio para liberar a vaga.
            rotulo = nivel["rotulo"]
            alternativa = ALTERNATIVA_TECNICA.search(texto)
            if alternativa:
                rotulo = "tecnico_aceito"
            if NEGACAO_TECNICO.search(texto):
                restricoes_tecnicas.append(id_trecho)
            if rotulo == "tecnico_aceito" and (
                not (alternativa or NIVEL_TECNICO.search(texto)) or not AREAS_TDS.search(texto)
            ):
                rotulo = "ambigua"
            if fonte == "Jooble":
                rotulo = escolaridade_jooble(texto)
            if rotulo in ESCOLARIDADES:
                evidencias[rotulo].append(id_trecho)

            papel = self.papel.classificar(trecho, "outro")
            if papel["rotulo"] in grupos:
                encontrados = [
                    (nome, trecho.start(), trecho.end())
                    for nome, correspondencia in self.padroes.items()
                    for trecho in correspondencia.finditer(texto)
                ]
                for nome, inicio, fim in encontrados:
                    sobreposto = any(
                        outro_inicio <= inicio and outro_fim >= fim and outro_fim - outro_inicio > fim - inicio
                        for _, outro_inicio, outro_fim in encontrados
                    )
                    if not sobreposto:
                        grupos[papel["rotulo"]][nome] = id_trecho
            leituras[id_trecho] = {
                "escolaridade": nivel, "escolaridade_com_regra": rotulo, "papel": papel,
            }

        niveis_explicitos = set(evidencias) - {"ambigua"}
        escolaridade = next(iter(niveis_explicitos)) if len(niveis_explicitos) == 1 else "ambigua"
        if escolaridade == "tecnico_aceito" and restricoes_tecnicas:
            escolaridade = "ambigua"
        ids = evidencias[escolaridade]
        if escolaridade == "ambigua":
            if not ids:
                ids = [id_trecho for nivel in sorted(niveis_explicitos) for id_trecho in evidencias[nivel]]
            ids = list(dict.fromkeys(ids + restricoes_tecnicas))
        return {
            "escolaridade": escolaridade,
            "evidencias": ids,
            "classificacao_por_trecho": leituras,
            **{
                grupo: [{"nome": nome, "trecho": id_trecho} for nome, id_trecho in habilidades.items()]
                for grupo, habilidades in grupos.items()
            },
        }
