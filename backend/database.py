import sqlite3
import pandas as pd
import os

DB_PATH = "insightai.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Create the Sales Dataset table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS sales (
            Order_ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Order_Date TEXT,
            Region TEXT,
            Product_Category TEXT,
            Product_Name TEXT,
            Sales REAL,
            Profit REAL,
            Quantity INTEGER
        )
    ''')

    # Seed data if empty
    cursor.execute("SELECT COUNT(*) FROM sales")
    if cursor.fetchone()[0] == 0:
        mock_data = [
            # January 2024
            ("2024-01-05", "East", "Electronics", "Laptop Pro", 1200.50, 200.00, 1),
            ("2024-01-08", "West", "Furniture", "Ergo Chair", 350.00, 50.00, 2),
            ("2024-01-12", "North", "Office Supplies", "Pen Set", 18.00, 7.00, 10),
            ("2024-01-15", "South", "Electronics", "Tablet Plus", 680.00, 120.00, 1),
            ("2024-01-20", "East", "Furniture", "Bookshelf Oak", 220.00, 65.00, 1),
            ("2024-01-25", "West", "Office Supplies", "Notebook Set", 25.00, 10.00, 5),
            # February 2024
            ("2024-02-03", "North", "Electronics", "Wireless Mouse", 45.00, 15.00, 3),
            ("2024-02-10", "South", "Furniture", "Standing Desk", 450.00, 80.00, 1),
            ("2024-02-15", "East", "Office Supplies", "Stapler", 15.00, 5.00, 10),
            ("2024-02-20", "West", "Electronics", "Monitor 27in", 320.00, 55.00, 2),
            ("2024-02-25", "North", "Furniture", "Filing Cabinet", 180.00, 40.00, 1),
            # March 2024
            ("2024-03-02", "South", "Office Supplies", "Desk Lamp", 35.00, 12.00, 4),
            ("2024-03-08", "East", "Electronics", "Mechanical Keyboard", 150.00, 45.00, 2),
            ("2024-03-15", "West", "Furniture", "Conference Table", 890.00, 150.00, 1),
            ("2024-03-20", "North", "Electronics", "Webcam HD", 75.00, 25.00, 3),
            ("2024-03-28", "South", "Office Supplies", "Paper Ream", 12.00, 3.00, 20),
            # April 2024
            ("2024-04-05", "East", "Electronics", "Laptop Pro", 1250.00, 210.00, 1),
            ("2024-04-10", "West", "Furniture", "Ergo Chair", 370.00, 55.00, 3),
            ("2024-04-18", "North", "Office Supplies", "Whiteboard", 95.00, 30.00, 2),
            ("2024-04-22", "South", "Electronics", "Headphones BT", 120.00, 40.00, 4),
            # May 2024
            ("2024-05-01", "East", "Furniture", "Standing Desk", 460.00, 85.00, 1),
            ("2024-05-12", "West", "Electronics", "Monitor 27in", 310.00, 50.00, 2),
            ("2024-05-18", "North", "Office Supplies", "Sticky Notes", 8.00, 3.00, 15),
            ("2024-05-25", "South", "Furniture", "Bookshelf Oak", 230.00, 70.00, 1),
            # June 2024
            ("2024-06-03", "East", "Electronics", "Tablet Plus", 700.00, 130.00, 2),
            ("2024-06-10", "West", "Office Supplies", "Desk Lamp", 38.00, 14.00, 3),
            ("2024-06-18", "North", "Furniture", "Ergo Chair", 360.00, 52.00, 2),
            ("2024-06-25", "South", "Electronics", "Laptop Pro", 1300.00, 220.00, 1),
            # July 2024
            ("2024-07-02", "East", "Office Supplies", "Paper Ream", 12.00, 3.00, 25),
            ("2024-07-10", "West", "Electronics", "Webcam HD", 78.00, 28.00, 4),
            ("2024-07-15", "North", "Furniture", "Conference Table", 920.00, 160.00, 1),
            ("2024-07-22", "South", "Office Supplies", "Pen Set", 20.00, 8.00, 8),
            ("2024-07-28", "East", "Electronics", "Headphones BT", 115.00, 38.00, 3),
            # August 2024
            ("2024-08-05", "West", "Furniture", "Filing Cabinet", 190.00, 45.00, 2),
            ("2024-08-12", "North", "Electronics", "Mechanical Keyboard", 155.00, 48.00, 2),
            ("2024-08-18", "South", "Office Supplies", "Whiteboard", 100.00, 32.00, 1),
            ("2024-08-25", "East", "Furniture", "Standing Desk", 475.00, 90.00, 1),
            ("2024-08-30", "West", "Electronics", "Tablet Plus", 690.00, 125.00, 1),
            # September 2024
            ("2024-09-03", "North", "Office Supplies", "Notebook Set", 28.00, 12.00, 6),
            ("2024-09-10", "South", "Electronics", "Monitor 27in", 330.00, 60.00, 2),
            ("2024-09-15", "East", "Furniture", "Ergo Chair", 380.00, 58.00, 2),
            ("2024-09-22", "West", "Electronics", "Laptop Pro", 1280.00, 215.00, 1),
            ("2024-09-28", "North", "Office Supplies", "Stapler", 16.00, 6.00, 5),
            # October 2024
            ("2024-10-05", "South", "Furniture", "Bookshelf Oak", 240.00, 72.00, 1),
            ("2024-10-12", "East", "Electronics", "Wireless Mouse", 48.00, 16.00, 5),
            ("2024-10-18", "West", "Office Supplies", "Desk Lamp", 36.00, 13.00, 3),
            ("2024-10-25", "North", "Electronics", "Headphones BT", 125.00, 42.00, 3),
            # November 2024
            ("2024-11-02", "South", "Furniture", "Conference Table", 950.00, 170.00, 1),
            ("2024-11-10", "East", "Office Supplies", "Paper Ream", 14.00, 4.00, 30),
            ("2024-11-15", "West", "Electronics", "Webcam HD", 80.00, 30.00, 2),
            ("2024-11-22", "North", "Furniture", "Standing Desk", 480.00, 92.00, 1),
            # December 2024
            ("2024-12-03", "South", "Electronics", "Laptop Pro", 1350.00, 230.00, 2),
            ("2024-12-10", "East", "Furniture", "Filing Cabinet", 195.00, 48.00, 1),
            ("2024-12-18", "West", "Office Supplies", "Pen Set", 22.00, 9.00, 12),
            ("2024-12-28", "North", "Electronics", "Tablet Plus", 720.00, 135.00, 1),
        ]
        cursor.executemany('''
            INSERT INTO sales (Order_Date, Region, Product_Category, Product_Name, Sales, Profit, Quantity)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', mock_data)

    conn.commit()
    conn.close()


def get_schema_info(table_name: str = "sales") -> str:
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


def get_all_table_schemas() -> str:
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT name, sql FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    conn.close()
    
    result = ""
    for name, sql in tables:
        result += f"\nTable: {name}\n{sql}\n"
    return result if result else "No tables found"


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
        
        return {"message": f"Dataset uploaded as table '{table_name}'.", "schema": schema_cols}
    except Exception as e:
        return {"error": f"Failed to process CSV: {str(e)}"}
    finally:
        conn.close()
