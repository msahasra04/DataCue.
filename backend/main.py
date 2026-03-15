from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from database import init_db, get_schema_info, get_all_table_schemas, execute_query, ingest_csv
from llm_service import generate_dashboard_config
from pydantic import BaseModel
import os
import tempfile

app = FastAPI(title="InsightAI API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PromptRequest(BaseModel):
    prompt: str


@app.on_event("startup")
def startup_event():
    # Database is persistent now. Only initialize if it doesn't exist.
    init_db()


@app.get("/")
def read_root():
    return {"message": "InsightAI Backend is running."}


@app.post("/api/generate-dashboard")
def generate_dashboard(request: PromptRequest):
    if not request.prompt:
        raise HTTPException(status_code=400, detail="Prompt is required.")

    # 1. Ask Gemini to generate SQL and visualization config(s)
    schema_info = get_all_table_schemas()
    if schema_info == "NO_TABLES_FOUND":
        raise HTTPException(status_code=400, detail="No dataset found. Please upload a CSV file to begin.")

    config = generate_dashboard_config(request.prompt, schema_info)

    if isinstance(config, dict) and "error" in config:
        raise HTTPException(status_code=500, detail=config["error"])

    # Handle clarification requests
    if isinstance(config, dict) and "clarification" in config:
        return {"clarification": config["clarification"], "charts": []}

    # Normalize to list (LLM might return a single dict or a list)
    configs = config if isinstance(config, list) else [config]

    charts = []
    for cfg in configs:
        sql_query = cfg.get("sql_query")
        if not sql_query:
            continue

        query_result = execute_query(sql_query)

        if "error" in query_result:
            charts.append({
                "chart_config": cfg,
                "data": [],
                "error": query_result["error"]
            })
        else:
            charts.append({
                "chart_config": cfg,
                "data": query_result["data"]
            })

    return {"charts": charts}


@app.post("/api/upload-csv")
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    table_name = file.filename.replace(".csv", "").replace(" ", "_").replace("-", "_").lower()

    # Save to temp file
    with tempfile.NamedTemporaryFile(delete=False, suffix=".csv") as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        result = ingest_csv(tmp_path, table_name)
        if "error" in result:
            raise HTTPException(status_code=500, detail=result["error"])
        return result
    finally:
        os.unlink(tmp_path)


@app.get("/api/schema")
def get_schema():
    return {"schema": get_all_table_schemas()}
