from google import genai
from config import get_gemini_api_key
import json
import re
import time

MODELS = ["gemini-2.0-flash", "gemini-flash-latest"]
MAX_RETRIES = 3
RETRY_DELAY = 5  # seconds


def clean_json_response(result: str) -> str:
    """
    Cleans up the LLM response to ensure it's valid JSON.
    Removes markdown fences and problematic control characters.
    """
    # 1. Strip whitespace
    result = result.strip()
    
    # 2. Remove markdown fences (```json ... ``` or ``` ... ```)
    # Using DOTALL to handle fences spanning multiple lines
    result = re.sub(r'```(?:json)?\s*(.*?)\s*```', r'\1', result, flags=re.DOTALL)
    
    # 3. If there's still text before/after the JSON, try to extract the JSON part
    # Look for [ ... ] or { ... }
    json_match = re.search(r'(\[.*\]|\{.*\})', result, re.DOTALL)
    if json_match:
        result = json_match.group(1)
        
    # 4. Remove problematic control characters except \n, \r, \t
    # Control characters are 0x00-0x1F and 0x7F
    # We keep 0x09 (TAB), 0x0A (LF), 0x0D (CR)
    def remove_control_chars(s):
        return "".join(ch for ch in s if ord(ch) >= 32 or ch in "\n\r\t")
    
    result = remove_control_chars(result)
    
    return result.strip()


def generate_dashboard_config(prompt: str, schema_info: str) -> dict:
    """
    Calls Gemini API to convert a natural language prompt into
    one or more SQL queries and visualization configs.
    Returns a list of chart specs.
    """
    api_key = get_gemini_api_key()
    if not api_key or api_key == "your_api_key_here":
        return {"error": "Gemini API key not configured. Please add it to the backend/.env file."}

    client = genai.Client(api_key=api_key)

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
                raw_text = response.text
                result = clean_json_response(raw_text)

                try:
                    # Try direct parsing with strict=False
                    return json.loads(result, strict=False)
                except json.JSONDecodeError as e:
                    print(f"DEBUG: JSON parsing failed for model {model_name} on attempt {attempt+1}.")
                    print(f"DEBUG: Error: {str(e)}")
                    print(f"DEBUG: Cleaned response follows:\n{result}\n--- END DEBUG ---")
                    last_error = f"Failed to parse LLM response as JSON: {str(e)}"
                    continue
            except Exception as e:
                print(f"DEBUG: Unexpected error with {model_name}: {str(e)}")
                last_error = str(e)
        # If all retries exhausted for this model, try next model
        print(f"All retries exhausted for {model_name}, trying next model...")

    return {"error": f"All models failed to generate a valid response. Last error: {last_error}"}

