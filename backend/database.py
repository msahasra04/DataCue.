import sqlite3
import pandas as pd
import os

from typing import Union

DB_PATH = "insightai.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.close()


def get_schema_info(table_name: str) -> str:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(f"SELECT sql FROM sqlite_master WHERE type='table' AND name=?;", (table_name,))
    schema = cursor.fetchone()
    
    # Also get sample data for context
    cursor.execute(f"SELECT * FROM {table_name} LIMIT 3")
    sample = cursor.fetchall()
    col_names = [desc[0] for desc in cursor.description]
    
    conn.close()
    
    schema_str = schema[0] if schema else "No schema found"
    sample_str = f"\nSample data (columns: {col_names}):\n"
    for row in sample:
        sample_str += f"  {row}\n"
    
    return schema_str + sample_str


def get_all_table_schemas() -> Union[list, str]:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Exclude internal sqlite tables
    cursor.execute("SELECT name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';")
    tables = cursor.fetchall()
    
    result = []
    for name, sql in tables:
        # Get count for each table
        cursor.execute(f"SELECT COUNT(*) FROM \"{name}\"")
        count = cursor.fetchone()[0]
        
        # Get column names
        cursor.execute(f"PRAGMA table_info(\"{name}\")")
        cols = [row[1] for row in cursor.fetchall()]
        
        result.append({
            "table_name": name,
            "sql": sql,
            "row_count": count,
            "columns": cols
        })
    
    conn.close()
    
    if not result:
        return "NO_TABLES_FOUND"

    return result


def execute_query(query: str):
    conn = sqlite3.connect(DB_PATH)
    try:
        df = pd.read_sql_query(query, conn)
        return {"data": df.to_dict(orient="records")}
    except Exception as e:
        return {"error": str(e)}
    finally:
        conn.close()


def ingest_csv(file_path: str, table_name: str):
    """Read a CSV and load it into a new SQLite table."""
    conn = sqlite3.connect(DB_PATH)
    try:
        # Try UTF-8 first, fallback to windows-1252 (common for Excel exports) if it fails
        try:
            df = pd.read_csv(file_path, encoding='utf-8')
        except UnicodeDecodeError:
            df = pd.read_csv(file_path, encoding='windows-1252')
            
        df.to_sql(table_name, conn, if_exists="replace", index=False)
        
        # Get detected schema
        schema_cols = []
        for col in df.columns:
            dtype = str(df[col].dtype)
            schema_cols.append({"name": col, "type": dtype})
        
        return {
            "message": f"Dataset uploaded as table '{table_name}'.", 
            "schema": schema_cols,
            "row_count": len(df)
        }
    except Exception as e:
        return {"error": f"Failed to process CSV: {str(e)}"}
    finally:
        conn.close()
