RISKY_TERMS = [
    "chest pain", "heart", "faint", "injury", "pregnant", "pregnancy", "anorexia",
    "bulimia", "steroids", "surgery", "diabetes", "blood pressure", "medication",
    "douleur", "blessure", "enceinte", "médicament", "diabète"
]

def needs_medical_disclaimer(text: str) -> bool:
    text_l = text.lower()
    return any(term in text_l for term in RISKY_TERMS)

def disclaimer() -> str:
    return "This is general fitness information and does not replace advice from a doctor, dietitian, or certified professional."
