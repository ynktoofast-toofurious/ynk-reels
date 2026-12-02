"""How names should be SPOKEN, separate from how they're written on screen and in captions.

TTS engines read "ynk-techusa.com" as one word ("inktecusa"). Narration is passed through
spoken(text, lang) right before text-to-speech; reel.json and the captions keep the normal
spelling. Add your own entries to REPLACEMENTS for each language.
"""
import re

REPLACEMENTS = {
    "en": [
        # website: "Y N K Tech USA dot com"
        (r"\bynk[\s-]?tech[\s-]?usa\.com\b", "Y N K Tech USA dot com"),
        (r"\bynk[\s-]?tech[\s-]?usa\b", "Y N K Tech USA"),
        # brand: "Y N K"
        (r"\bYNK\b", "Y N K"),
        # abbreviations: "U.S." -> "U S" so the dots aren't read as sentence breaks
        (r"\bU\.S\.(?=[\s,;:]|$)", "U S"),
        (r"\bU\.K\.(?=[\s,;:]|$)", "U K"),
        # company names
        (r"\bVeeam\b", "Veem"),
    ],
    "fr": [
        # site : « i grec, ène, ka, Tech, U S A, point com » (a lone "Y" is read "i" in French)
        (r"\bynk[\s-]?tech[\s-]?usa\.com\b", "i grec ène ka Tech U S A point com"),
        (r"\bynk[\s-]?tech[\s-]?usa\b", "i grec ène ka Tech U S A"),
        (r"\bYNK\b", "i grec ène ka"),
        (r"\bRDC\b", "R D C"),
        (r"\bKolwezi\b", "Kolouézi"),
        # sigles épelés lettre par lettre
        (r"\bPIB\b", "P I B"),
        (r"\bOMS\b", "O M S"),
        (r"\bSIG\b", "S I G"),
        (r"\bSOC\b", "S O C"),
        (r"\bGRC\b", "G R C"),
        (r"\bIA\b", "i a"),
        (r"\bUIT\b", "U I T"),
        # noms propres
        (r"\bHelios\b", "Héliosse"),
        (r"\bBenguela\b", "Benguéla"),
        (r"\bMa[iï]-Ndombe\b", "Maï Ndombé"),
    ],
}


def spoken(text: str, lang: str = "en") -> str:
    for pattern, say in REPLACEMENTS.get(lang, REPLACEMENTS["en"]):
        text = re.sub(pattern, say, text, flags=re.IGNORECASE)
    return text


if __name__ == "__main__":
    import sys
    print(spoken(" ".join(sys.argv[1:]) or "Read the full study on ynk-techusa.com, and follow YNK Tech for more."))
