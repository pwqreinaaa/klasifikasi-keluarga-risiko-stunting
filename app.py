from flask import Flask, request, jsonify, send_from_directory
import joblib
import numpy as np
import pandas as pd
from flask_cors import CORS
import os
import xgboost as xgb

app = Flask(__name__)
CORS(app)

model = xgb.XGBClassifier()
model.load_model("xgboost_stunting_model.json")

# Daftar fitur
feature_order = [
    'punya_anak_0_23_bulan',
    'punya_anak_24_59_bulan',
    'pus',
    'pus_hamil',
    'tidak_punya_sumber_air_minum',
    'tidak_punya_jamban_layak',
    'terlalu_muda_istri_kurang_dari_20',
    'terlalu_tua_istri_35_40',
    'terlalu_dekat_jarak_anak',
    'terlalu_banyak_anak',
    'bukan_peserta_kb_modern',
    'jenis_pendampingan'
]

# Mapping manual untuk V/X/-
binary_map = {
    "V": 1,
    "X": 0,
    "-": 0
}

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json
        input_dict = {}

        for col in feature_order:
            val = data.get(col)

            if col == "jenis_pendampingan":
                input_dict[col] = int(val)
            else:
                input_dict[col] = binary_map.get(val, 0)

        input_df = pd.DataFrame([input_dict])[feature_order]

        # 🔹 Prediksi langsung dari model
        pred = int(model.predict(input_df)[0])

        # 🔹 Dapatkan probabilitas (sekadar untuk ditampilkan)
        proba = float(model.predict_proba(input_df)[0][1])

        # 🔹 Cetak ke terminal
        print("[INPUT]:", data)
        print("[ENCODED]:", input_dict)
        print("[PREDIKSI]:", "BERISIKO" if pred == 0 else "TIDAK BERISIKO")
        print(f"[PROBABILITAS]: {round(proba * 100, 2)}%")

        return jsonify({
            "risiko": "BERISIKO" if pred == 0 else "TIDAK BERISIKO",
            "probabilitas": round(proba * 100, 2)
        })

    except Exception as e:
        print("[ERROR]", e)
        return jsonify({"error": str(e)})

@app.route("/")
def serve_index():
    return send_from_directory(os.getcwd(), "index.html")

@app.route("/<path:filename>")
def serve_static_files(filename):
    return send_from_directory(os.getcwd(), filename)

if __name__ == "__main__":
    app.run(debug=True)
