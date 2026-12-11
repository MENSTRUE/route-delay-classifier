from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "ok"
        assert body["model_loaded"] is True
        assert len(body["available_modes"]) >= 1


def test_schema_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/v1/schema")
        assert res.status_code == 200
        body = res.json()
        assert "available_modes" in body
        assert "ui_fields" in body


def test_predict_all_loaded_modes():
    with TestClient(app) as client:
        schema = client.get("/api/v1/schema").json()
        for mode in schema["available_modes"]:
            feats = {f["name"]: f["default"] for f in schema["ui_fields"][mode]}
            res = client.post("/api/v1/predict", json={"mode": mode, "features": feats})
            assert res.status_code == 200
            body = res.json()
            assert 0.0 <= body["delay_risk_score"] <= 1.0
            assert body["mode"] == mode


def test_predict_rejects_leakage_field():
    with TestClient(app) as client:
        schema = client.get("/api/v1/schema").json()
        mode = schema["available_modes"][0]
        feats = {f["name"]: f["default"] for f in schema["ui_fields"][mode]}
        feats["actual_arrival_delay_min"] = 42.5
        res = client.post("/api/v1/predict", json={"mode": mode, "features": feats})
        assert res.status_code == 422


def test_compare_modes_endpoint():
    with TestClient(app) as client:
        schema = client.get("/api/v1/schema").json()
        merged = {}
        for mode in schema["available_modes"]:
            for f in schema["ui_fields"][mode]:
                merged[f["name"]] = f["default"]
        res = client.post("/api/v1/predict/compare", json={"features": merged})
        assert res.status_code == 200
        assert "comparison" in res.json()


def test_triage_sample_endpoint():
    with TestClient(app) as client:
        res = client.get("/api/v1/triage/sample?alert_budget_pct=20&limit=15")
        assert res.status_code == 200
        body = res.json()
        assert body["total_routes"] >= 1
        scores = [r["delay_risk_score"] for r in body["ranked_routes"]]
        assert scores == sorted(scores, reverse=True)


def test_analytics_overview():
    with TestClient(app) as client:
        res = client.get("/api/v1/analytics/overview")
        assert res.status_code == 200
        body = res.json()
        assert "csv_reports" in body
