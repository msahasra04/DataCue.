from google import genai
from config import GEMINI_API_KEY
import json
import re
import time

MODELS = ["gemini-2.0-flash", "gemini-flash-latest"]
MAX_RETRIES = 3
RETRY_DELAY = 5  # seconds


def generate_dashboard_config(prompt: str, schema_info: str) -> dict:
    """
    Calls Gemini API to convert a natural language prompt into
    one or more SQL queries and visualization configs.
    Returns a list of chart specs.
    """
    if not GEMINI_API_KEY or GEMINI_API_KEY == "your_api_key_here":
        return {"error": "Gemini API key not configured. Please add it to the backend/.env file."}

    client = genai.Client(api_key=GEMINI_API_KEY)

    system_prompt = f"""You are a data analyst AI for InsightAI, a conversational BI tool.
You have access to a SQLite database with the following schema:
{schema_info}

The user will ask a business question in natural language. Your job is:
1. Figure out the intent.
2. Generate valid SQLite SQL queries that answer the question.
3. Choose the best chart type for each query result.

Chart type rules:
- Time series data → "line"
- Category comparison → "bar"
- Parts of a whole / distribution → "pie"
- Correlation between two numeric columns → "scatter"
- Single aggregate metric → "kpi"
- Ranking → "horizontal_bar"
- Multiple metrics stacked → "stacked_bar"

Return ONLY a valid JSON array (no markdown, no commentary) where each element is:
{{
  "sql_query": "SELECT ...",
  "chart_type": "bar|line|pie|scatter|kpi|horizontal_bar|stacked_bar",
  "x_axis": "column_name_for_x",
  "y_axis": "column_name_for_y",
  "filters": "description of any filters applied or empty string",
  "title": "A short descriptive title for this chart"
}}

If the user's question is ambiguous, return a JSON object with a single key "clarification" containing a helpful follow-up question.
Example: {{"clarification": "Do you want to see revenue, profit, or quantity?"}}

If the requested data doesn't exist in the schema, return:
{{"clarification": "The dataset does not contain that information. Available columns are: ..."}}

CRITICAL: Return raw JSON only. No markdown code fences. No extra text."""

    last_error = None
    for model_name in MODELS:
        for attempt in range(MAX_RETRIES):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=f"{system_prompt}\n\nUser question: {prompt}"
                )
                result = response.text.strip()

                # Clean up any markdown fences the model might add
                result = re.sub(r'^```json\s*', '', result)
                result = re.sub(r'^```\s*', '', result)
                result = re.sub(r'\s*```$', '', result)
                result = result.strip()

                parsed = json.loads(result)
                return parsed
            except json.JSONDecodeError as e:
                return {"error": f"Failed to parse LLM response as JSON: {str(e)}", "raw": result}
            except Exception as e:
                last_error = str(e)
                if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                    wait = RETRY_DELAY * (attempt + 1)
                    print(f"Rate limited on {model_name}, retrying in {wait}s (attempt {attempt+1}/{MAX_RETRIES})...")
                    time.sleep(wait)
                    continue
                else:
                    return {"error": f"LLM Error: {str(e)}"}
        # If all retries exhausted for this model, try next model
        print(f"All retries exhausted for {model_name}, trying next model...")

    return {"error": f"All models failed. Last error: {last_error}"}

