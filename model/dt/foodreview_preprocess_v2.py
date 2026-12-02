import re
import unicodedata

ALIASES = {"ko":"không", "hok":"không", "khum":"không", "k":"không", "kg":"không", "qá":"quá", "nv":"nhân viên", "mn":"mọi người", "dc":"được", "đc":"được"}
def normalize_review(text):
    text = unicodedata.normalize("NFC", text).lower()
    text = re.sub(r"https?://\S+|www\.\S+", " URL ", text, flags=re.I)
    text = re.sub(r"(.)\1{2,}", r"\1", text)
    text = re.sub(r"\b(?:" + "|".join(ALIASES) + r")\b", lambda m: ALIASES[m.group()], text)
    return " ".join(text.split())
