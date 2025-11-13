import psycopg2
import pandas as pd
from  sqlalchemy import create_engine, text


# Database connection
db_user = 'charles'
db_password = 'stereo'
db_host = 'localhost'
db_port = '5432' 
db_name = 'ouaga'
db_connection_str = f'postgresql+psycopg2://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}'
engine = create_engine(db_connection_str)


# Query to get all tables in the database
# query = """
# SELECT table_schema, table_name
# FROM information_schema.tables
# WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema');
# """

# Query to get column names from all tables
# query = """
# SELECT 
#     table_name,
#     column_name,
#     data_type,
#     is_nullable,
#     column_default,
#     ordinal_position
# FROM information_schema.columns
# WHERE table_schema = 'public'
# ORDER BY table_name, ordinal_position;
# """

#If you want column names from a specific table (e.g., 'collets'), use this query instead:
query = """
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default,
    ordinal_position
FROM information_schema.columns
WHERE table_name = 'collets2' AND table_schema = 'public'
ORDER BY ordinal_position;
"""


# query = """
# SELECT 
#     column_name,
#     data_type,
#     is_nullable
# FROM information_schema.columns
# WHERE table_name = 'collets2' AND table_schema = 'public'
# ORDER BY ordinal_position;
# """

df = pd.read_sql(query, engine)
print(df)