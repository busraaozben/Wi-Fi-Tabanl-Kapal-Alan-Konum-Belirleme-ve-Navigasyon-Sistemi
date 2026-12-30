# Çalıştır: uvicorn server:app --host 0.0.0.0 --port 8000
import pickle
from pathlib import Path
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.base import clone

HERE = Path(__file__).resolve().parent
with open(HERE / "knn_tarama_model.pkl", "rb") as f:
    B = pickle.load(f)
COLS, BOS = B["bssid_columns"], B["fillna_value"]

df = pd.read_csv(HERE / "zemin_kat_veri_seti.csv")
df["date"] = df["timestamp"].str[:10]
fp = df.pivot_table(index=["reference_point", "date", "timestamp"],
                    columns="bssid", values="rssi").reindex(columns=COLS).fillna(BOS)

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class Tarama(BaseModel):
    readings: dict[str, float]  # {bssid: rssi}

@app.post("/predict")
def predict(t: Tarama):
    r = {k.upper(): v for k, v in t.readings.items()}
    if not any(c.upper() in r for c in COLS):
        raise HTTPException(422, "Bilinen erişim noktası yok")
    x = [[r.get(c.upper(), BOS) for c in COLS]]
    return {"rp": str(B["model"].predict(x)[0])}

@app.get("/ornek")
def ornek():
    """Kayıtlı bir taramayı, o günü eğitimden çıkararak tahmin eder."""
    s = fp.sample(1)
    rp, gun, _ = s.index[0]
    train = fp[fp.index.get_level_values("date") != gun]
    m = clone(B["model"]).fit(train.to_numpy(), train.index.get_level_values("reference_point"))
    return {"rp": str(m.predict(s.to_numpy())[0]), "gercek": rp}
