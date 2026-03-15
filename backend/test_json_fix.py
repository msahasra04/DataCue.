import json
import re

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
    def remove_control_chars(s):
        return "".join(ch for ch in s if ord(ch) >= 32 or ch in "\n\r\t")
    
    result = remove_control_chars(result)
    
    return result.strip()

def test_cleaner():
    # Simulate real control char (not \n literal)
    test_input_raw = "Here is some text before\n[\n  {\n    \"sql_query\": \"SELECT * FROM sales\r\nWHERE date > '2023-01-01'\",\n    \"title\": \"Sales\" \u001f \n  }\n]\nAnd some text after."

    print(f"Testing raw input with control char and surrounding text...")
    cleaned = clean_json_response(test_input_raw)
    print(f"Cleaned result length: {len(cleaned)}")
    try:
        parsed = json.loads(cleaned, strict=False)
        print(f"Parsed successfully: {parsed}")
    except Exception as e:
        print(f"Failed to parse cleaned result: {e}")
        print(f"Cleaned content: {repr(cleaned)}")

if __name__ == "__main__":
    test_cleaner()
