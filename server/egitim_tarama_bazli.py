# Her örnek = bir tarama (tüm BSSID'lerin RSSI vektörü). Test: hiç görülmemiş bir gün.
import pickle
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.neighbors import KNeighborsClassifier

HERE = Path(__file__).resolve().parent
BOS = -100          # taramada görülmeyen erişim noktası
M_PER_PX = 0.1      # haritadaki tahmini ölçek

df = pd.read_csv(HERE / "zemin_kat_veri_seti.csv")
df["date"] = df["timestamp"].str[:10]
fp = df.pivot_table(index=["reference_point", "date", "timestamp"],
                    columns="bssid", values="rssi").fillna(BOS)
X = fp.to_numpy()
y = fp.index.get_level_values("reference_point").to_numpy()
dates = fp.index.get_level_values("date").to_numpy()
xy = df.drop_duplicates("reference_point").set_index("reference_point")[["pixel_x", "pixel_y"]]

def yeni_model():
    return KNeighborsClassifier(n_neighbors=5, metric="manhattan", weights="distance")

pred = np.empty(len(y), dtype=object)
for gun in np.unique(dates):
    test = dates == gun
    pred[test] = yeni_model().fit(X[~test], y[~test]).predict(X[test])
    print(f"{gun}: doğruluk %{(pred[test] == y[test]).mean() * 100:.1f} ({test.sum()} tarama)")

hata = np.linalg.norm(xy.loc[y].to_numpy() - xy.loc[pred].to_numpy(), axis=1) * M_PER_PX
print(f"Toplam doğruluk %{(pred == y).mean() * 100:.1f} | ort. hata {hata.mean():.1f} m | medyan {np.median(hata):.1f} m")

with open(HERE / "knn_tarama_model.pkl", "wb") as f:
    pickle.dump({"model": yeni_model().fit(X, y), "bssid_columns": list(fp.columns), "fillna_value": BOS}, f)
